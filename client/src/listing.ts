import type {
  DatedOptions,
  EstimateOptions,
  InsiderOptions,
  FinancialMetricsOptions,
  HoldingsOptions,
  CreditReceipt,
  Quantset,
  Query,
  Result,
  HistoryOptions,
  StatementOptions,
} from "./index.js";
import type { Instrument } from "./models.js";

export type ResolveOptions = {
  exchange?: string;
  currency?: string;
  namespace?: Instrument["namespace"];
  assetType?: string;
};

export class ListingResolutionError extends Error {
  readonly code: "incomplete_search" | "ambiguous_instrument" | "unknown_instrument";
  readonly candidates: string[];
  readonly receipt?: CreditReceipt;
  readonly snapshotId: string | null;
  constructor(
    selector: string,
    readonly candidateDetails: Instrument[],
    page: Result<Instrument>,
    incomplete: boolean,
  ) {
    const code = incomplete
      ? "incomplete_search"
      : candidateDetails.length
        ? "ambiguous_instrument"
        : "unknown_instrument";
    const ids = candidateDetails.map((row) => row.instrument_id);
    super(
      selector +
        ": " +
        code +
        ". Choose a canonical ID or narrow the search by exchange and currency. " +
        ids.join(", "),
    );
    this.name = "ListingResolutionError";
    this.code = code;
    this.candidates = ids;
    this.receipt = page.receipt;
    this.snapshotId = page.snapshot_id;
  }
}

function canonicalId(value: string): string {
  const parts = /^(us|global|index|crypto):([a-z0-9][a-z0-9._-]*)$/i.exec(value.trim());
  if (!parts) throw new TypeError("Expected a canonical ID such as us:AAPL or global:VWCE.DE");
  const ns = parts[1].toLowerCase();
  const symbol = parts[2].toUpperCase();
  return ns + ":" + (ns === "us" ? symbol.replaceAll("-", ".") : symbol);
}

export async function resolveListing(
  client: Quantset,
  selector: string,
  options: ResolveOptions,
): Promise<Listing> {
  if (!selector.trim()) throw new TypeError("Supply a ticker, ISIN or canonical ID");
  const { namespace, assetType } = options;
  const exchange = options.exchange?.trim().toUpperCase();
  const currency = options.currency === "GBp" ? "GBp" : options.currency?.trim().toUpperCase();
  let key = selector.trim().toUpperCase();
  let page: Result<Instrument>;
  if (key.includes(":")) {
    const id = canonicalId(key);
    if (!exchange && !currency && !namespace && !assetType) return client.listing(id);
    page = await client.instrument(id);
    key = id.toUpperCase();
  } else {
    page = await client.instruments({
      q: key,
      exchange,
      namespace,
      asset_type: assetType,
      sort_by: "relevance",
      limit: 100,
    });
  }
  const matches = page.data.filter((row) => {
    const values = [row.instrument_id, row.symbol, row.listing_symbol, row.isin];
    if (row.namespace === "us") values.push(row.symbol.replaceAll(".", "-"));
    return (
      values.some((v) => v?.toUpperCase() === key) &&
      (!exchange || row.exchange?.toUpperCase() === exchange) &&
      (!currency || row.quote_currency === currency) &&
      (!namespace || row.namespace === namespace) &&
      (!assetType || row.asset_type === assetType)
    );
  });
  const incomplete =
    page.next_cursor != null || (page.total_count != null && page.total_count > page.data.length);
  if (incomplete || matches.length !== 1) throw new ListingResolutionError(selector, matches, page, incomplete);
  return new Listing(client, matches[0].instrument_id, matches[0], page.receipt, page.snapshot_id);
}

/** Relative periods use UTC calendar dates with an inclusive end. */
export function priceWindow(options: HistoryOptions) {
  const { period, maxPages, creditBudget, ...query } = options;
  if (period === undefined) return query;
  if (query.start !== undefined) throw new RangeError("Pass either period or start");
  const end = query.end ?? new Date().toISOString().slice(0, 10);
  const last = new Date(end + "T00:00:00Z");
  if (!Number.isFinite(+last) || last.toISOString().slice(0, 10) !== end)
    throw new RangeError("Invalid end date");
  const first = new Date(+last);
  const match = /^([1-9]\d{0,4})(d|w|mo|m|y)$/i.exec(period);
  if (period.toLowerCase() === "ytd") {
    first.setUTCMonth(0, 1);
  } else if (match) {
    const n = Number(match[1]),
      unit = match[2].toLowerCase();
    if (unit === "d" || unit === "w") {
      first.setUTCDate(first.getUTCDate() - n * (unit === "w" ? 7 : 1) + 1);
    } else {
      first.setUTCMonth(first.getUTCMonth() - n * (unit === "y" ? 12 : 1) + 1, 0);
      first.setUTCDate(Math.min(first.getUTCDate(), last.getUTCDate()));
    }
  } else throw new RangeError("Invalid period. Use 7d, 4w, 3mo, 1y, 5y or ytd");
  if (first.getUTCFullYear() < 1) throw new RangeError("Invalid period");
  const days = (+last - +first) / 86400000 + 1;
  if (query.limit === undefined && days > 20000)
    throw new RangeError("For a large window pass a limit and maxPages");
  return { ...query, start: first.toISOString().slice(0, 10), end, limit: query.limit ?? days };
}

