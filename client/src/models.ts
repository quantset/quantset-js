// Generated from public contract models by scripts/generate-sdk-types.py.

export interface ShareBasisBreak {
  basis_break_date: string;
  break_kind: string;
  overnight_ratio: number | null;
}

export interface Provenance {
  as_of: string | null;
  observed_at: string | null;
  currency: string | null;
  unit: string;
  scale: 1;
  basis: string;
  point_in_time: boolean;
  comparable_from: string | null;
  share_basis_breaks: Array<ShareBasisBreak>;
  limitations: Array<string>;
}

export interface Price {
  instrument_id: string;
  quote_currency: string | null;
  date: string;
  open: number | null;
  high: number | null;
  low: number | null;
  close: number | null;
  split_adj_close: number | null;
  adj_close: number | null;
  adjusted_as_of: string | null;
  change_pct: number | null;
  volume: number | null;
  dollar_volume: number | null;
  market_cap: number | null;
  shares_outstanding: number | null;
  volume_unit: "shares" | "base_asset_units" | "index_points";
  adjustment: string;
}

export interface Instrument {
  sector: string | null;
  sector_as_of: string | null;
  sector_funds: Array<string>;
  directory_sector: string | null;
  sector_coverage: "direct" | "linked_isin" | "directory_only" | "industry_only" | "not_applicable" | "unclassified";
  sector_asset_type: string | null;
  sector_isin: string | null;
  sector_link_venue: string | null;
  sector_link_ticker: string | null;
  directory_link_venue: string | null;
  directory_link_ticker: string | null;
  industry_label: string | null;
  sic_code: string | null;
  sic_description: string | null;
  instrument_id: string;
  namespace: "us" | "global" | "crypto" | "index";
  symbol: string;
  listing_symbol: string | null;
  isin: string | null;
  name: string | null;
  country: string | null;
  exchange: string | null;
  asset_type: string;
  quote_currency: string | null;
  base_asset: string | null;
  quote_asset: string | null;
  cik: string | null;
  sic: string | null;
  industry: string | null;
  sector_label: string | null;
  sector_scheme: "sec_division" | "directory" | null;
  has_financials: boolean;
  reference_market: string | null;
  reference_group: string | null;
  reference_symbol: string | null;
  is_active: boolean;
  listing_status: "active" | "stale" | "unpriced" | "inactive_or_delisted";
  latest_price_date: string | null;
  latest_close: number | null;
  usd_price: number | null;
  market_cap_b: number | null;
  pe_ttm: number | null;
  dividend_yield_pct: number | null;
  rev_growth_qoq_pct: number | null;
  etf_asset_class: string | null;
  backing_type: string | null;
  fund_category: string | null;
  category_basis: string | null;
  daily_target_multiple: number | null;
  multiple_basis: string | null;
  direction: string | null;
  corroboration_status: string | null;
  weighted_maturity_years: number | null;
  credit_quality: string | null;
  benchmark_index: string | null;
  benchmark_instrument_id: string | null;
  underlying_instrument_id: string | null;
  expense_ratio_pct: number | null;
}

export interface IntradayBar {
  instrument_id: string;
  quote_currency: "USD";
  ts_utc: string;
  date_local: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number | null;
  cross_checked: boolean;
  quarantined_days: number;
}

