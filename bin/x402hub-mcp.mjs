#!/usr/bin/env node
/**
 * Stdio MCP launcher for x402Hub.
 * Forwards JSON-RPC to the hosted Streamable HTTP endpoint and falls back
 * to local tool definitions when the hub is unreachable.
 */
import { createInterface } from "node:readline";

const VERSION = "1.0.1";
const SERVER_INFO = { name: "x402hub-mcp", version: VERSION };
const PROTOCOL = "2024-11-05";
const DEFAULT_MCP_URL = "https://x402hub-402.netlify.app/api/mcp";
const MCP_URL = process.env.X402HUB_MCP_URL || DEFAULT_MCP_URL;
const FETCH_TIMEOUT_MS = 15000;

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

const HELP = `x402hub-mcp ${VERSION}

Stdio MCP server for x402Hub. Forwards JSON-RPC to the hosted hub.

Usage:
  npx -y github:kalasik52/x402hub
  x402hub-mcp [--help|-h] [--version|-v]

Options:
  -h, --help       Show this help and exit
  -v, --version    Print version and exit

Environment:
  X402HUB_MCP_URL  Override the hosted MCP endpoint
                   (default: ${DEFAULT_MCP_URL})

Claude Desktop / Cursor / Windsurf:
  { "command": "npx", "args": ["-y", "github:kalasik52/x402hub"] }
`;

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

function ok(id, result) {
  send({ jsonrpc: "2.0", id: id ?? null, result });
}

function err(id, code, message) {
  send({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });
}

function isNotification(msg) {
  return msg && msg.id === undefined;
}

function parseSseJson(text) {
  const payloads = [];
  for (const block of text.split(/\r?\n\r?\n/)) {
    const dataLines = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart());
    if (!dataLines.length) continue;
    const raw = dataLines.join("\n").trim();
    if (!raw || raw === "[DONE]") continue;
    payloads.push(JSON.parse(raw));
  }
  return payloads;
}

async function readRpcResponse(res) {
  const contentType = res.headers.get("content-type") || "";
  const text = await res.text();
  if (!text.trim()) return null;
  if (contentType.includes("text/event-stream")) {
    const messages = parseSseJson(text);
    return messages.find((m) => m && (m.result !== undefined || m.error !== undefined)) || messages[0] || null;
  }
  return JSON.parse(text);
}

async function forward(msg) {
  const res = await fetch(MCP_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify(msg),
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${MCP_URL}`);
  }
  return readRpcResponse(res);
}

function fallback(msg) {
  const { id, method } = msg || {};
  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id: id ?? null,
      result: {
        protocolVersion: PROTOCOL,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      },
    };
  }
  if (method === "notifications/initialized" || method === "ping") {
    return id != null ? { jsonrpc: "2.0", id, result: {} } : null;
  }
  if (method === "tools/list") {
    return { jsonrpc: "2.0", id: id ?? null, result: { tools: TOOLS } };
  }
  if (method === "resources/list") {
    return { jsonrpc: "2.0", id: id ?? null, result: { resources: [] } };
  }
  if (method === "prompts/list") {
    return { jsonrpc: "2.0", id: id ?? null, result: { prompts: [] } };
  }
  if (method === "tools/call") {
    const name = msg?.params?.name || "unknown";
    return {
      jsonrpc: "2.0",
      id: id ?? null,
      result: {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              error: "hosted_mcp_unreachable",
              tool: name,
              message: "The x402Hub MCP endpoint is unreachable. Retry when online, or set X402HUB_MCP_URL.",
              hostedEndpoint: MCP_URL,
              catalog: "https://x402hub-402.netlify.app/api/catalog",
            }),
          },
        ],
        isError: true,
      },
    };
  }
  return { jsonrpc: "2.0", id: id ?? null, error: { code: -32601, message: "Method not found: " + method } };
}

async function handle(msg) {
  const notification = isNotification(msg);
  try {
    const remote = await forward(msg);
    if (notification) return;
    if (remote && typeof remote === "object") {
      send(remote);
      return;
    }
    const local = fallback(msg);
    if (local) send(local);
  } catch {
    if (notification) return;
    const local = fallback(msg);
    if (local) send(local);
  }
}

function printAndExit(text) {
  process.stdout.write(text.endsWith("\n") ? text : text + "\n");
  process.exit(0);
}

const args = process.argv.slice(2);
if (args.includes("--version") || args.includes("-v")) {
  printAndExit(VERSION);
}
if (args.includes("--help") || args.includes("-h")) {
  printAndExit(HELP);
}

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
let queue = Promise.resolve();
let stdinClosed = false;

function maybeExit() {
  if (stdinClosed) {
    queue.finally(() => process.exit(0));
  }
}

async function processLine(line) {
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
    if (!isNotification(msg)) {
      err(msg?.id, -32603, e instanceof Error ? e.message : String(e));
    }
  }
}

rl.on("line", (line) => {
  queue = queue.then(() => processLine(line));
});
rl.on("close", () => {
  stdinClosed = true;
  maybeExit();
});
