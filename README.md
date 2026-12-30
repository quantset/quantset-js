# QuantSet for JavaScript and AI agents

[![QuantSet MCP connector](https://glama.ai/mcp/connectors/dev.quantset/quantset/badges/score.svg)](https://glama.ai/mcp/connectors/dev.quantset/quantset)
[![quantset/quantset-js MCP server](https://glama.ai/mcp/servers/quantset/quantset-js/badges/score.svg)](https://glama.ai/mcp/servers/quantset/quantset-js)
[![Install MCP in VS Code](https://img.shields.io/badge/VS%20Code-Install%20MCP-0098FF?logo=visualstudiocode&logoColor=white)](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522quantset%2522%252C%2522type%2522%253A%2522http%2522%252C%2522url%2522%253A%2522https%253A%252F%252Fapi.quantset.dev%252Fmcp%2522%257D)

Listed in **Anthropic's Claude & Claude Code Connectors Directory (`https://api.quantset.dev/mcp`)** & TypeScript SDK for global equities across 67 countries (including [survivorship-bias-free delisted US stocks](https://quantset.dev/datasets/delisted-us-stocks) and [European UCITS ETF ISINs](https://quantset.dev/datasets/global-equities-isin)), [point-in-time SEC EDGAR XBRL financial statements (`as_of`)](https://quantset.dev/datasets/point-in-time-sec-xbrl), [Form 13F & Form 4 ownership](https://quantset.dev/datasets/sec-13f-form-4), [4,899 Form N-PORT & physical gold/crypto trust ETF holdings (`SGOV`, `GLD`, `IBIT`)](https://quantset.dev/datasets/etf-holdings-nport), Form 8-K Item 2.02 earnings timestamps, consensus estimates, 42 FX currencies, and a 40-factor screener.

**Free to start: 100 credits on signup (no card), or pay per request via `x402` Base USDC.** Sample tickers work with no key. [Empirical Data Benchmark (`127.8M` SEC facts)](https://quantset.dev/docs/data-benchmark) · [MCP Reference (25 tools)](https://quantset.dev/docs/mcp) · [Agent & Hermes Setup](https://quantset.dev/docs/agents)

| Package | Install | Best for |
| --- | --- | --- |
| **[`@quantset/mcp`](mcp/README.md)** | `npx -y @quantset/mcp` | Giving Claude Desktop, Claude Code, Hermes Agent, Cursor & Codex live market data |
| **[`quantset`](client/README.md)** | `npm install quantset` | Next.js dashboards, fintech backends, screeners & Node/Bun/Edge scripts |

## Use one listing across a research session

```ts
import { Quantset } from "quantset";

const qs = new Quantset({creditBudget: 20});
const apple = await qs.stock("AAPL");
console.log((await apple.quote()).one());
console.table((await apple.prices({period: "1mo"})).data);
```

The [client guide](client/README.md) covers listing selection, shared budgets, date windows and agent tools.