export interface InstrumentSnapshot {
  sector: string | null;
  sector_as_of: string | null;
  sector_funds: Array<string>;
  directory_sector: string | null;
  sector_coverage: "direct" | "linked_isin" | "directory_only" | "industry_only" | "not_applicable" | "unclassified";
  sector_asset_type: string | null;
  sector_isin: string | null;
  sector_link_venue: string | null;
  sector_link_ticker: string | null;
  directory_link_venue: string | null;
  directory_link_ticker: string | null;
  industry_label: string | null;
  sic_code: string | null;
  sic_description: string | null;
  instrument_id: string;
  namespace: "us" | "global" | "crypto" | "index";
  symbol: string;
  name: string | null;
  country: string | null;
  exchange: string | null;
  security_type: string | null;
  asset_type: string | null;
  cik: string | null;
  sic: string | null;
  industry: string | null;
  sec_sector: string | null;
  gics_sector: string | null;
  latest_date: string | null;
  stale_days: number | null;
  is_active: boolean | null;
  has_financials: boolean | null;
  quote_currency: string | null;
  native_close: number | null;
  usd_rate: number | null;
  fx_date: string | null;
  price: number | null;
  daily_open: number | null;
  daily_high: number | null;
  daily_low: number | null;
  volume: number | null;
  shares_out: number | null;
  price_adjustment: string | null;
  last_share_change: string | null;
  change_1d_pct: number | null;
  change_5d_pct: number | null;
  change_1m_pct: number | null;
  change_6m_pct: number | null;
  change_1y_pct: number | null;
  ytd_pct: number | null;
  total_return_start_date: string | null;
  total_return_1y_pct: number | null;
  dividend_basis: string | null;
  dividend_price_observation: string | null;
  sma_50: number | null;
  sma_50_days: number | null;
  sma_200: number | null;
  sma_200_days: number | null;
  ema_15: number | null;
  rsi14: number | null;
  mfi14: number | null;
  realized_volatility: number | null;
  beta: number | null;
  high_52w: number | null;
  low_52w: number | null;
  range_52w_days: number | null;
  weekly_high: number | null;
  weekly_low: number | null;
  monthly_high: number | null;
  monthly_low: number | null;
  market_cap_b: number | null;
  quote_market_cap_b: number | null;
  market_cap_basis: string | null;
  market_cap_shares_as_of: string | null;
  market_cap_filed: string | null;
  market_cap_accession: string | null;
  market_cap_ordinary_per_us_share: number | null;
  financial_currency: string | null;
  valuation_eligible: boolean | null;
  fundamentals_basis: string | null;
  fundamentals_as_of: string | null;
  latest_fy_date: string | null;
  revenue_ttm: number | null;
  revenue_prev: number | null;
  rev_growth_yoy_pct: number | null;
  rev_growth_qoq_pct: number | null;
  rev_growth_qyoy_pct: number | null;
  gross_profit_ttm: number | null;
  operating_income_ttm: number | null;
  net_income_ttm: number | null;
  ebitda_ttm: number | null;
  eps_ttm: number | null;
  eps_ttm_basis: string | null;
  eps_fy: number | null;
  eps_growth_yoy_pct: number | null;
  eps_growth_3y_cagr_pct: number | null;
  eps_growth_5y_cagr_pct: number | null;
  gross_margin_pct: number | null;
  operating_margin_pct: number | null;
  net_margin_pct: number | null;
  roe_pct: number | null;
  roic_pct: number | null;
  debt_to_equity: number | null;
  current_ratio: number | null;
  interest_coverage: number | null;
  balance_sheet_as_of: string | null;
  balance_equation_consistent: boolean | null;
  cash: number | null;
  total_assets: number | null;
  long_term_debt: number | null;
  total_debt: number | null;
  total_liabilities: number | null;
  total_equity: number | null;
  book_value_per_share: number | null;
  operating_cash_flow: number | null;
  capex: number | null;
  free_cash_flow: number | null;
  cash_flow_as_of: string | null;
  cash_flow_currency: string | null;
  cash_flow_basis: string | null;
  fcf_shares_used: number | null;
  fcf_share_basis: string | null;
  fcf_per_share: number | null;
  fcf_yield_pct: number | null;
  pe_ttm: number | null;
  pe_forward: number | null;
  pb_ratio: number | null;
  ffo_ttm: number | null;
  price_to_ffo: number | null;
  enterprise_value_b: number | null;
  ev_to_ebitda: number | null;
  ev_to_fcf: number | null;
  net_debt_to_ebitda: number | null;
  fcf_margin_pct: number | null;
  share_count_change_1y_pct: number | null;
  eps_current_fy: number | null;
  current_fy_end: string | null;
  eps_next_fy: number | null;
  next_fy_end: string | null;
  current_fy_estimate_as_of: string | null;
  next_fy_estimate_as_of: string | null;
  forward_eps: number | null;
  analyst_count: number | null;
  analyst_rank: string | null;
  value_grade: string | null;
  growth_grade: string | null;
  momentum_grade: string | null;
  vgm_grade: string | null;
  annual_dividend: number | null;
  dividend_yield_pct: number | null;
  dividend_years_10y: number | null;
  dividend_increase_streak_years: number | null;
  last_ex_dividend_date: string | null;
  insider_buys: number | null;
  insider_sells: number | null;
  insider_latest_date: string | null;
  insider_data_through_date: string | null;
  insider_window_end: string | null;
  insider_coverage: string | null;
  employees: number | null;
  etf_asset_class: string | null;
  backing_type: string | null;
  fund_category: string | null;
  category_basis: string | null;
  daily_target_multiple: number | null;
  multiple_basis: string | null;
  direction: string | null;
  corroboration_status: string | null;
  weighted_maturity_years: number | null;
  credit_quality: string | null;
  benchmark_index: string | null;
  benchmark_instrument_id: string | null;
  underlying_instrument_id: string | null;
  expense_ratio_pct: number | null;
}

