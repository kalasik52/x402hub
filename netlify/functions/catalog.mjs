import { HUB_URL, WALLET, USDC_MINT, USDC_ATA, SOLANA_CAIP2, CATEGORIES, SERVICES, FEATURED_PRODUCTS, CORS_HEADERS, jsonResponse } from "./_catalog.mjs";

export default async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
  const u = new URL(req.url);
  const cat = (u.searchParams.get("category") || "").trim().toLowerCase();
  const q = (u.searchParams.get("q") || "").trim().toLowerCase();

  let list = SERVICES;
  if (cat && cat !== "all") {
    list = list.filter((s) => s.category.toLowerCase() === cat);
  }
  if (q) {
    list = list.filter((s) =>
      s.name.toLowerCase().includes(q) ||
      s.slug.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q)
    );
  }

  return jsonResponse({
    hub: "x402Hub — Unified Solana x402 & MCP Microservices Directory",
    url: HUB_URL,
    totalServices: SERVICES.length,
    matchedServices: list.length,
    categories: CATEGORIES,
    payment: {
      network: SOLANA_CAIP2,
      networkName: "solana-mainnet",
      asset: USDC_MINT,
      symbol: "USDC",
      decimals: 6,
      payTo: WALLET,
      usdcAta: USDC_ATA,
      headerName: "X-Payment-Tx",
    },
    featuredProducts: FEATURED_PRODUCTS,
    services: list,
  });
};

export const config = { path: "/api/catalog" };
