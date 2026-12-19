import assert from "node:assert/strict";
import test from "node:test";
import {
  AmbiguousInstrumentError,
  BudgetError,
  CreditLimitError,
  ListingResolutionError,
  Quantset,
  QuantsetError,
  RateLimitError,
  Result,
  createQuantsetTools,
} from "quantset";

function page(data, cost = 1, next_cursor = null, limitations = []) {
  return Response.json(
    {
      data,
      snapshot_id: "s1",
      schema_version: "1.0",
      total_count: null,
      next_cursor,
      provenance: { limitations },
    },
    { headers: { "X-Credit-Cost": String(cost) } },
  );
}
function wire(t, ...replies) {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({ url, headers: options.headers });
    assert.ok(replies.length, "unexpected request");
    return replies.shift();
  });
  return calls;
}
const us = {
  instrument_id: "us:ABC",
  namespace: "us",
  symbol: "ABC",
  name: "Example",
  exchange: "NYSE",
  quote_currency: "USD",
  asset_type: "stock",
  latest_price_date: "2026-11-13",
};
const isin = "IE00BK5BQT80";
const xetra = {
  instrument_id: "global:VWCE.DE",
  symbol: "VWCE",
  namespace: "global",
  exchange: "XETR",
  listing_symbol: "VWCE.DE",
  quote_currency: "EUR",
  asset_type: "etf",
  latest_price_date: "2026-11-13",
  isin,
};
const london = {
  ...xetra,
  instrument_id: "global:VWRA.L",
  symbol: "VWRA",
  exchange: "LSE",
  listing_symbol: "VWRA.L",
  quote_currency: "USD",
  latest_price_date: null,
};

test("one resolution across methods, native JS options and shared spend", async (t) => {
  const calls = wire(
    t,
    page([us, { ...us, symbol: "ABCD", instrument_id: "us:ABCD" }]),
    page([{ close: 42 }]),
    page([{ date: "2026-11-13" }], 2, null, ["Check date"]),
    page([{ values: { revenue: 32 } }]),
  );
  const c = new Quantset({
    apiKey: "never-print-this",
    workflowId: "review",
    creditBudget: 5,
    maxCreditsPerRequest: 4,
  });
  const abc = await c.stock("abc", { exchange: "nyse" });
  assert.equal(abc.instrumentId, "us:ABC");
  assert.equal(abc.receipt.credit_cost, 1);
  assert.ok(!JSON.stringify(abc).includes("never-print-this"));
  assert.equal((await abc.quote()).one().close, 42);
  const bars = await abc.prices({ period: "5y", end: "2026-11-13" });
  assert.ok(bars instanceof Result);
  assert.deepEqual([...bars], bars.data);
  assert.deepEqual(bars.warnings, ["Check date"]);
  assert.equal(bars.creditCost, 2);
  const inc = await abc.income({ period: "quarterly", limitPerInstrument: 2, asOf: "2026-11-13" });
  assert.equal(inc.first().values.revenue, 32);
  assert.equal(c.budgetRemaining, 0);
  await assert.rejects(abc.snapshot(), BudgetError);
  assert.deepEqual(
    calls.map((r) => r.headers.get("X-Max-Credits")),
    ["4", "4", "3", "1"],
  );
  assert.ok(calls.every((r) => r.headers.get("X-Workflow-Id") === "review"));
  const params = calls.map((r) => Object.fromEntries(r.url.searchParams));
  assert.equal(params[0].asset_type, "stock");
  assert.equal(params[1].tickers, "us:ABC");
  assert.deepEqual(params[2], { ticker: "us:ABC", start: "2021-11-13", end: "2026-11-13", limit: "1827" });
  assert.deepEqual(params[3], {
    tickers: "us:ABC",
    period: "quarterly",
    limit_per_instrument: "2",
    as_of: "2026-11-13",
  });
});

