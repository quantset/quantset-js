# Runs the QuantSet MCP server over stdio.
# Usage: docker run -i --rm -e QUANTSET_API_KEY=mw_demo quantset-mcp
# Hosted Streamable HTTP endpoint (OAuth 2.1 or API key): https://api.quantset.dev/mcp
FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json LICENSE glama.json server-card.json docker-entrypoint.mjs ./
COPY client/package.json ./client/package.json
COPY mcp ./mcp

RUN npm ci --omit=dev --workspace=@quantset/mcp --no-fund --no-audit

ENTRYPOINT ["node", "/app/docker-entrypoint.mjs"]
