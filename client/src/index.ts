import { Listing, resolveListing, priceWindow, type ResolveOptions } from "./listing.js";
export { Listing, ListingResolutionError, type ResolveOptions } from "./listing.js";
import type {
  Capabilities,
  MarketStatus,
  EtfProfile,
  Drawdown,
  InsiderActivity,
  SecInsiderTransaction,
  HistoricalValuation,
  SharesOutstandingRecord,
  HistoricalFinancialMetricsRow,
  RevenueSegment,
  InstitutionalHolding,
  DebtMaturity,
  PeerComparison,
  NewsItem,
  DailyReturn,
  TotalReturnSeries,
  AgentContextPack,
  OptionsChainSnapshot,
  ShortVolumePoint,
  ShortInterestPoint,
  DelistedSecurity,
  AnalystRating,
  SecFilingRecord,
  Price,
  Instrument,
  IntradayBar,
  InstrumentSnapshot,
  Fundamentals,
  Statement as StatementRow,
  IncomeStatementValues,
  BalanceSheetValues,
  CashFlowValues,
  AnalystConsensusRow,
  Estimate,
  Earnings,
  CorporateAction,
  EtfConstituent,
  SecFact,
  MacroObservation,
  MacroSeriesInfo,
  TreasuryYieldCurvePoint,
  FxRate,
  Provenance,
  LineItemsSearchRequest,
  ProjectedLineItems,
  ScreenerSearchRequest,
  ScreenerSearchHit,
} from "./models.js";
export type * from "./models.js";
export type { InstrumentSnapshot as Snapshot } from "./models.js";

// Sent with every request so QuantSet can tell which client and version made it. Equal to the version in package.json.
const AGENT = "quantset-js/0.2.4";

export interface CreditReceipt {
  credit_cost: number | null;
  credits_remaining: number | null;
  rate_card_version: string | null;
  request_id: string | null;
}
export interface BilledResponse<T> {
  data: T;
  receipt: CreditReceipt;
}
export type BillingUnit = "request" | "selector" | "bars" | "periods" | "screen" | "rows";
export interface RateRule {
  unit: BillingUnit;
  base: number;
  block_size: number;
  increment: number;
  included_units: number;
  rounding: "ceil" | "floor";
}
export type CreditLimit = { maxCredits?: number; workflowId?: string };
function creditLimit(n: number | undefined) {
  if (n !== undefined && (!Number.isSafeInteger(n) || n < 0 || n >= 1e12))
    throw new RangeError("Credit limits must be integers between 0 and 999999999999");
  return n;
}
function creditReceipt(headers: Headers): CreditReceipt {
  const number = (header: string) => {
    const value = headers.get(header);
    return value !== null && /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : null;
  };
  return {
    credit_cost: number("X-Credit-Cost"),
    credits_remaining: number("X-Credits-Remaining"),
    rate_card_version: headers.get("X-Rate-Card-Version"),
    request_id: headers.get("X-Request-Id"),
  };
}

export interface Page<Row> {
  receipt?: CreditReceipt;
  page_receipts?: CreditReceipt[];
  data: Row[];
  schema_version: "1.0";
  snapshot_id: string | null;
  total_count: number | null;
  next_cursor: string | null;
  provenance: Provenance;
}

/** Convenience methods live on the prototype so JSON serialization keeps the page shape. */
export interface Result<Row> extends Page<Row> {}
export class Result<Row> implements Iterable<Row> {
  constructor(page: Page<Row>) {
    if (
      !Array.isArray(page?.data) ||
      !(page.snapshot_id === null || typeof page.snapshot_id === "string") ||
      !(page.next_cursor === null || typeof page.next_cursor === "string")
    ) {
      throw new Error("Expected a Quantset JSON page. Use get() for other response formats");
    }
    Object.assign(this, page);
  }
  get empty() {
    return this.data.length === 0;
  }
  get length() {
    return this.data.length;
  }
  get warnings() {
    return this.provenance?.limitations ?? [];
  }
  get creditCost(): number | null {
    const receipts = this.page_receipts?.length ? this.page_receipts : this.receipt ? [this.receipt] : [];
    if (!receipts.length || receipts.some((r) => r.credit_cost == null)) return null;
    return receipts.reduce((n, r) => n + r.credit_cost!, 0);
  }
  [Symbol.iterator]() {
    return this.data[Symbol.iterator]();
  }
  first(): Row | undefined {
    return this.data[0];
  }
  one(): Row {
    if (this.data.length !== 1 || this.next_cursor !== null)
      throw new Error("Expected one row without a continuation");
    return this.data[0];
  }
}