export class Listing {
  readonly #client: Quantset;
  readonly instrumentId: string;
  constructor(
    client: Quantset,
    id: string,
    readonly details?: Instrument,
    readonly receipt?: CreditReceipt,
    readonly snapshotId?: string | null,
  ) {
    this.#client = client;
    this.instrumentId = canonicalId(id);
  }

  quote(options: Query = {}) {
    return this.#client.quote(this.instrumentId, options);
  }
  prices(options: HistoryOptions = {}) {
    return this.#client.priceHistory(this.instrumentId, { ...options, maxPages: options.maxPages ?? 1 });
  }
  snapshot(options: Query = {}) {
    return this.#client.snapshot(this.instrumentId, options);
  }
  income(options: StatementOptions = {}) {
    return this.#client.income(this.instrumentId, options);
  }
  balanceSheet(options: StatementOptions = {}) {
    return this.#client.balanceSheet(this.instrumentId, options);
  }
  cashFlow(options: StatementOptions = {}) {
    return this.#client.cashFlow(this.instrumentId, options);
  }
  insiders(options: InsiderOptions = {}) {
    return this.#client.insiders(this.instrumentId, options);
  }
  insiderActivity(options: Query = {}) {
    return this.#client.insiderActivity(this.instrumentId, options);
  }
  estimates(options: EstimateOptions = {}) {
    return this.#client.estimates(this.instrumentId, options);
  }
  earnings(options: Query = {}) {
    return this.#client.earnings(this.instrumentId, options);
  }
  valuation(options: DatedOptions = {}) {
    return this.#client.valuation(this.instrumentId, options);
  }
  holdings(options: HoldingsOptions = {}) {
    return this.#client.etfHoldings(this.instrumentId, options);
  }
  exposures(options: Query = {}) {
    return this.#client.etfExposures(this.instrumentId, options);
  }
  profile(options: Query = {}) {
    return this.#client.etfProfile(this.instrumentId, options);
  }
  sharesOutstanding(options: Query = {}) {
    return this.#client.sharesOutstanding(this.instrumentId, options);
  }
  financialMetrics(options: FinancialMetricsOptions = {}) {
    return this.#client.financialMetrics(this.instrumentId, options);
  }
  segments(options: Query = {}) {
    return this.#client.segments(this.instrumentId, options);
  }
  institutionalOwnership(options: Query = {}) {
    return this.#client.institutionalOwnership(this.instrumentId, options);
  }
  analystConsensus(options: Query = {}) {
    return this.#client.analystConsensus(this.instrumentId, options);
  }
  peers(options: Query = {}) {
    return this.#client.peers(this.instrumentId, options);
  }
  news(options: Query = {}) {
    return this.#client.news(this.instrumentId, options);
  }
  returns(options: Query = {}) {
    return this.#client.returns(this.instrumentId, options);
  }
  totalReturn(options: Query = {}) {
    return this.#client.totalReturn(this.instrumentId, options);
  }
  dividends(options: Query = {}) {
    return this.#client.corporateActions(this.instrumentId, { ...options, kind: "dividends" });
  }
  intraday(options: Query = {}) {
    return this.#client.intraday(this.instrumentId, options);
  }
  filings(options: Query = {}) {
    return this.#client.filings(this.instrumentId, options);
  }
  options(options: Query = {}) {
    return this.#client.options(this.instrumentId, options);
  }
  drawdowns(options: Query & { start: string }) {
    return this.#client.drawdowns(this.instrumentId, options);
  }
  debtMaturities(options: Query = {}) {
    return this.#client.debtMaturities(this.instrumentId, options);
  }
  shortVolume(options: Query = {}) {
    return this.#client.shortVolume(this.instrumentId, options);
  }
  settledShortInterest(options: Query = {}) {
    return this.#client.settledShortInterest(this.instrumentId, options);
  }
  delistings(options: Query = {}) {
    return this.#client.delistings({ ...options, ticker: this.instrumentId });
  }
  analystRatings(options: Query = {}) {
    return this.#client.analystRatings(this.instrumentId, options);
  }
  lineItems(
    fields: string | readonly string[],
    options: {
      period?: "annual" | "quarterly" | "ttm";
      start?: string;
      end?: string;
      limitPerInstrument?: number;
    } = {},
  ) {
    const { limitPerInstrument, ...params } = options;
    return this.#client.lineItems({
      ...params,
      tickers: [this.instrumentId],
      line_items: typeof fields === "string" ? [fields] : [...fields],
      limit_per_instrument: limitPerInstrument,
    });
  }
  corporateActions(options: Query = {}) {
    return this.#client.corporateActions(this.instrumentId, options);
  }
  secFacts(options: Query = {}) {
    return this.#client.secFacts({ ticker: this.instrumentId }, options);
  }
  context(options: Query = {}) {
    return this.#client.context(this.instrumentId, options);
  }
}
