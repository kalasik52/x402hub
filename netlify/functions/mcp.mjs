import { HUB_URL, WALLET, USDC_MINT, USDC_ATA, SOLANA_CAIP2, CATEGORIES, SERVICES, FEATURED_PRODUCTS, CORS_HEADERS, jsonResponse } from "./_catalog.mjs";

const TOOLS = [
  {
    name: "list_x402_services",
    description: "List all 50 live x402/MCP pay-per-call Solana USDC microservices, optionally filtered by category.",
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string", enum: ["All", ...CATEGORIES], description: "Optional category filter" },
      },
    },
  },
  {
    name: "search_x402_services",
    description: "Search the 50-service x402/MCP portfolio by keyword (e.g. 'seo', 'solana', 'regex', 'pdf', 'sql', 'security').",
    inputSchema: {
      type: "object",
      required: ["query"],
      properties: {
        query: { type: "string", description: "Search keywords" },
      },
    },
  },
  {
    name: "get_service_details",
    description: "Get full endpoints, USDC pricing, MCP URL, and x402 manifest for a specific service slug.",
    inputSchema: {
      type: "object",
      required: ["slug"],
      properties: {
        slug: { type: "string", description: "Service slug such as 'pageclean-402' or 'sollens-402'" },
      },
    },
  },
  {
    name: "get_payment_config",
    description: "Get Solana Mainnet USDC payment details, wallet address, ATA, and featured digital products.",
    inputSchema: { type: "object", properties: {} },
  },
];

function rpcOk(id, result) {
  return jsonResponse({ jsonrpc: "2.0", id: id ?? null, result });
}

function rpcErr(id, code, message) {
  return jsonResponse({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });
}

function acceptedNotification() {
  return new Response(null, { status: 202, headers: CORS_HEADERS });
}

function wantsStandaloneSse(req) {
  const accept = (req.headers.get("accept") || "").toLowerCase();
  return accept.includes("text/event-stream") && !accept.includes("application/json") && !accept.includes("*/*");
}

function isNotification(body) {
  return Boolean(body) && body.id === undefined && typeof body.method === "string";
}

export default async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
  if (req.method === "GET") {
    // Streamable HTTP clients open GET with Accept: text/event-stream.
    // This hub is request/response only, so reject immediately instead of
    // returning JSON that an SSE reader could wait on.
    if (wantsStandaloneSse(req)) {
      return new Response(JSON.stringify({ error: "SSE stream not supported; POST JSON-RPC to this endpoint" }), {
        status: 405,
        headers: {
          Allow: "GET, POST, OPTIONS",
          "Content-Type": "application/json; charset=utf-8",
          ...CORS_HEADERS,
        },
      });
    }
    return jsonResponse({
      name: "x402hub-mcp",
      version: "1.0.0",
      protocolVersion: "2024-11-05",
      endpoint: `${HUB_URL}/api/mcp`,
      totalServices: SERVICES.length,
      tools: TOOLS.map((t) => t.name),
    });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return rpcErr(null, -32700, "Parse error: invalid JSON");
  }

  if (Array.isArray(body)) {
    return rpcErr(null, -32600, "Batch requests are not supported");
  }

  const { id, method, params } = body || {};

  // Stateless hub: tools/list and tools/call work without initialize or a session id.
  if (isNotification(body) || method === "notifications/initialized") {
    return acceptedNotification();
  }

  if (method === "initialize") {
    return rpcOk(id, {
      protocolVersion: "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: "x402hub-mcp", version: "1.0.0" },
    });
  }

  if (method === "ping") {
    return rpcOk(id, {});
  }

  if (method === "tools/list") {
    return rpcOk(id, { tools: TOOLS });
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};

    if (name === "list_x402_services") {
      const cat = args.category && args.category !== "All" ? args.category.toLowerCase() : "";
      const list = cat ? SERVICES.filter((s) => s.category.toLowerCase() === cat) : SERVICES;
      return rpcOk(id, { content: [{ type: "text", text: JSON.stringify({ count: list.length, services: list }, null, 2) }] });
    }

    if (name === "search_x402_services") {
      const q = String(args.query || "").toLowerCase();
      const list = SERVICES.filter((s) =>
        s.name.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
      return rpcOk(id, { content: [{ type: "text", text: JSON.stringify({ query: args.query, count: list.length, services: list }, null, 2) }] });
    }

    if (name === "get_service_details") {
      const svc = SERVICES.find((s) => s.slug === args.slug || s.name.toLowerCase() === String(args.slug || "").toLowerCase());
      if (!svc) return rpcErr(id, -32602, `Unknown service slug: ${args.slug}`);
      return rpcOk(id, { content: [{ type: "text", text: JSON.stringify(svc, null, 2) }] });
    }

    if (name === "get_payment_config") {
      return rpcOk(id, {
        content: [{
          type: "text",
          text: JSON.stringify({
            network: SOLANA_CAIP2,
            networkName: "solana-mainnet",
            payTo: WALLET,
            asset: USDC_MINT,
            usdcAta: USDC_ATA,
            symbol: "USDC",
            decimals: 6,
            headerName: "X-Payment-Tx",
            featuredProducts: FEATURED_PRODUCTS,
          }, null, 2),
        }],
      });
    }

    return rpcErr(id, -32601, `Unknown tool: ${name}`);
  }

  return rpcErr(id, -32601, `Method not found: ${method}`);
};

export const config = { path: "/api/mcp" };
