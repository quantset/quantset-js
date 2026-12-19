import { BudgetError, Quantset, QuantsetError, type Result } from "./index.js";

export interface QuantsetToolSpec<Args = any> {
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
    additionalProperties?: boolean;
  };
  execute: (args: Args) => Promise<unknown>;
}

const ticker = {
  type: "string",
  description: "Listing symbol or canonical ID. Reuse the ID for related requests.",
};
const tickers = { type: "array", items: ticker, minItems: 1, maxItems: 100 };
const text = { type: "string" },
  number = { type: "number" },
  limit = { type: "integer", minimum: 1 };
const enumOf = (...values: string[]) => ({ type: "string", enum: values });

function tool(
  description: string,
  properties: Record<string, unknown>,
  required: string[],
  execute: QuantsetToolSpec["execute"],
): QuantsetToolSpec {
  return {
    description,
    parameters: { type: "object", properties, required, additionalProperties: false },
    async execute(args) {
      try {
        return await execute(args);
      } catch (error) {
        if (error instanceof QuantsetError) return { error: error.toJSON() };
        if (error instanceof BudgetError) return { error: { code: "client_budget", detail: error.message } };
        if (error instanceof RangeError) return { error: { code: "invalid_parameter", detail: error.message } };
        throw error;
      }
    },
  };
}

/** Agent tools share the supplied client's budget. Enable metadata to preserve full result pages. */
export function createQuantsetTools(
  client: Quantset = new Quantset({ workflowId: "js-ai-tools" }),
  { includeMetadata = false }: { includeMetadata?: boolean } = {},
): Record<string, QuantsetToolSpec> {
  const output = (page: Result<unknown>) => (includeMetadata ? page : page.data);
  return {
    quantset_list_instruments: tool(
      "Find a ticker, name or ISIN. Match the venue and currency, reuse the selected instrument_id and ask if unclear.",
      { q: text, exchange: text, limit },
      ["q"],
      async ({ q, exchange, limit = 20 }) => output(await client.instruments({ q, exchange, limit })),
    ),
    quantset_quotes: tool(
      "Read dated closing prices and currencies for up to 100 listings.",
      { tickers },
      ["tickers"],
      async ({ tickers }) => output(await client.quotes(tickers)),
    ),
    quantset_price_history: tool(
      "Daily price history. Supply a start date or a period such as 1y. Dates are inclusive.",
      { ticker, start: text, end: text, period: text, limit },
      ["ticker"],
      async ({ ticker, start, end, period, limit }) =>
        output(
          await client.prices(ticker, {
            start,
            end,
            period,
            limit: limit ?? (period ? undefined : 90),
          }),
        ),
    ),
    quantset_company_context: tool(
      "Read a company summary with valuation, financial highlights, holders, peers and recent news.",
      { ticker },
      ["ticker"],
      async ({ ticker }) => client.context(ticker),
    ),
    quantset_financial_statements: tool(
      "Read financial statements with filing availability dates. Use as_of for point-in-time reads.",
      {
        tickers,
        kind: enumOf("income", "balance_sheet", "cash_flow"),
        period: enumOf("annual", "quarterly"),
        limit_per_instrument: limit,
        as_of: text,
      },
      ["tickers"],
      async ({ tickers, kind = "income", period = "annual", limit_per_instrument = 5, as_of }) => {
        if (!["income", "balance_sheet", "cash_flow"].includes(kind))
          throw new RangeError("Unknown statement kind");
        return output(await client.statements(kind, tickers, { period, limit_per_instrument, as_of }));
      },
    ),
    quantset_estimates_and_earnings: tool(
      "Read consensus estimates and earnings surprises in two requests.",
      { ticker, metric: enumOf("eps", "revenue") },
      ["ticker"],
      async ({ ticker, metric = "eps" }) => ({
        estimates: output(await client.estimates(ticker, { metric, limit: 8 })),
        earnings_surprises: output(await client.earnings(ticker, { limit: 8 })),
      }),
    ),
    quantset_etf_lookthrough: tool(
      "Read reported fund holdings or use reverse_exposure to find ETFs holding a stock.",
      { ticker, reverse_exposure: { type: "boolean" }, limit },
      ["ticker"],
      async ({ ticker, reverse_exposure = false, limit = 30 }) =>
        output(
          reverse_exposure
            ? await client.etfExposures(ticker, { limit })
            : await client.etfHoldings(ticker, { limit }),
        ),
    ),
    quantset_sec_ownership_and_segments: tool(
      "Read revenue segments, aggregate insider activity, institutional ownership or debt maturities.",
      {
        ticker,
        view: enumOf("segments", "insider-activity", "institutional-ownership", "debt-maturities"),
        limit,
      },
      ["ticker"],
      async ({ ticker, view = "segments", limit = 25 }) => {
        switch (view) {
          case "segments":
            return output(await client.segments(ticker, { limit }));
          case "insider-activity":
            return output(await client.insiderActivity(ticker));
          case "institutional-ownership":
            return output(await client.institutionalOwnership(ticker, { limit }));
          case "debt-maturities":
            return output(await client.debtMaturities(ticker, { limit }));
          default:
            throw new RangeError("Unsupported ownership or segments view");
        }
      },
    ),
    quantset_screen_stocks: tool(
      "Screen US or global stocks by market cap, sector, profitability, valuation and share count change.",
      {
        namespace: enumOf("us", "global"),
        country: text,
        sector: text,
        min_market_cap_b: number,
        min_roic: number,
        max_ev_to_fcf: number,
        max_pe_ttm: number,
        max_share_count_change_1y: number,
        as_of: text,
        limit,
      },
      [],
      async (filters) => output(await client.screener(filters)),
    ),
  };
}