export interface Fundamentals {
  instrument_id: string;
  basis: "ttm" | "fiscal_year" | null;
  period_end: string | null;
  currency: string | null;
  revenue: number | null;
  gross_profit: number | null;
  operating_income: number | null;
  net_income: number | null;
  eps: number | null;
  eps_method: "reported_or_net_income_per_average_share";
  revenue_growth_yoy_pct: number | null;
  revenue_growth_qoq_pct: number | null;
  revenue_growth_quarter_yoy_pct: number | null;
  eps_growth_yoy_pct: number | null;
  eps_growth_5y_cagr_pct: number | null;
}

export interface BalanceSheetValues extends Record<string, number | null> {
  cash_and_equivalents: number | null;
  total_current_assets: number | null;
  total_assets: number | null;
  total_current_liabilities: number | null;
  total_liabilities: number | null;
  total_equity: number | null;
  minority_interest: number | null;
  equity_including_noncontrolling_interest: number | null;
  notes_payable: number | null;
  current_portion_long_term_debt: number | null;
  current_portion_capital_leases: number | null;
  long_term_debt: number | null;
  non_current_capital_leases: number | null;
  convertible_debt: number | null;
  mortgages: number | null;
  shares_outstanding: number | null;
  book_value_per_share: number | null;
}

export interface CashFlowValues extends Record<string, number | null> {
  operating_cash_flow: number | null;
  capex: number | null;
  free_cash_flow: number | null;
  dividends_paid: number | null;
  investing_cash_flow: number | null;
  financing_cash_flow: number | null;
  net_change_in_cash_and_equivalents: number | null;
  cash_at_beginning_of_period: number | null;
  cash_at_end_of_period: number | null;
}

export interface IncomeStatementValues extends Record<string, number | null> {
  revenue: number | null;
  cost_of_revenue: number | null;
  gross_profit: number | null;
  operating_income: number | null;
  interest_expense: number | null;
  pretax_income: number | null;
  income_taxes: number | null;
  net_income: number | null;
  ebitda: number | null;
  average_shares: number | null;
  weighted_average_basic_shares: number | null;
  weighted_average_diluted_shares: number | null;
  reported_diluted_eps: number | null;
  net_income_per_average_share: number | null;
}

export interface Statement {
  instrument_id: string;
  period_end: string;
  period_start: string | null;
  available_at: string | null;
  period: "annual" | "quarterly";
  period_basis: "annual" | "discrete_quarter" | "instant" | "mixed_fiscal_ytd_and_discrete";
  currency: string | null;
  values: IncomeStatementValues | BalanceSheetValues | CashFlowValues;
  eps_method: string | null;
  accession: string | null;
  form: string | null;
  concepts: Record<string, string>;
  quality_issues: Array<string>;
}

