import { Quantset, type Price } from "quantset";

const qs = new Quantset();
const bars = await qs.prices("IBM");
const bar: Price = bars.data[0];
const numericFields: (number | null)[] = [
  bar.open,
  bar.high,
  bar.low,
  bar.split_adj_close,
  bar.change_pct,
  bar.market_cap,
];
const units: "shares" | "base_asset_units" | "index_points" = bar.volume_unit;
const liabilities: number | null = (await qs.balance_sheet(["AAPL"])).data[0].values.total_liabilities;
const currency: string = (await qs.fx({ base_currency: "EUR" })).data[0].base_currency;
const csv: string = await qs.get("quotes", { format: "csv", tickers: ["AAPL"] });
const capabilities = await qs.get<{ resources: string[] }>("capabilities");
void [numericFields, units, liabilities, currency, csv, capabilities.resources];

const budgeted = new Quantset({ creditBudget: 30, workflowId: "equity-review" });
const apple = await budgeted.stock("AAPL", { namespace: "us" });
const period = await apple.prices({ period: "5y", maxPages: 2, creditBudget: 10 });
const latest: Price = (await apple.quote()).one();
const statement = (await apple.income({ period: "quarterly", limitPerInstrument: 1 })).first();
const revenue: number | null | undefined = statement?.values.revenue;
const trades = await apple.insiders({ transactionCode: "S", minValue: 1000 });
const filing: string | undefined = trades.first()?.accession;
const fund = await qs.etf("IE00BK5BQT80", { exchange: "XETR", currency: "EUR" });
const holdings = await fund.holdings({ asOf: "2026-01-15" });
const cost: number | null = holdings.creditCost;
void [latest, revenue, filing, cost, period.warnings, budgeted.budgetRemaining];