test("multi-listed ISIN requires explicit venue, never selects the first or only priced match", async (t) => {
  const calls = wire(
    t,
    page([xetra, london]),
    page([xetra, london]),
    page([{ weight: 0.02 }]),
    page([xetra]),
    page([us], "0", "more"),
  );
  const c = new Quantset("test");
  await assert.rejects(c.etf(isin), (error) => {
    assert.ok(error instanceof ListingResolutionError);
    assert.equal(error.code, "ambiguous_instrument");
    assert.deepEqual(error.candidates, ["global:VWCE.DE", "global:VWRA.L"]);
    assert.equal(error.receipt.credit_cost, 1);
    return true;
  });
  const fund = await c.etf(isin, { exchange: "XETR", currency: "eur" });
  assert.equal((await fund.holdings()).first().weight, 0.02);
  assert.equal(calls[2].url.searchParams.get("ticker"), "global:VWCE.DE");
  await assert.rejects(c.etf(isin, { exchange: "LSE" }), /unknown_instrument/);
  await assert.rejects(c.resolve("ABC"), /incomplete_search/);
  assert.equal(c.listing("us:brk-b").instrumentId, "us:BRK.B");
  assert.throws(() => c.listing("ABC"), /canonical/);
  assert.equal(calls.length, 5);
});

test("relative periods clamp month ends and reject invalid windows before sending", async (t) => {
  const windows = [
    ["1y", "2024-02-29", "2023-02-28"],
    ["1mo", "2024-03-31", "2024-02-29"],
    ["YTD", "2025-02-02", "2025-01-01"],
    ["1d", "2025-06-03", "2025-06-03"],
    ["2w", "2026-01-01", "2025-12-19"],
  ];
  const calls = wire(t, ...windows.map(() => page([])));
  const c = new Quantset();
  for (const [period, end, start] of windows) {
    const p = await c.prices("us:ABC", { period, end });
    assert.equal(p.empty, true);
    assert.equal(p.first(), undefined);
    assert.throws(() => p.one(), /one row/);
    assert.equal(calls.at(-1).url.searchParams.get("start"), start);
    assert.ok(!calls.at(-1).url.searchParams.has("period"));
  }
  await assert.rejects(c.listing("us:ABC").prices({ period: "1y", start: "2020-01-01" }), /period or start/);
  await assert.rejects(c.listing("us:ABC").prices({ period: "4yr" }), /Invalid period/);
  assert.equal(calls.length, windows.length);
});

test("parallel calls never double-spend budget and missing receipts stop further spending", async (t) => {
  const calls = wire(t, page([1]), page([2]), Response.json({ data: [] }));
  const c = new Quantset({ creditBudget: 2 });
  const results = await Promise.allSettled([c.quote("A"), c.quote("B"), c.quote("C")]);
  assert.deepEqual(
    results.map((r) => r.status),
    ["fulfilled", "fulfilled", "rejected"],
  );
  assert.ok(results[2].reason instanceof BudgetError);
  assert.deepEqual(
    calls.map((r) => r.headers.get("X-Max-Credits")),
    ["2", "1"],
  );
  const other = new Quantset({ creditBudget: 5 });
  await assert.rejects(other.quote("D"), /receipt/);
  await assert.rejects(other.quote("E"), BudgetError);
  assert.equal(calls.length, 3);
});

test("paginated window keeps warnings, chronology, continuation and total cost", async (t) => {
  const calls = wire(
    t,
    page([{ date: "2026-01-03" }], 2, "p2", ["A"]),
    page([{ date: "2026-01-02" }], 1, "p3", ["A", "B"]),
  );
  const c = new Quantset({ creditBudget: 3 });
  const p = await c.listing("us:ABC").prices({ period: "1mo", end: "2026-01-03", limit: 1, maxPages: 5 });
  assert.equal(p.next_cursor, "p3");
  assert.equal(p.creditCost, 3);
  assert.equal(p.first().date, "2026-01-02");
  assert.deepEqual(p.warnings, ["A", "B"]);
  assert.equal(calls[1].url.searchParams.get("snapshot_id"), "s1");
  assert.equal(calls[1].headers.get("X-Max-Credits"), "1");
});