export type Query = Record<string, string | number | boolean | readonly string[] | undefined>;
type Dates = { start?: string; end?: string };
type Continuation = { cursor?: string; snapshot_id?: string; snapshotId?: string };
export type PricesOptions = Dates &
  Continuation &
  CreditLimit & { period?: string; limit?: number; basis?: "raw" | "comparable" };
export type HistoryOptions = PricesOptions & { maxPages?: number; creditBudget?: number };
export type StatementOptions = Dates &
  Continuation &
  CreditLimit & {
    limitPerInstrument?: number;
    asOf?: string;
    period?: StatementRow["period"];
    limit_per_instrument?: number;
    as_of?: string;
  };
export type DatedOptions = Query & Dates & Continuation & { limit?: number };
export type InsiderOptions = DatedOptions & {
  transactionCode?: string;
  minValue?: number;
  ownerCik?: string;
  exclude10b51?: boolean;
  filedBefore?: string;
  includeAmendments?: boolean;
};
export type HoldingsOptions = Query &
  Continuation & { q?: string; sector?: string; asOf?: string; limit?: number };
export type EstimateOptions = Query &
  Continuation & { metric?: "eps" | "revenue"; limit?: number; asOf?: string; history?: boolean };
export type FinancialMetricsOptions = Query &
  Continuation & { period?: "annual" | "quarterly" | "ttm"; asOf?: string; limit?: number };
type Values = { income: IncomeStatementValues; balance_sheet: BalanceSheetValues; cash_flow: CashFlowValues };
type Tickers = string | readonly string[];
function tickerList(tickers: Tickers): readonly string[] {
  const list = typeof tickers === "string" ? [tickers] : tickers;
  if (
    !Array.isArray(list) ||
    !list.length ||
    list.some((t) => typeof t !== "string" || !t.trim() || t.includes(","))
  ) {
    throw new TypeError("Provide one ticker or a nonempty list of individual tickers");
  }
  return list;
}

function apiParams(query: Query): Query {
  const params: Query = {};
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined) continue;
    const name =
      key === "exclude10b51" ? "exclude_10b5_1" : key.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase());
    if (Object.hasOwn(params, name)) throw new TypeError("Duplicate option " + name);
    params[name] = value;
  }
  return params;
}
type SecFactSelector = { ticker: string; issuer_cik?: never } | { ticker?: never; issuer_cik: string };

export type ListingCandidate = Pick<
  Instrument,
  "instrument_id" | "name" | "exchange" | "quote_currency" | "latest_price_date"
> & { asset_type: string | null };

export interface ErrorBody {
  code?: string;
  affordable_page?: { field: string; value: number };
  required_credits?: number;
  maximum_credits?: number;
  credits_remaining?: number;
  detail: string;
  field?: string;
  hint?: string;
  docs_url?: string;
  signup_endpoint?: string;
  checkout_url?: string;
  subscription_checkout_url?: string;
  owner_message?: string;
  agent_directive?: string;
  candidates?: string[];
  candidate_details?: ListingCandidate[];
  snapshot_id?: string;
}

export interface DocSearchMatch {
  id: string;
  kind: "recipe" | "endpoint" | "fmp" | "guide";
  title: string;
  method: string | null;
  path: string | null;
  mcp_call: string | null;
  python_call: string | null;
  credit_price: string | null;
  sandbox: "keyless" | "mw_demo" | "personal_key_required" | "n/a";
  url: string;
}

export interface DocSearchResult {
  schema_version: string;
  query: string;
  match_count: number;
  markdown: string;
  matches: DocSearchMatch[];
}

export class QuantsetError extends Error {
  public readonly retryAfter: string | null;
  public readonly receipt: CreditReceipt;
  constructor(
    public readonly response: Response,
    public readonly error: ErrorBody,
  ) {
    const retry = response.headers.get("Retry-After");
    super(
      "Quantset HTTP " +
        response.status +
        ": " +
        error.detail +
        (error.candidates?.length ? " Choose an instrument_id: " + error.candidates.join(", ") : "") +
        (retry === null ? "" : " (Retry-After: " + retry + ")") +
        (error.owner_message ? " | " + error.owner_message : "") +
        (response.status === 403 && error.code === "insufficient_access"
          ? " (For standalone scripts, run `npx quantset init` or set QUANTSET_API_KEY.)"
          : ""),
    );
    this.name = "QuantsetError";
    this.retryAfter = retry;
    this.receipt = creditReceipt(response.headers);
  }