export interface Estimate {
  instrument_id: string;
  as_of: string;
  period_end: string;
  period: string;
  consensus: number | null;
  recent: number | null;
  analyst_count: number | null;
  high: number | null;
  low: number | null;
  year_ago: number | null;
  scale_verified: boolean | null;
}

export interface AnalystConsensusRow {
  instrument_id: string;
  symbol: string;
  name: string | null;
  quote_currency: string | null;
  financial_currency: string | null;
  current_price: number | null;
  target_mean_price: number | null;
  target_median_price: number | null;
  target_high_price: number | null;
  target_low_price: number | null;
  upside_pct: number | null;
  analyst_count: number | null;
  recommendation_key: string | null;
  strong_buy: number | null;
  buy: number | null;
  hold: number | null;
  sell: number | null;
  strong_sell: number | null;
  forward_pe: number | null;
  peg_ratio: number | null;
  beta: number | null;
  shares_short: number | null;
  short_pct_of_float: number | null;
  held_pct_insiders: number | null;
  held_pct_institutions: number | null;
  next_earnings_date: string | null;
  website: string | null;
  employees: number | null;
  business_summary: string | null;
  observed_on: string | null;
}

export interface Earnings {
  instrument_id: string;
  period_end: string;
  actual_eps: number | null;
  estimated_eps: number | null;
  surprise_pct: number | null;
  announcement_date: string | null;
  acceptance_datetime: string | null;
  market_session: "pre_market" | "regular" | "after_hours" | "non_trading_day" | null;
  effective_trade_date: string | null;
  accession_number: string | null;
  filing_url: string | null;
  timing_basis: "sec_8k_item_2_02" | "earnings_calendar" | null;
}

export interface CorporateAction extends Record<string, unknown> {
  instrument_id: string;
  symbol: string | null;
  name: string | null;
  market_cap_b: number | null;
  action_kind: "dividend" | "split" | "shareholder_return" | "india_exchange_action";
  ex_date: string | null;
  year: number | null;
  amount: number | null;
  buybacks: number | null;
  to_factor: number | null;
  for_factor: number | null;
  split_ratio: number | null;
  exchange: string | null;
  isin: string | null;
  record_date: string | null;
  action_type: string | null;
  ratio_num: number | null;
  ratio_den: number | null;
  cash_amount: number | null;
  face_value_from: number | null;
  face_value_to: number | null;
  raw_subject: string | null;
}

export interface EtfConstituent {
  fund_instrument_id: string;
  fund_symbol: string;
  fund_name: string;
  as_of: string;
  filing_date: string | null;
  constituent_instrument_id: string | null;
  ticker: string;
  issuer: string | null;
  country: string;
  exchange: string;
  sector: string | null;
  weight_pct: number | null;
  shares: number | null;
  market_value: number | null;
  isin: string | null;
  market_currency: string | null;
  holdings_basis: "regulatory_nport" | "regulatory_sec_10q_10k" | "publisher_feed" | "top_holdings_supplement" | null;
}

export interface SecFact {
  fact_id: string;
  cik: string;
  entity_name: string | null;
  taxonomy: string;
  concept: string;
  unit: string;
  period_start: string | null;
  period_end: string;
  value: number | null;
  value_text: string | null;
  accession: string | null;
  filed: string | null;
  form: string | null;
  filing_fiscal_year: number | null;
  filing_fiscal_period: string | null;
  frame: string | null;
}

export interface MacroSeriesInfo {
  series_id: string;
  title: string | null;
  category: string | null;
  first_date: string;
  last_date: string;
  observations: number;
  latest_value: number | null;
}

export interface MacroObservation {
  series_id: string;
  date: string;
  value: number | null;
  title: string | null;
}