test("typed errors retain receipt, suggestions and retry timing", async (t) => {
  const body = {
    code: "ambiguous_instrument",
    detail: "Choose a listing",
    candidates: ["us:ABC"],
    candidate_details: [us],
  };
  wire(
    t,
    Response.json(body, { status: 422 }),
    Response.json({ detail: "Wait" }, { status: 429, headers: { "Retry-After": "3" } }),
    Response.json({ detail: "Cap", code: "credit_budget_exceeded" }, { status: 422 }),
  );
  const c = new Quantset();
  await assert.rejects(
    c.quote("ABC"),
    (e) => e instanceof AmbiguousInstrumentError && e instanceof QuantsetError && e.message.includes("us:ABC"),
  );
  await assert.rejects(c.quote("ABC"), (e) => e instanceof RateLimitError && e.retryAfter === "3");
  await assert.rejects(c.quote("ABC"), CreditLimitError);
});

test("page, query and workflow limits compose and only use headers", async (t) => {
  const calls = wire(t, page([us]), page([us]), page([us]));
  const client = new Quantset({ creditBudget: 10, maxCreditsPerRequest: 4 });
  const stock = client.listing("us:ABC");
  await stock.prices({ period: "1mo", end: "2026-01-31", creditBudget: 5, maxCredits: 2 });
  assert.equal(calls[0].headers.get("X-Max-Credits"), "2");
  assert.ok(!calls[0].url.searchParams.has("max_credits"));
  await stock.insiders({ transactionCode: "P", exclude10b51: true });
  assert.equal(calls[1].url.searchParams.get("transaction_code"), "P");
  assert.equal(calls[1].url.searchParams.get("exclude_10b5_1"), "true");
  assert.deepEqual((await client.page("segments", { ticker: "us:ABC" })).one(), us);
  assert.equal(client.budgetRemaining, 7);
});

test("network failures never silently spend again", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("unknown outcome");
  });
  const c = new Quantset({ creditBudget: 10 });
  await assert.rejects(c.quote("us:TEST"), /unknown outcome/);
  await assert.rejects(c.quote("us:TEST"), BudgetError);
  assert.equal(fetch.mock.callCount(), 1);
});

test("agent tools retain useful errors, use the correct endpoints and opt into metadata", async (t) => {
  const error = {
    code: "ambiguous_instrument",
    detail: "Choose a listing",
    candidates: ["us:ABC"],
    candidate_details: [us],
  };
  const calls = wire(
    t,
    Response.json(error, { status: 422, headers: { "X-Credit-Cost": "0" } }),
    page([us]),
    page([us]),
    page([us]),
    page([us]),
    page([us]),
    page([us], 1, null, ["age"]),
  );
  const c = new Quantset({ apiKey: "never-print-this", creditBudget: 6 });
  const tools = createQuantsetTools(c);
  assert.equal(Object.keys(tools).length, 9);
  const miss = await tools.quantset_quotes.execute({ tickers: ["ABC"] });
  assert.deepEqual(miss.error.candidate_details, [us]);
  assert.ok(!JSON.stringify(miss).includes("never-print-this"));
  const funds = await tools.quantset_etf_lookthrough.execute({ ticker: "us:ABC", reverse_exposure: true });
  assert.deepEqual(funds, [us]);
  for (const view of ["segments", "institutional-ownership", "insider-activity", "debt-maturities"]) {
    await tools.quantset_sec_ownership_and_segments.execute({ ticker: "us:ABC", view });
    assert.ok(calls.at(-1).url.pathname.endsWith("/" + view));
    assert.equal(calls.at(-1).url.searchParams.has("limit"), view !== "insider-activity");
  }
  const detailed = createQuantsetTools(c, { includeMetadata: true });
  const q = await detailed.quantset_quotes.execute({ tickers: ["us:ABC"] });
  assert.deepEqual(q.warnings, ["age"]);
  assert.equal(q.receipt.credit_cost, 1);
  assert.equal(c.budgetRemaining, 0);
});
