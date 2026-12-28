# QuantSet for TypeScript and JavaScript

Resolve a stock, ETF, index or crypto listing once. Use its canonical ID for prices, financial statements, filings and holdings. The ESM package includes TypeScript declarations generated from the API contract and runs on Node 20+.

[API reference](https://quantset.dev/docs/api) · [Datasets](https://quantset.dev/datasets) · [MCP server (25 tools)](https://quantset.dev/docs/mcp) · [Empirical data benchmark](https://quantset.dev/docs/data-benchmark) · [Quickstart](https://quantset.dev/docs/quickstart) · [Pricing](https://quantset.dev/pricing)

## First analysis

```sh
npm install quantset
```

```ts
import { Quantset } from "quantset";

const qs = new Quantset({ creditBudget: 25, workflowId: "earnings-review" });
const apple = await qs.stock("AAPL");
const quote = (await apple.quote()).one();
console.log(apple.instrumentId, quote.date, quote.close, quote.quote_currency);

const bars = await apple.prices({ period: "1mo" });
console.log(bars.length, bars.creditCost, bars.warnings);

const latest = (await apple.income({ period: "quarterly", limitPerInstrument: 1 })).first();
console.log(latest?.period_end, latest?.values.revenue, qs.budgetRemaining);
```

Without a key the client uses public demo listings. Set `QUANTSET_API_KEY` on the server or pass `apiKey` in the options object. Keep your account key out of browser bundles. The original constructor `new Quantset(key, baseUrl, options)` remains available.

## Find and reuse a listing

```ts
import { etf, listing } from "quantset";

const ivv = await etf("IVV");
const holdings = await ivv.holdings({ limit: 5 });
console.table(holdings.data);

const nvda = listing("us:NVDA");
console.log((await nvda.quote()).one());
```

- `qs.listing("us:NVDA")` binds a known ID locally. `qs.stock()`, `qs.etf()` and `qs.resolve()` resolve exact symbols or ISINs with at most one catalog read. `qs.search("Apple")` finds names and partial matches.
- For European funds with an account key, use `await qs.etf("IE00BK5BQT80", { exchange: "XETR", currency: "EUR" })`. Match the requested venue and currency. A listing with no price date may be unpriced. Price availability and portfolio holdings coverage differ.
- A `ListingResolutionError` provides `candidateDetails`, `candidates` and a lookup receipt. If the catalog page was incomplete, narrow the search. Choose a canonical ID only when it matches the requested security. No market is selected by default.
- A resolved listing retains its ID and lookup metadata in `details`, `receipt` and `snapshotId`. Each new read uses the current data unless a compatible snapshot is requested.

## Research methods

| Task | Listing methods |
| --- | --- |
| Market history | `quote()`, `prices({period:"5y"})`, `intraday()`, `returns()`, `totalReturn()`, `drawdowns({start:"2025-01-01"})` |
| Company | `snapshot()`, `context()`, `peers()`, `valuation()`, `financialMetrics({period:"ttm"})`, `sharesOutstanding()` |
| Statements | `income()`, `balanceSheet()`, `cashFlow()`, `lineItems(["revenue", "free_cash_flow"], {period:"ttm"})` |
| Estimates and events | `estimates({metric:"revenue",history:true})`, `analystConsensus()`, `analystRatings()`, `earnings()`, `dividends()`, `corporateActions()` |
| Disclosures | `filings()`, `secFacts()`, `insiders({transactionCode:"S"})`, `insiderActivity()`, `institutionalOwnership()`, `segments()`, `debtMaturities()` |
| Funds | `profile()`, `holdings()`, `exposures()` for funds holding a stock |
| Other | `news()`, `options()`, `shortVolume()` |

Coverage depends on the listing and access level. Several SEC and valuation methods require US listings. Discover benchmarks with `(await qs.capabilities()).coverage.index_history` and read points with `qs.listing("index:TOPIX").prices({limit:10})`. Check dates and warnings before describing a quote as current.

Existing client methods still work. Pass one ID or an array to `quotes`, `income`, `cashFlow` and `balanceSheet`. The snake_case methods remain available. Named GET methods accept camelCase or wire parameter names. Returned fields retain the API spelling. Use `qs.page("etf-exposures", { ticker: "us:NVDA" })` for other paginated operations and `qs.get()` or `qs.post()` for decoded JSON or CSV text.

## Results, history and credit controls

- A `Result` is iterable and exposes `.data`, `.first()`, `.one()`, `.length` and `.empty`. The first row of an empty page is `undefined`. `.one()` requires exactly one row without continuation. Missing financial values stay `null`.
- Use `7d`, `2w`, `3mo`, `5y`, or `ytd` for relative periods. Days and weeks count calendar days. Months and years use the matching date clamped to month-end. The inclusive end defaults to the UTC date. Use either `period` or `start`. The default limit covers the calendar days in the window and determines the maximum cost the API may reserve.
- Listing prices fetch one page by default. `await apple.prices({period:"5y", limit:250, maxPages:8, creditBudget:12})` pins the snapshot, combines bars oldest first, and keeps `next_cursor` when a limit stops pagination. `qs.paginate()` supplies an async iterator for other routes.
- Inspect `.receipt`, `.page_receipts`, `.creditCost`, `.provenance`, `.warnings` and `.snapshot_id`. Cost is null if receipts are unavailable.
- `new Quantset({creditBudget: 30, maxCreditsPerRequest: 10})` shares the budget across GETs and POSTs, including resolution. The smallest applicable cap wins. Concurrent calls on that client serialize until each receipt settles. `budgetRemaining` tracks only that client. Missing receipts, uncertain transport outcomes, or exhaustion block further budgeted reads. Reconcile the account before creating a fresh budget.
- `AmbiguousInstrumentError`, `CreditLimitError` and `RateLimitError` extend `QuantsetError`. Inspect `.code`, `.hint`, `.candidateDetails`, `.retryAfter`, `.receipt` or `.toJSON()`. A local spending stop raises `BudgetError`. The client never automatically retries a paid call.

## Agent tools

```ts
import { Quantset, createQuantsetTools } from "quantset";

const tools = createQuantsetTools(new Quantset({creditBudget: 20}), {includeMetadata: true});
const result = await tools.quantset_quotes.execute({tickers: ["us:AAPL"]});
console.log(result);
```

The nine framework-independent tools expose a description, a JSON Schema in `parameters` and an async `execute` function. Pass `includeMetadata: true` to preserve complete pages including provenance and receipts. By default the ETF tool returns rows for both holdings and reverse exposure. Company context returns a page. Estimates plus earnings uses two requests. Tool errors expose an `error` object with recovery details.

For hosted MCP setup in supported AI clients, run `npx quantset init`. See [the agent guide](https://quantset.dev/docs/agents).