export interface TreasuryYieldCurvePoint {
  date: string;
  fed_funds_pct: number | null;
  yield_1y_pct: number | null;
  yield_2y_pct: number | null;
  yield_3y_pct: number | null;
  yield_5y_pct: number | null;
  yield_7y_pct: number | null;
  yield_10y_pct: number | null;
  yield_20y_pct: number | null;
  yield_30y_pct: number | null;
  spread_10y_2y_pct: number | null;
  spread_10y_3m_pct: number | null;
  real_yield_10y_pct: number | null;
  breakeven_10y_pct: number | null;
}

export interface FxRate {
  date: string;
  base_currency: string;
  quote_currency: string;
  usd_per_unit: number;
}

export interface SectorTaxonomy {
  id: string;
  labels: Array<string>;
  available_in_snapshot: boolean;
}

export interface Capabilities {
  schema_version: "1.0";
  snapshot_id: string;
  namespaces: Record<string, string>;
  sector_taxonomy: SectorTaxonomy;
  resources: Array<string>;
  statement_fields: Record<string, Array<string>>;
  statement_units: Record<string, string>;
  unsupported: Array<string>;
  limits: Record<string, number>;
  coverage: Record<string, Record<string, unknown>>;
}

export interface NextSessionSchedule {
  date: string | null;
  open_utc: string | null;
}

export interface SessionSchedule {
  date: string;
  half_day: boolean;
  open_utc: string;
  close_utc: string;
}

export interface MarketStatus {
  schema_version: "1.0";
  snapshot_id: string | null;
  market: string;
  timezone: string;
  is_open: boolean;
  session: SessionSchedule;
  local_time: string;
  next_session: NextSessionSchedule;
}

export interface InsiderActivity {
  instrument_id: string;
  window_start: string;
  window_end: string;
  data_through_date: string | null;
  instrument_latest_date: string | null;
  observed_buys: number | null;
  observed_sells: number | null;
  coverage: "partial" | "unavailable";
  latest_available_filing_date: string | null;
  stale: boolean;
}

export interface SecInsiderTransaction {
  transaction_id: string;
  accession: string;
  transaction_kind: "non_derivative" | "derivative";
  instrument_id: string | null;
  issuer_cik: string;
  ticker: string | null;
  filing_date: string;
  transaction_date: string | null;
  form: string;
  is_amendment: boolean;
  is_10b5_1: boolean | null;
  transaction_code: string | null;
  acquired_disposed: string | null;
  is_buy: boolean | null;
  security_title: string | null;
  shares: number | null;
  price_per_share: number | null;
  transaction_value: number | null;
  shares_after: number | null;
  ownership_type: string | null;
  owner_count: number;
  owners: Array<Record<string, string | null>>;
  footnotes: Array<string>;
  disclosure_quarter: string;
}

export interface SharesOutstandingRecord {
  instrument_id: string;
  cik: string | null;
  as_of_date: string | null;
  knowledge_date: string | null;
  shares_outstanding: number | null;
  form: string | null;
  accession: string | null;
}

export interface InstitutionalHolding extends Record<string, unknown> {
  instrument_id: string;
  holder: string | null;
  manager_cik: string | null;
  year: number | null;
  report_date: string | null;
  filing_date: string | null;
  shares: number | null;
  market_value_usd: number | null;
  portfolio_weight_pct: number | null;
  prior_shares: number | null;
  shares_change_qoq: number | null;
  shares_change_qoq_pct: number | null;
  position_change: string | null;
  pct: number | null;
  accession_number: string | null;
  cusip: string | null;
  put_call: string | null;
}

export interface RevenueSegment extends Record<string, unknown> {
  instrument_id: string;
  year: number | null;
  quarter: number | string | null;
  revenue: number | null;
  period: string | null;
  period_end: string | null;
  flow: string | null;
  axis: string | null;
  segment: string | null;
  operating_income: number | null;
  assets: number | null;
  capex: number | null;
}

export interface DebtMaturity extends Record<string, unknown> {
  instrument_id: string;
  year: number | null;
  y1: number | null;
  y2: number | null;
  y3: number | null;
  y4: number | null;
  y5: number | null;
  after5: number | null;
  longTermDebt: number | null;
}

