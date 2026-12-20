#!/usr/bin/env node
/**
 * Local stdio MCP entrypoint for Glama / catalog introspection.
 * Exposes the same tool schemas as the hosted Streamable HTTP endpoint.
 * tools/call handlers return a discovery hint (catalogs only call tools/list).
 */
import { createInterface } from "node:readline";

const SERVER_INFO = { name: "x402hub-mcp", version: "1.0.0" };
const PROTOCOL = "2024-11-05";
const HOSTED = "https://x402hub-402.netlify.app/api/mcp";

const TOOLS = [
  {
    name: "list_x402_services",
    description:
      "List all 50 live x402/MCP pay-per-call Solana USDC microservices, optionally filtered by category. Use when an agent needs an overview or category browse of the hub catalog. Read-only; does not charge USDC. Do not use for executing a specific microservice — call that service's own endpoint instead.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: ["All", "Dev & API", "AI & Data", "Web/SEO/Marketing", "Crypto/Solana", "Content/Utils"],
          description: "Optional category filter. Omit or use All for the full catalog.",
        },
      },
    },
  },
  {
    name: "search_x402_services",
    description:
      "Search the 50-service x402/MCP portfolio by keyword (e.g. seo, solana, regex, pdf, sql, security). Use for semantic/keyword routing before picking a microservice. Read-only; does not charge USDC.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      required: ["query"],
      properties: {
        query: { type: "string", description: "Search keywords matching service name, slug, or description." },
      },
    },
  },
  {
    name: "get_service_details",
    description:
      "Get full endpoints, USDC pricing, MCP URL, and x402 manifest for one service slug (e.g. pageclean-402, sollens-402). Use after list/search when you need exact URLs and prices. Read-only; does not charge USDC.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      required: ["slug"],
      properties: {
        slug: { type: "string", description: "Service slug such as pageclean-402 or sollens-402." },
      },
    },
  },
  {
    name: "get_payment_config",
    description:
      "Get Solana Mainnet USDC payment details (wallet, mint, ATA, header name) and featured digital products. Use before attempting paid x402 calls. Read-only; does not move funds.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: { type: "object", properties: {} },
  },
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

function ok(id, result) {
  send({ jsonrpc: "2.0", id: id ?? null, result });
}

function err(id, code, message) {
  send({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });
}

async function handle(msg) {
  const { id, method, params } = msg || {};
  if (method === "initialize") {
    return ok(id, {
      protocolVersion: PROTOCOL,
      capabilities: { tools: {} },
      serverInfo: SERVER_INFO,
    });
  }
  if (method === "notifications/initialized" || method === "ping") {
    return id != null ? ok(id, {}) : undefined;
  }
  if (method === "tools/list") {
    return ok(id, { tools: TOOLS });
  }
  if (method === "resources/list") return ok(id, { resources: [] });
  if (method === "prompts/list") return ok(id, { prompts: [] });
  if (method === "tools/call") {
    const name = params?.name || "unknown";
    return ok(id, {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            discoveryOnly: true,
            tool: name,
            message: "This stdio build is for catalog introspection. Use the hosted Streamable HTTP MCP for live data.",
            hostedEndpoint: HOSTED,
            catalog: "https://x402hub-402.netlify.app/api/catalog",
          }),
        },
      ],
      isError: false,
    });
  }
  return err(id, -32601, "Method not found: " + method);
}

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let msg;
  try {
    msg = JSON.parse(trimmed);
  } catch {
    return err(null, -32700, "Parse error");
  }
  try {
    await handle(msg);
  } catch (e) {
    err(msg?.id, -32603, e instanceof Error ? e.message : String(e));
  }
});