  get code() {
    return this.error.code;
  }
  get detail() {
    return this.error.detail;
  }
  get field() {
    return this.error.field;
  }
  get candidates() {
    return this.error.candidates;
  }
  get candidateDetails() {
    return this.error.candidate_details;
  }
  get hint() {
    return this.error.hint;
  }
  get ownerMessage() {
    return this.error.owner_message;
  }
  get agentDirective() {
    return this.error.agent_directive;
  }
  get signupEndpoint() {
    return this.error.signup_endpoint;
  }
  get checkoutUrl() {
    return this.error.checkout_url;
  }
  get affordablePage() {
    return this.error.affordable_page;
  }
  toJSON() {
    return {
      ...this.error,
      status: this.response.status,
      credit_cost: this.receipt.credit_cost,
      retry_after: this.retryAfter,
    };
  }
}

export class AmbiguousInstrumentError extends QuantsetError {
  override name = "AmbiguousInstrumentError";
}
export class RateLimitError extends QuantsetError {
  override name = "RateLimitError";
}
export class CreditLimitError extends QuantsetError {
  override name = "CreditLimitError";
}
export class BudgetError extends Error {
  override name = "BudgetError";
}

export interface ClientOptions {
  apiKey?: string;
  baseUrl?: string;
  maxCreditsPerRequest?: number;
  workflowId?: string;
  creditBudget?: number;
}

// Only the Node environment field used for authentication. Consumers need no Node typings.
declare const process: { env: { QUANTSET_API_KEY?: string } };
function defaultKey() {
  return (typeof process !== "undefined" && process.env?.QUANTSET_API_KEY) || "mw_demo";
}

export class Quantset {
  private readonly maxCreditsPerRequest?: number;
  private readonly workflowId?: string;
  readonly #apiKey: string;
  private readonly baseUrl: string;
  #remaining?: number;
  #queue: Promise<void> = Promise.resolve();

  constructor(options?: ClientOptions);
  constructor(apiKey?: string, baseUrl?: string, options?: Omit<ClientOptions, "apiKey" | "baseUrl">);
  constructor(
    keyOrOptions: string | ClientOptions = defaultKey(),
    baseUrl = "https://api.quantset.dev",
    options: Omit<ClientOptions, "apiKey" | "baseUrl"> = {},
  ) {
    const config =
      typeof keyOrOptions === "string" ? { ...options, apiKey: keyOrOptions, baseUrl } : keyOrOptions;
    this.#apiKey = config.apiKey ?? defaultKey();
    this.baseUrl = config.baseUrl ?? baseUrl;
    this.maxCreditsPerRequest = creditLimit(config.maxCreditsPerRequest);
    this.workflowId = config.workflowId;
    this.#remaining = creditLimit(config.creditBudget);
  }

  get budgetRemaining() {
    return this.#remaining;
  }
  listing(id: string) {
    return new Listing(this, id);
  }
  resolve(selector: string, options: ResolveOptions = {}) {
    return resolveListing(this, selector, options);
  }
  stock(selector: string, options: Omit<ResolveOptions, "assetType"> = {}) {
    return this.resolve(selector, { ...options, assetType: "stock" });
  }
  etf(selector: string, options: Omit<ResolveOptions, "assetType"> = {}) {
    return this.resolve(selector, { ...options, assetType: "etf" });
  }
  capabilities() {
    return this.get<Capabilities>("capabilities");
  }
  marketStatus(at?: string) {
    return this.get<MarketStatus>("market-status", { at });
  }

  /** Fetch one response relative to /api/v1. Lists and non-page objects retain their wire shape. */
  get(path: string, params: Query & { format: "csv" }): Promise<string>;
  get<T = unknown>(path: string, params?: Query): Promise<T>;
  async get<T = unknown>(path: string, params: Query = {}): Promise<T> {
    return (await this.getWithReceipt<T>(path, params)).data;
  }