export interface HistoricalValuation {
  instrument_id: string;
  quote_currency: "USD";
  date: string;
  close: number;
  cik: string | null;
  eps_ttm: number | null;
  eps_period_end: string | null;
  eps_filed_at: string | null;
  eps_basis: "reported_annual" | "four_reported_quarters" | null;
  eps_accessions: Array<string>;
  pe_ttm: number | null;
  status: "available" | "unverified_share_basis" | "no_comparable_eps" | "nonpositive_eps";
}

export interface EtfProfile {
  instrument_id: string;
  symbol: string;
  series_id: string;
  class_id: string | null;
  cik: string | null;
  isin: string | null;
  official_fund_name: string;
  sponsor: string | null;
  exchange: string | null;
  asset_class: string | null;
  backing_type: string | null;
  fund_category: string;
  category_basis: "filed" | "derived-holdings" | "sec_10k_xbrl" | "sec_prospectus" | "provider_profile" | "unclassified";
  is_index_fund: boolean | null;
  is_leveraged_or_inverse_index: boolean | null;
  is_rule_18f4_derivatives: boolean | null;
  direction: "long" | "inverse" | null;
  daily_target_multiple: number | null;
  multiple_basis: "derived" | "filed_unleveraged_index" | null;
  corroboration_status: "corroborated" | "disagreement" | "not_leveraged" | "insufficient_data";
  net_assets: number | null;
  financial_currency: string | null;
  net_assets_usd: number | null;
  net_assets_scope: "fund" | "series_all_classes" | null;
  share_class_assets_usd: number | null;
  physical_equity_usd: number | null;
  swap_notional_usd: number | null;
  swap_unrealized_usd: number | null;
  swap_exposure_usd: number | null;
  futures_notional_usd: number | null;
  computed_exposure_ratio: number | null;
  weighted_maturity_years: number | null;
  weighted_coupon_pct: number | null;
  us_treasury_pct: number | null;
  investment_grade_pct: number | null;
  high_yield_pct: number | null;
  credit_quality: string | null;
  benchmark_index: string | null;
  benchmark_index_identifier: string | null;
  benchmark_instrument_id: string | null;
  underlying_instrument_id: string | null;
  underlying_symbol: string | null;
  underlying_isin: string | null;
  underlying_name: string | null;
  management_fee_pct: number | null;
  expense_ratio_pct: number | null;
  expense_ratio_basis: string | null;
  ncen_accession: string | null;
  ncen_report_date: string | null;
  ncen_filed_at: string | null;
  nport_accession: string | null;
  nport_report_date: string | null;
  nport_filed_at: string | null;
  observed_on: string | null;
  quality_issues: Array<string>;
}

export interface PeerComparison {
  sector: string | null;
  sector_as_of: string | null;
  sector_funds: Array<string>;
  directory_sector: string | null;
  sector_coverage: "direct" | "linked_isin" | "directory_only" | "industry_only" | "not_applicable" | "unclassified";
  sector_asset_type: string | null;
  sector_isin: string | null;
  sector_link_venue: string | null;
  sector_link_ticker: string | null;
  directory_link_venue: string | null;
  directory_link_ticker: string | null;
  industry_label: string | null;
  sic_code: string | null;
  sic_description: string | null;
  group_basis: "sector" | "sic_industry" | "sec_division" | "industry";
  instrument_id: string;
  symbol: string;
  peer_group: string;
  name: string | null;
  industry: string | null;
  sec_sector: string | null;
  price: number | null;
  change_1y_pct: number | null;
  market_cap_b: number | null;
  rev_growth_yoy_pct: number | null;
  net_margin_pct: number | null;
  roe_pct: number | null;
  roic_pct: number | null;
  debt_to_equity: number | null;
  pe_ttm: number | null;
  pe_forward: number | null;
  fcf_yield_pct: number | null;
  dividend_yield_pct: number | null;
  analyst_rank: string | null;
  vgm_grade: string | null;
}

