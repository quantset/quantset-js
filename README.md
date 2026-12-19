# QuantSet for JavaScript and AI agents

[![QuantSet MCP connector](https://glama.ai/mcp/connectors/dev.quantset/quantset/badges/score.svg)](https://glama.ai/mcp/connectors/dev.quantset/quantset)
[![quantset/quantset-js MCP server](https://glama.ai/mcp/servers/quantset/quantset-js/badges/score.svg)](https://glama.ai/mcp/servers/quantset/quantset-js)

Put the global stock market inside Claude, Cursor, Codex and your own code. 90,000+ symbols and 52,000+ stocks across 67 countries, 734 crypto pairs, 42 currencies, financials for 36,000+ companies, 127M+ SEC filing facts, 4,899 ETFs you can look through, analyst estimates and a 40-factor screener.

**Free to start: 250 credits on signup, no card.** Sample tickers work with no key.

| Package | Install | Best for |
| --- | --- | --- |
| **[`@quantset/mcp`](mcp/README.md)** | `npx -y @quantset/mcp` | Giving Claude Desktop, Claude Code, Cursor & Codex live market superpowers |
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