  async post<T = unknown>(path: string, body: object): Promise<T> {
    return (await this.postWithReceipt<T>(path, body)).data;
  }

  getWithReceipt<T = unknown>(
    path: string,
    params: Query = {},
    options: CreditLimit = {},
  ): Promise<BilledResponse<T>> {
    return this.request("GET", path, params, undefined, options);
  }

  postWithReceipt<T = unknown>(
    path: string,
    body: object,
    options: CreditLimit = {},
  ): Promise<BilledResponse<T>> {
    return this.request("POST", path, {}, body, options);
  }

  rateCard() {
    return this.get<{ rate_card_version: string; rules: Record<string, RateRule> }>("billing/rate-card");
  }

  async searchDocs(q: string, limit = 3): Promise<DocSearchResult> {
    const url = new URL(this.baseUrl.replace(/\/$/, "") + "/docs/search");
    url.searchParams.set("q", q);
    url.searchParams.set("limit", String(limit));
    const response = await fetch(url, {
      method: "GET",
      headers: new Headers({ Accept: "application/json", "User-Agent": AGENT }),
      redirect: "error",
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      const text = await response.text();
      let error: ErrorBody = { detail: text || response.statusText };
      try {
        const parsed = JSON.parse(text);
        if (typeof parsed?.detail === "string") error = parsed;
      } catch {
        /* Fallback to plain text */
      }
      throw new QuantsetError(response, error);
    }
    return (await response.json()) as DocSearchResult;
  }

  private async request<T>(
    method: "GET" | "POST",
    path: string,
    params: Query,
    body: object | undefined,
    options: CreditLimit,
  ): Promise<BilledResponse<T>> {
    if (this.#remaining === undefined) return this.send<T>(method, path, params, body, options);
    // Concurrent users of one budget must see the last settled balance.
    const next = this.#queue.then(() => this.send<T>(method, path, params, body, options));
    this.#queue = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  private async send<T>(
    method: "GET" | "POST",
    path: string,
    params: Query,
    body: object | undefined,
    options: CreditLimit,
  ): Promise<BilledResponse<T>> {
    if (this.#remaining === 0) throw new BudgetError("Client credit budget exhausted");
    const decoded = decodeURIComponent(path);
    if (
      !path ||
      path.startsWith("//") ||
      /^[a-z][a-z\d+.-]*:/i.test(path) ||
      /[?#]/.test(path) ||
      decoded.includes("\\") ||
      decoded.split("/").includes("..")
    ) {
      throw new Error("Expected a relative API path with query parameters passed separately");
    }
    const url = new URL(this.baseUrl.replace(/\/$/, "") + "/api/v1/" + path.replace(/^\/api\/v1\/|^\//, ""));
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined)
        url.searchParams.set(key, Array.isArray(value) ? value.join(",") : String(value));
    }
    const headers = new Headers({ "X-API-Key": this.#apiKey, "User-Agent": AGENT });
    const cap = creditLimit(options.maxCredits);
    const maximum = Math.min(
      cap ?? Infinity,
      this.maxCreditsPerRequest ?? Infinity,
      this.#remaining ?? Infinity,
    );
    if (Number.isFinite(maximum)) headers.set("X-Max-Credits", String(maximum));
    const workflow = options.workflowId ?? this.workflowId;
    if (workflow !== undefined) headers.set("X-Workflow-Id", workflow);
    if (body !== undefined) headers.set("Content-Type", "application/json");
    const encoded = body === undefined ? undefined : JSON.stringify(body);
    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers,
        redirect: "error",
        signal: AbortSignal.timeout(30_000),
        body: encoded,
      });
    } catch (error) {
      if (this.#remaining !== undefined) this.#remaining = 0;
      throw error;
    }
    if (!response.ok) {
      const text = await response.text();
      let error: ErrorBody = { detail: text || response.statusText };
      try {
        const parsed = JSON.parse(text);
        if (typeof parsed?.detail === "string") error = parsed;
      } catch {
        /* Plain-text and empty error bodies use the HTTP fallback. */
      }
      if (error.code === "ambiguous_instrument") throw new AmbiguousInstrumentError(response, error);
      if (response.status === 429) throw new RateLimitError(response, error);
      if (
        response.status === 402 ||
        error.code === "credit_budget_exceeded" ||
        error.code === "insufficient_credits"
      ) {
        throw new CreditLimitError(response, error);
      }
      throw new QuantsetError(response, error);
    }
    const receipt = creditReceipt(response.headers);
    if (this.#remaining !== undefined) {
      if (receipt.credit_cost === null || receipt.credit_cost > maximum) {
        this.#remaining = 0;
        throw new BudgetError("Missing or inconsistent credit receipt. Further budgeted calls are blocked.");
      }
      this.#remaining -= receipt.credit_cost;
    }
    const data = params.format === "csv" ? ((await response.text()) as T) : ((await response.json()) as T);
    return { data, receipt };
  }

  async page<T = Record<string, unknown>>(
    path: string,
    params: Query = {},
    options: CreditLimit = {},
  ): Promise<Result<T>> {
    const { max_credits: cap, workflow_id: workflow, ...query } = apiParams(params);
    if (cap !== undefined && typeof cap !== "number") throw new RangeError("maxCredits must be a number");
    if (workflow !== undefined && typeof workflow !== "string")
      throw new TypeError("workflowId must be a string");
    const limits = [creditLimit(cap), creditLimit(options.maxCredits)].filter(
      (n): n is number => n !== undefined,
    );
    const { data: result, receipt } = await this.getWithReceipt<Page<T>>(path, query, {
      maxCredits: limits.length ? Math.min(...limits) : undefined,
      workflowId: options.workflowId ?? workflow,
    });
    return new Result({ ...result, receipt });
  }

  async *paginate<T = Record<string, unknown>>(
    path: string,
    params: Query = {},
    maxPages?: number,
    creditBudget?: number,
  ): AsyncGenerator<Result<T>> {
    let credits = creditLimit(creditBudget);
    if (maxPages !== undefined && (!Number.isInteger(maxPages) || maxPages < 1)) {
      throw new RangeError("maxPages must be a positive integer");
    }
    const query = apiParams(params);
    const seen = new Set([query.cursor]);
    let snapshot = query.snapshot_id;
    for (let count = 0; maxPages === undefined || count < maxPages; count++) {
      const page = await this.page<T>(path, query, { maxCredits: credits });
      if (credits !== undefined) {
        const spent = page.receipt?.credit_cost;
        if (spent == null || spent > credits)
          throw new BudgetError("Missing or inconsistent credit receipt on a budgeted read");
        credits -= spent;
      }
      if (snapshot !== undefined && page.snapshot_id !== snapshot)
        throw new Error("Quantset changed snapshots during pagination");
      snapshot = page.snapshot_id ?? undefined;
      const cursor = page.next_cursor;
      if (cursor !== null && seen.has(cursor)) throw new Error("Quantset returned a repeated cursor");
      yield page;
      if (cursor === null || credits === 0 || this.#remaining === 0) return;
      if (snapshot === undefined) throw new Error("Quantset returned a continuation without a snapshot");
      seen.add(cursor);
      Object.assign(query, { cursor, snapshot_id: snapshot });
    }
  }

  /** Fetch one daily price page, with rows in ascending order. */
  prices(ticker: string, options: PricesOptions = {}): Promise<Result<Price>> {
    return this.page("prices", { ...priceWindow(options), ticker });
  }

  /** Fetch at most maxPages daily price pages and combine them in ascending order. */
  async priceHistory(
    ticker: string,
    { maxPages, creditBudget, ...options }: HistoryOptions & { maxPages: number },
  ): Promise<Result<Price>> {
    if (!Number.isInteger(maxPages) || maxPages < 1)
      throw new RangeError("maxPages must be a positive integer");
    const pages: Page<Price>[] = [];
    for await (const page of this.paginate<Price>(
      "prices",
      { ...priceWindow(options), ticker },
      maxPages,
      creditBudget,
    ))
      pages.push(page);
    const newest = pages[0];
    const next_cursor = pages[pages.length - 1].next_cursor;
    const page_receipts = pages.flatMap((page) => (page.receipt ? [page.receipt] : []));
    const limitations = [...new Set(pages.flatMap((page) => page.provenance?.limitations ?? []))];
    const provenance = limitations.length ? { ...newest.provenance, limitations } : newest.provenance;
    return new Result({
      ...newest,
      provenance,
      next_cursor,
      receipt: pages.length === 1 ? newest.receipt : undefined,
      page_receipts,
      data: pages.reverse().flatMap((page) => page.data),
    });
  }

  statements<K extends keyof Values>(kind: K, tickers: Tickers, options: StatementOptions = {}) {
    if (!["income", "balance_sheet", "cash_flow"].includes(kind)) throw new Error("Unknown statement kind");
    return this.page<StatementRow & { values: Values[K] }>("financial-statements/" + kind, {
      ...options,
      tickers: tickerList(tickers),
    });
  }

  income(tickers: Tickers, options: StatementOptions = {}) {
    return this.statements("income", tickers, options);
  }
  balance_sheet(tickers: Tickers, options: StatementOptions = {}) {
    return this.statements("balance_sheet", tickers, options);
  }
  cash_flow(tickers: Tickers, options: StatementOptions = {}) {
    return this.statements("cash_flow", tickers, options);
  }

  search(q: string, params: Query = {}) {
    return this.instruments({ ...params, q });
  }
  instruments(params: Query = {}) {
    return this.page<Instrument>("instruments", params);
  }
  instrument(instrumentId: string, params: Query = {}) {
    return this.page<Instrument>("instruments/" + encodeURIComponent(instrumentId), params);
  }
  quote(ticker: string, params: Query = {}) {
    return this.quotes([ticker], params);
  }
  quotes(tickers: Tickers, params: Query = {}) {
    return this.page<Price>("quotes", { ...params, tickers: tickerList(tickers) });
  }
  intraday(ticker: string, params: Query = {}) {
    return this.page<IntradayBar>("intraday", { ...params, ticker });
  }
  snapshot(ticker: string, params: Query = {}) {
    return this.page<InstrumentSnapshot>("snapshots", { ...params, ticker });
  }
  fundamentals(params: Query = {}) {
    return this.page<Fundamentals>("fundamentals", params);
  }
  screener(params: Query = {}) {
    return this.page<InstrumentSnapshot>("screener", params);
  }
  analyst_consensus(ticker: string, params: Query = {}) {
    return this.page<AnalystConsensusRow>("analyst-consensus", { ...params, ticker });
  }
  estimates(ticker: string, params: EstimateOptions = {}) {
    return this.page<Estimate>("estimates", { ...params, ticker });
  }
  earnings(ticker: string, params: Query = {}) {
    return this.page<Earnings>("earnings", { ...params, ticker });
  }
  corporate_actions(ticker: string, params: Query = {}) {
    return this.page<CorporateAction>("calendar/corporate-actions", { ...params, ticker });
  }
  etf_holdings(ticker: string, params: Query = {}) {
    return this.page<EtfConstituent>("etf-holdings", { ...params, ticker });
  }
  sec_facts(selector: SecFactSelector, params: Query = {}) {
    return this.page<SecFact>("sec/company-facts", { ...params, ...selector });
  }
  balanceSheet(tickers: Tickers, options: StatementOptions = {}) {
    return this.balance_sheet(tickers, options);
  }
  cashFlow(tickers: Tickers, options: StatementOptions = {}) {
    return this.cash_flow(tickers, options);
  }
  etfHoldings(ticker: string, params: HoldingsOptions = {}) {
    return this.etf_holdings(ticker, params);
  }
  corporateActions(ticker: string, params: Query = {}) {
    return this.corporate_actions(ticker, params);
  }
  analystConsensus(ticker: string, params: Query = {}) {
    return this.analyst_consensus(ticker, params);
  }
  secFacts(selector: SecFactSelector, params: Query = {}) {
    return this.sec_facts(selector, params);
  }
  macroSeries(params: Query = {}) {
    return this.macro_series(params);
  }
  treasuryYields(params: Query = {}) {
    return this.treasury_yields(params);
  }
  etfExposures(ticker: string, params: Query = {}) {
    return this.page<EtfConstituent>("etf-exposures", { ...params, ticker });
  }
  etfProfile(ticker: string, params: Query = {}) {
    return this.page<EtfProfile>("etf-profile", { ...params, ticker });
  }
  insiderActivity(ticker: string, params: Query = {}) {
    return this.page<InsiderActivity>("insider-activity", { ...params, ticker });
  }
  insiders(ticker: string, params: InsiderOptions = {}) {
    return this.page<SecInsiderTransaction>("sec/insider-transactions", { ...params, ticker });
  }
  valuation(ticker: string, params: DatedOptions = {}) {
    return this.page<HistoricalValuation>("historical-valuations", { ...params, ticker });
  }
  sharesOutstanding(ticker: string, params: Query = {}) {
    return this.page<SharesOutstandingRecord>("shares-outstanding", { ...params, ticker });
  }
  financialMetrics(ticker: string, params: FinancialMetricsOptions = {}) {
    return this.page<HistoricalFinancialMetricsRow>("financial-metrics", { ...params, ticker });
  }
  segments(ticker: string, params: Query = {}) {
    return this.page<RevenueSegment>("segments", { ...params, ticker });
  }
  institutionalOwnership(ticker: string, params: Query = {}) {
    return this.page<InstitutionalHolding>("institutional-ownership", { ...params, ticker });
  }
  debtMaturities(ticker: string, params: Query = {}) {
    return this.page<DebtMaturity>("debt-maturities", { ...params, ticker });
  }
  peers(ticker: string, params: Query = {}) {
    return this.page<PeerComparison>("peers", { ...params, ticker });
  }
  news(ticker: string, params: Query = {}) {
    return this.page<NewsItem>("news", { ...params, ticker });
  }
  returns(ticker: string, params: Query = {}) {
    return this.page<DailyReturn>("returns", { ...params, ticker });
  }
  totalReturn(ticker: string, params: Query = {}) {
    return this.page<TotalReturnSeries>("total-return", { ...params, ticker });
  }
  context(ticker: string, params: Query = {}) {
    return this.page<AgentContextPack>("context", { ...params, ticker });
  }
  options(ticker: string, params: Query = {}) {
    return this.page<OptionsChainSnapshot>("options", { ...params, ticker });
  }
  shortVolume(ticker: string, params: Query = {}) {
    return this.page<ShortVolumePoint>("short-volume", { ...params, ticker });
  }
  settled_short_interest(ticker: string, params: Query = {}) {
    return this.page<ShortInterestPoint>("settled-short-interest", { ...params, ticker });
  }
  settledShortInterest(ticker: string, params: Query = {}) {
    return this.settled_short_interest(ticker, params);
  }
  delistings(params: Query = {}) {
    return this.page<DelistedSecurity>("delistings", params);
  }
  analystRatings(ticker: string, params: Query = {}) {
    return this.page<AnalystRating>("analyst-ratings", { ...params, ticker });
  }
  filings(ticker: string, params: Query = {}) {
    return this.page<SecFilingRecord>("sec/filings", { ...params, ticker });
  }
  drawdowns(ticker: string, params: Query = {}) {
    return this.page<Drawdown>("drawdowns", { ...params, ticker });
  }
  searchScreener(body: ScreenerSearchRequest) {
    return this.postWithReceipt<Page<ScreenerSearchHit>>("screener/search", body).then(
      ({ data, receipt }) => new Result({ ...data, receipt }),
    );
  }
  lineItems(body: LineItemsSearchRequest) {
    return this.postWithReceipt<Page<ProjectedLineItems>>("financial-statements/line-items", body).then(
      ({ data, receipt }) => new Result({ ...data, receipt }),
    );
  }
  macro(params: Query = {}) {
    return this.page<MacroObservation>("macro/indicators", params);
  }
  macro_series(params: Query = {}) {
    return this.page<MacroSeriesInfo>("macro/series", params);
  }
  treasury_yields(params: Query = {}) {
    return this.page<TreasuryYieldCurvePoint>("macro/treasury-yields", params);
  }
  fx(params: Query = {}) {
    return this.page<FxRate>("fx/rates", params);
  }
}

/** Shortcuts use the environment key. Use a Quantset instance to share a credit budget. */
export function stock(selector: string, options?: Omit<ResolveOptions, "assetType">) {
  return new Quantset().stock(selector, options);
}
export function etf(selector: string, options?: Omit<ResolveOptions, "assetType">) {
  return new Quantset().etf(selector, options);
}
export function listing(id: string) {
  return new Quantset().listing(id);
}
export function resolve(selector: string, options?: ResolveOptions) {
  return new Quantset().resolve(selector, options);
}
export function searchDocs(q: string, limit = 3) {
  return new Quantset().searchDocs(q, limit);
}

export { createQuantsetTools, type QuantsetToolSpec } from "./tools.js";