export interface DailyReturn {
  instrument_id: string;
  date: string;
  previous_date: string | null;
  session_count: number | null;
  return_basis: "price" | "total";
  return_pct: number | null;
  status: "available" | "no_previous_close" | "session_gap" | "split_boundary" | "adjusted_close_unavailable";
  adjusted_as_of: string | null;
}

export interface ReturnWindow {
  start: string;
  end: string;
}

export interface TotalReturnPoint {
  date: string;
  close: number;
  total_return_index: number;
}

export interface VerifiedDividendEvent {
  ex_date: string;
  amount: number;
  prior_close: number;
  reinvestment_close: number;
}

export interface TotalReturnSeries {
  instrument_id: string;
  symbol: string;
  window: ReturnWindow;
  share_basis_boundary: string | null;
  dividend_events: Array<VerifiedDividendEvent>;
  dividend_basis: "verified_cash_events" | "no_recorded_dividends";
  dividend_convention: string;
  price_return_pct: number;
  total_return_pct: number;
  series: Array<TotalReturnPoint>;
}

export interface Drawdown {
  instrument_id: string;
  date: string;
  return_basis: "price" | "total";
  drawdown_pct: number | null;
  peak_date: string | null;
  segment_start_date: string | null;
  status: "available" | "new_segment" | "adjusted_close_unavailable";
  adjusted_as_of: string | null;
}

export interface AnalystRating {
  instrument_id: string;
  date: string;
  rank: string | null;
  value_grade: string | null;
  growth_grade: string | null;
  momentum_grade: string | null;
  vgm_grade: string | null;
}

export interface HistoricalFinancialMetricsRow {
  instrument_id: string;
  symbol: string;
  report_period: string;
  period: string;
  currency: string | null;
  filing_date: string | null;
  accession_number: string | null;
  form_type: string | null;
  price: number | null;
  market_cap: number | null;
  enterprise_value: number | null;
  pe_ratio: number | null;
  pb_ratio: number | null;
  ps_ratio: number | null;
  ev_to_ebitda: number | null;
  ev_to_revenue: number | null;
  peg_ratio: number | null;
  fcf_yield_pct: number | null;
  payout_ratio_pct: number | null;
  gross_margin_pct: number | null;
  operating_margin_pct: number | null;
  net_margin_pct: number | null;
  roe_pct: number | null;
  roa_pct: number | null;
  roic_pct: number | null;
  asset_turnover: number | null;
  inventory_turnover: number | null;
  receivables_turnover: number | null;
  days_sales_outstanding: number | null;
  operating_cycle_days: number | null;
  working_capital_turnover: number | null;
  current_ratio: number | null;
  quick_ratio: number | null;
  cash_ratio: number | null;
  operating_cash_flow_ratio: number | null;
  debt_to_equity: number | null;
  debt_to_assets: number | null;
  interest_coverage: number | null;
  rev_growth_yoy_pct: number | null;
  operating_income_growth_yoy_pct: number | null;
  ebitda_growth_yoy_pct: number | null;
  net_income_growth_yoy_pct: number | null;
  eps_growth_yoy_pct: number | null;
  fcf_growth_yoy_pct: number | null;
  book_value_growth_yoy_pct: number | null;
  diluted_eps: number | null;
  book_value_per_share: number | null;
  fcf_per_share: number | null;
}

export interface NewsItem {
  title: string;
  publisher: string | null;
  published_at: string | null;
  url: string;
  related_instrument_ids: Array<string>;
}

export interface AgentContextPack {
  instrument_id: string;
  instrument: Record<string, unknown>;
  snapshot: Record<string, unknown> | null;
  annual_highlights: Array<Record<string, unknown>>;
  top_13f_holders: Array<Record<string, unknown>>;
  peers: Array<Record<string, unknown>>;
  recent_news: Array<NewsItem>;
}

export interface OptionContract {
  contract_symbol: string;
  strike: number;
  last_price: number | null;
  bid: number | null;
  ask: number | null;
  volume: number | null;
  open_interest: number | null;
  implied_volatility_pct: number | null;
  in_the_money: boolean | null;
}

