# Glama-compatible local stdio MCP build (no external URLs in CMD).
# Hosted production endpoint remains: https://x402hub-402.netlify.app/api/mcp
FROM node:22-alpine
WORKDIR /app
COPY stdio-mcp.mjs ./stdio-mcp.mjs
ENV DISCOVERY_ONLY=true
CMD ["node", "stdio-mcp.mjs"]