export interface OptionsChainSnapshot {
  instrument_id: string;
  underlying_price: number | null;
  expiration_dates: Array<string>;
  selected_expiration: string | null;
  atm_strike: number | null;
  atm_implied_volatility_pct: number | null;
  implied_move_pct: number | null;
  put_call_volume_ratio: number | null;
  put_call_open_interest_ratio: number | null;
  calls: Array<OptionContract>;
  puts: Array<OptionContract>;
}

export interface ShortVolumePoint {
  instrument_id: string;
  date: string;
  short_volume: number | null;
  short_exempt_volume: number | null;
  total_volume: number | null;
  short_volume_ratio_pct: number | null;
  markets: string | null;
}

export interface ShortInterestPoint {
  instrument_id: string;
  symbol: string;
  settlement_date: string;
  issuer_name: string | null;
  market_class: string | null;
  short_interest_shares: number | null;
  previous_short_interest_shares: number | null;
  change_shares: number | null;
  change_pct: number | null;
  avg_daily_volume: number | null;
  days_to_cover: number | null;
  filed_shares_outstanding: number | null;
  shares_as_of_date: string | null;
  short_pct_of_shares_outstanding: number | null;
  stock_split_flag: string | null;
  revision_flag: string | null;
}

export interface DelistedSecurity {
  instrument_id: string | null;
  symbol: string | null;
  cik: string | null;
  company_name: string;
  exchange: string | null;
  sic: string | null;
  sic_description: string | null;
  delisted_date: string | null;
  latest_price_date: string | null;
  has_financials: boolean | null;
  reason: "merger_or_acquisition" | "bankruptcy_or_liquidation" | "exchange_compliance_delisting" | "exchange_delisting" | "deregistered" | "inactive_catalog";
  reason_basis: "sec_filing_items" | "sec_terminal_form" | "catalog_price_cessation";
  terminal_form: string | null;
  terminal_filing_date: string | null;
  terminal_accession: string | null;
  terminal_filing_url: string | null;
  deregistration_form: string | null;
  deregistration_date: string | null;
  deregistration_accession: string | null;
  deregistration_filing_url: string | null;
  corroborating_8k_items: Array<string>;
  last_periodic_form: string | null;
  last_periodic_filing_date: string | null;
  former_names: Array<string>;
}

export interface SecFilingRecord {
  accession_number: string;
  cik: string;
  instrument_id: string | null;
  symbol: string | null;
  company_name: string | null;
  filer_name: string | null;
  form_type: string;
  filing_date: string | null;
  report_date: string | null;
  items: Array<string>;
  primary_document: string | null;
  filing_url: string;
}

export interface ScreenerSearchHit {
  instrument_id: string;
  symbol: string;
  name: string | null;
  sector: string | null;
  industry: string | null;
  report_period: string | null;
  filing_date: string | null;
  currency: string | null;
  values: Record<string, number | string | null>;
}

export interface ProjectedLineItems {
  instrument_id: string;
  report_period: string;
  period: "annual" | "quarterly" | "ttm";
  currency: string | null;
  values: Record<string, number | null>;
}

export interface ScreenerFilterRule {
  field: string;
  operator: "gt" | "lt" | "gte" | "lte" | "eq" | "in";
  value: unknown;
}

export interface ScreenerOrderBy {
  field?: string;
  direction?: "asc" | "desc" | "ASC" | "DESC";
}

export interface ScreenerSearchRequest {
  filters: Array<ScreenerFilterRule>;
  namespace?: "us" | "global";
  as_of?: string | null;
  currency?: string;
  percent_format?: "percent" | "decimal";
  order_by?: ScreenerOrderBy | null;
  limit?: number;
}

export interface LineItemsSearchRequest {
  tickers: Array<string>;
  line_items: Array<string>;
  period?: "annual" | "quarterly" | "ttm";
  start?: string | null;
  end?: string | null;
  limit_per_instrument?: number;
}
