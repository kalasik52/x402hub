export const HUB_URL = "https://x402hub-402.netlify.app";
export const WALLET = "4NhSce1Ypedid9tjpx94jGGZb75zWCLXexCjwh2APMwG";
export const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
export const USDC_ATA = "FCxHmA61niQH96VEFvi4ruKFJdaS71TraK1oAxyMLwpE";
export const SOLANA_CAIP2 = "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp";

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID",
};

export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
  });
}

export function buildX402Manifest() {
  return {
    x402Version: 2,
    name: "x402Hub",
    description: "Unified directory of 50 live pay-per-call x402 & MCP microservices on Solana Mainnet USDC, plus featured digital products.",
    url: HUB_URL,
    network: SOLANA_CAIP2,
    networkName: "solana-mainnet",
    payTo: WALLET,
    asset: USDC_MINT,
    usdcAta: USDC_ATA,
    symbol: "USDC",
    decimals: 6,
    mcp: {
      endpoint: `${HUB_URL}/api/mcp`,
      protocolVersion: "2024-11-05",
    },
    catalogEndpoint: `${HUB_URL}/api/catalog`,
    totalServices: SERVICES.length,
    services: SERVICES.map(({ x402dashRegistered, ...service }) => service),
    featuredProducts: FEATURED_PRODUCTS,
  };
}

export const CATEGORIES = ["Dev & API", "AI & Data", "Web/SEO/Marketing", "Crypto/Solana", "Content/Utils"];

export const FEATURED_PRODUCTS = [
  {
    "name": "PromptKits",
    "url": "https://promptkits-402.netlify.app",
    "tagline": "Autonomous Digital Products Storefront for Developers & AI Agents",
    "pricing": "From $5 USDC (Solana Mainnet direct settlement, instant unlock)",
    "highlights": [
      "4 ready-to-use developer & AI agent kits",
      "Zero-account Solana Pay USDC/SOL checkout",
      "Machine-readable /api/catalog & MCP discovery"
    ]
  },
  {
    "name": "Polka Studio",
    "url": "https://polka-tools.netlify.app",
    "tagline": "Offline Price-List & Catalog Converter (RU + EN) for Sellers & Small Business",
    "pricing": "1 290 ₽ / $20 / 19 € (one-time license, free interactive web demo)",
    "highlights": [
      "100% offline HTML tool (RU & EN), zero subscriptions",
      "Interactive live converter demo & PDF sample right on the site",
      "Instant checkout via lava.top"
    ]
  }
];

export const SERVICES = [
  {
    "slug": "solguard-402",
    "name": "SolGuard 402",
    "category": "Crypto/Solana",
    "url": "https://solguard-402.apps.grok.bot",
    "description": "Deterministic Solana pre-trade token safety and liquidity audits, paid in USDC over x402 V2.",
    "priceFromUsdc": 0.003,
    "mcpEndpoint": "https://solguard-402.apps.grok.bot/api/mcp",
    "x402Manifest": "https://solguard-402.apps.grok.bot/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://solguard-402.apps.grok.bot/api/v1/audit",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Full deterministic pre-trade safety audit for one Solana mint."
      },
      {
        "path": "https://solguard-402.apps.grok.bot/api/v1/batch-audit",
        "method": "GET",
        "priceUsdc": 0.02,
        "description": "Parallel audits for up to 10 mints with a ranked shortlist."
      },
      {
        "path": "https://solguard-402.apps.grok.bot/api/v1/pool-health",
        "method": "GET",
        "priceUsdc": 0.003,
        "description": "Multi-DEX pool health, volume, and buy/sell momentum."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "docforge-402",
    "name": "DocForge 402",
    "category": "Content/Utils",
    "url": "https://docforge-402.netlify.app",
    "description": "Self-contained QR SVG, 1200x630 OG card SVG, and PDF invoice generator for AI agents over x402 V2 Solana USDC.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://docforge-402.netlify.app/api/mcp",
    "x402Manifest": "https://docforge-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://docforge-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Generate a crisp SVG QR code from any string (up to 1024 chars)."
      },
      {
        "path": "https://docforge-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Render a 1200x630 XML-escaped SVG OpenGraph social preview card (dark or solana theme)."
      },
      {
        "path": "https://docforge-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Generate a clean WinAnsi-sanitized PDF invoice with itemized totals."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "feedpulse-402",
    "name": "FeedPulse 402",
    "category": "Web/SEO/Marketing",
    "url": "https://feedpulse-402.netlify.app",
    "description": "SSRF-hardened RSS, Atom, and XML Sitemap parser & multi-feed aggregator over x402 V2 Solana USDC.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://feedpulse-402.netlify.app/api/mcp",
    "x402Manifest": "https://feedpulse-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://feedpulse-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Parse any public RSS 2.0 or Atom feed into normalized JSON items."
      },
      {
        "path": "https://feedpulse-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Parse an XML sitemap or sitemap index into structured URL entries."
      },
      {
        "path": "https://feedpulse-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Fetch and merge up to 5 comma-separated RSS/Atom feeds sorted by date."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "datashift-402",
    "name": "DataShift 402",
    "category": "AI & Data",
    "url": "https://datashift-402.netlify.app",
    "description": "Self-contained CSV/JSON/YAML/XML converter, JSON Schema validator, and structural JSON diff over x402 V2 Solana USDC.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://datashift-402.netlify.app/api/mcp",
    "x402Manifest": "https://datashift-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://datashift-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Convert structured data between CSV, JSON, YAML, and XML."
      },
      {
        "path": "https://datashift-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Validate a JSON document against a JSON Schema (type, required, properties, enum, bounds)."
      },
      {
        "path": "https://datashift-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Compute a deterministic structural diff between two JSON documents."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "cryptoquote-402",
    "name": "CryptoQuote 402",
    "category": "Crypto/Solana",
    "url": "https://cryptoquote-402.netlify.app",
    "description": "Multi-chain token prices, protocol TVL, and DEX pair liquidity via DefiLlama & DexScreener over x402 V2 Solana USDC.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://cryptoquote-402.netlify.app/api/mcp",
    "x402Manifest": "https://cryptoquote-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://cryptoquote-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Fetch live USD prices for one or more coins (coingecko IDs or chain:address)."
      },
      {
        "path": "https://cryptoquote-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Fetch live DeFi protocol TVL, chain breakdown, and category from DefiLlama."
      },
      {
        "path": "https://cryptoquote-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Search live multi-chain DEX pairs by symbol, name, or contract address via DexScreener."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "linkscout-402",
    "name": "LinkScout 402",
    "category": "Web/SEO/Marketing",
    "url": "https://linkscout-402.netlify.app",
    "description": "SSRF-hardened URL redirect tracer, OpenGraph/JSON-LD metadata extractor, and batch link checker over x402 V2 Solana USDC.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://linkscout-402.netlify.app/api/mcp",
    "x402Manifest": "https://linkscout-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://linkscout-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Follow up to 10 HTTP redirects with SSRF protection and timing per hop."
      },
      {
        "path": "https://linkscout-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Extract title, meta description, canonical URL, OpenGraph, Twitter Card, and JSON-LD blocks."
      },
      {
        "path": "https://linkscout-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Check up to 10 comma-separated public URLs in parallel for broken links and latency."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "textlens-402",
    "name": "TextLens 402",
    "category": "AI & Data",
    "url": "https://textlens-402.netlify.app",
    "description": "Self-contained PII/secret redactor, deterministic RAG chunker with SHA-256 hashes, and text analyzer over x402 V2 Solana USDC.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://textlens-402.netlify.app/api/mcp",
    "x402Manifest": "https://textlens-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://textlens-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Redact emails, phone numbers, Luhn-verified credit cards, JWTs, API keys, and IPv4 addresses."
      },
      {
        "path": "https://textlens-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Split text into deterministic overlapping RAG chunks with SHA-256 hashes and token estimates."
      },
      {
        "path": "https://textlens-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Analyze script/language, readability score, top keywords, and token/word/sentence counts."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "repopulse-402",
    "name": "RepoPulse 402",
    "category": "Dev & API",
    "url": "https://repopulse-402.netlify.app",
    "description": "Live npm & PyPI package intelligence and OSV.dev vulnerability auditing over x402 V2 Solana USDC.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://repopulse-402.netlify.app/api/mcp",
    "x402Manifest": "https://repopulse-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://repopulse-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Fetch live package metadata, latest version, license, and dependencies from npm or PyPI."
      },
      {
        "path": "https://repopulse-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Audit a specific npm or PyPI package version against OSV.dev vulnerability advisories."
      },
      {
        "path": "https://repopulse-402.netlify.app/api/v1",
        "method": "GET",
        "priceUsdc": 0.005,
        "description": "Batch-audit up to 15 comma-separated name@version packages against OSV.dev."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "pageclean-402",
    "name": "PageClean 402",
    "category": "Web/SEO/Marketing",
    "url": "https://pageclean-402.netlify.app",
    "description": "SSRF-hardened Web Content Extractor & Clean Markdown/Article Reader API over x402 V2 Solana USDC.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://pageclean-402.netlify.app/api/mcp",
    "x402Manifest": "https://pageclean-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://pageclean-402.netlify.app/api/extract",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Extract clean Markdown, plain text, headings, outbound links, metadata, and JSON-LD from any public URL."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "netprobe-402",
    "name": "NetProbe 402",
    "category": "Dev & API",
    "url": "https://netprobe-402.netlify.app",
    "description": "Domain Recon, DNS-over-HTTPS (A/AAAA/MX/TXT/NS/CNAME), SPF/DMARC Email Audit, HTTP Security Headers & Tech Stack Probe API over x402 V2 Solana USDC.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://netprobe-402.netlify.app/api/mcp",
    "x402Manifest": "https://netprobe-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://netprobe-402.netlify.app/api/probe",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Full domain recon: 6-type DoH DNS, SPF/DMARC email security audit, HTTP security headers grade, and CDN/tech stack fingerprint."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "chartmint-402",
    "name": "ChartMint",
    "category": "Content/Utils",
    "url": "https://chartmint-402.netlify.app",
    "description": "Autonomous SVG Chart, Sparkline, KPI Badge & 1200x630 OpenGraph Card Generator API for developers and AI agents.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://chartmint-402.netlify.app/api/mcp",
    "x402Manifest": "https://chartmint-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://chartmint-402.netlify.app/api/chart",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Watermark-free SVG chart generator (bar, line, pie, donut, sparkline)"
      },
      {
        "path": "https://chartmint-402.netlify.app/api/og-card",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Watermark-free 1200x630 SVG social OpenGraph card generator"
      },
      {
        "path": "https://chartmint-402.netlify.app/api/kpi-badge",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Watermark-free KPI metric badge / GitHub README stats SVG generator"
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "seopulse-402",
    "name": "SeoPulse",
    "category": "Web/SEO/Marketing",
    "url": "https://seopulse-402.netlify.app",
    "description": "Technical SEO, JSON-LD Schema.org & AI-Search/GEO Readiness Auditor + MCP Server",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://seopulse-402.netlify.app/api/mcp",
    "x402Manifest": "https://seopulse-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://seopulse-402.netlify.app/api/audit",
        "method": "POST",
        "priceUsdc": 0.01,
        "description": "Full deep Technical SEO, OpenGraph, Schema.org & GEO Readiness audit"
      },
      {
        "path": "https://seopulse-402.netlify.app/api/geo-score",
        "method": "POST",
        "priceUsdc": 0.01,
        "description": "Dedicated AI-Search / Generative Engine Optimization (GEO) audit"
      },
      {
        "path": "https://seopulse-402.netlify.app/api/schema-generate",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Validated JSON-LD Schema.org generator + <script> embed"
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "sollens-402",
    "name": "SolLens",
    "category": "Crypto/Solana",
    "url": "https://sollens-402.netlify.app",
    "description": "Solana Mainnet Transaction Decoder, Deep Wallet Profiler & Empty-ATA Rent Reclaim Calculator with pay-per-call USDC settlement and MCP server.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://sollens-402.netlify.app/api/mcp",
    "x402Manifest": "https://sollens-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://sollens-402.netlify.app/api/decode-tx",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Deep Solana Mainnet transaction decoder (SOL/SPL deltas, labeled programs, parsed instructions, compute units, logs)."
      },
      {
        "path": "https://sollens-402.netlify.app/api/wallet-profile",
        "method": "POST",
        "priceUsdc": 0.01,
        "description": "Full Solana wallet intelligence: SOL balance, top SPL holdings, empty ATAs & exact rent, last 25 tx activity summary."
      },
      {
        "path": "https://sollens-402.netlify.app/api/rent-check",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Batch empty-ATA rent scanner for up to 10 Solana wallets with exact empty ATA addresses."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "regexlab-402",
    "name": "RegexLab",
    "category": "Dev & API",
    "url": "https://regexlab-402.netlify.app",
    "description": "Test JavaScript regular expressions live, detect catastrophic backtracking (ReDoS) vulnerabilities, get step-by-step plain-English token explanations, and generate JS, Python, Go, and Rust code.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://regexlab-402.netlify.app/api/mcp",
    "x402Manifest": "https://regexlab-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://regexlab-402.netlify.app/api/audit",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Full ReDoS risk analysis (0-100 score), step-by-step token breakdown, JS/Python/Go/Rust code snippets, and edge-case test vectors."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "croncraft-402",
    "name": "CronCraft",
    "category": "Dev & API",
    "url": "https://croncraft-402.netlify.app",
    "description": "Translate 5-field cron expressions into plain English, simulate the next 25 runs in any IANA timezone with DST drift checks, and generate GitHub Actions, Kubernetes CronJob, Netlify, and systemd configs.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://croncraft-402.netlify.app/api/mcp",
    "x402Manifest": "https://croncraft-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://croncraft-402.netlify.app/api/simulate",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Next 25 scheduled runs in any IANA timezone, overlap/DST drift analysis, and ready-to-paste GitHub Actions, Kubernetes CronJob, Netlify, and systemd timer configs."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "sqlpolish-402",
    "name": "SQLPolish",
    "category": "Dev & API",
    "url": "https://sqlpolish-402.netlify.app",
    "description": "Format SQL queries cleanly, audit static performance and safety risks (SELECT *, missing WHERE on UPDATE/DELETE, leading wildcards, index hints), and convert CREATE TABLE DDL to TypeScript interfaces and Zod schemas.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://sqlpolish-402.netlify.app/api/mcp",
    "x402Manifest": "https://sqlpolish-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://sqlpolish-402.netlify.app/api/analyze",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Full static risk & performance score (0-100), concrete CREATE INDEX recommendations, and CREATE TABLE DDL-to-TypeScript & Zod schema generation."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "jwtprobe-402",
    "name": "JWTProbe",
    "category": "Dev & API",
    "url": "https://jwtprobe-402.netlify.app",
    "description": "Decode JSON Web Tokens instantly, audit security flaws (alg:none, missing exp/iss/aud, overly long TTL, header injection, sensitive PII payload leaks), and generate hardened Node.js, Python, and Go verification code.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://jwtprobe-402.netlify.app/api/mcp",
    "x402Manifest": "https://jwtprobe-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://jwtprobe-402.netlify.app/api/audit",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Full JWT security score (0-100), vulnerability findings, PII/secret payload leak scan, header/JWK audit, and hardened verification snippets."
      }
    ],
    "x402dashRegistered": true
  },
  {
    "slug": "diffsense-402",
    "name": "DiffSense",
    "category": "Dev & API",
    "url": "https://diffsense-402.netlify.app",
    "description": "Compare JSON payloads, API responses, and .env configs semantically, generate standard RFC 6902 JSON Patch arrays, classify breaking vs non-breaking changes with SemVer hints, and produce migration checklists.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://diffsense-402.netlify.app/api/mcp",
    "x402Manifest": "https://diffsense-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://diffsense-402.netlify.app/api/diff",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Full RFC 6902 JSON Patch array, breaking vs non-breaking API classification, SemVer bump recommendation, migration checklist, and secret-safe .env diff mode."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "tokencost-402",
    "name": "TokenCost",
    "category": "AI & Data",
    "url": "https://tokencost-402.netlify.app",
    "description": "Estimate BPE token counts and compare exact API costs, prompt caching savings, context window fit, and monthly scale projections across 16+ frontier LLMs (GPT-4o, o3, Claude 4, Gemini 2.5, DeepSeek R1/V3, Grok 3, Llama 4).",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://tokencost-402.netlify.app/api/mcp",
    "x402Manifest": "https://tokencost-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://tokencost-402.netlify.app/api/estimate",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Full 16-model cost matrix, prompt caching savings, monthly scale projection & chunking recommendation"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "schemaforge-402",
    "name": "SchemaForge",
    "category": "AI & Data",
    "url": "https://schemaforge-402.netlify.app",
    "description": "Infer strict, production-ready TypeScript interfaces, Zod schemas, Pydantic v2 BaseModels, JSON Schema Draft 2020-12, and OpenAPI 3.1 components from any JSON sample — with built-in sample validation.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://schemaforge-402.netlify.app/api/mcp",
    "x402Manifest": "https://schemaforge-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://schemaforge-402.netlify.app/api/generate",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Simultaneous TypeScript, Zod, Pydantic v2, JSON Schema 2020-12 & OpenAPI 3.1 output with strictness options & sample validation"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "promptguard-402",
    "name": "PromptGuard",
    "category": "AI & Data",
    "url": "https://promptguard-402.netlify.app",
    "description": "Detect direct & indirect prompt injections, chat-template breakouts, jailbreaks, system-prompt exfiltration, invisible Unicode smuggling, and leaked API keys before sending text to an LLM.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://promptguard-402.netlify.app/api/mcp",
    "x402Manifest": "https://promptguard-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://promptguard-402.netlify.app/api/scan",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Full multi-category risk breakdown, all rule matches, secret redaction report, sanitized text & safeToExecute gate"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "mdpress-402",
    "name": "MDPress",
    "category": "Content/Utils",
    "url": "https://mdpress-402.netlify.app",
    "description": "Compile Markdown with YAML frontmatter into clean semantic HTML, Gmail/Outlook-safe inline-styled email HTML, nested Table of Contents JSON, Flesch readability metrics, and extracted links/headings.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://mdpress-402.netlify.app/api/mcp",
    "x402Manifest": "https://mdpress-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://mdpress-402.netlify.app/api/compile",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Clean HTML, email-safe inline-styled HTML, nested TOC JSON, Flesch readability score & extracted links/headings/frontmatter"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "mockmint-402",
    "name": "MockMint",
    "category": "AI & Data",
    "url": "https://mockmint-402.netlify.app",
    "description": "Generate reproducible, deterministic seeded synthetic test datasets in JSON, RFC-4180 CSV, or SQL INSERT statements from a simple field schema (UUIDs, names, emails, dates, prices, countries, booleans, enums).",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://mockmint-402.netlify.app/api/mcp",
    "x402Manifest": "https://mockmint-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://mockmint-402.netlify.app/api/generate",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Generate up to 500 deterministic seeded rows in JSON, CSV, SQL INSERT, or all 3 formats simultaneously"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "colorcraft-402",
    "name": "ColorCraft",
    "category": "Content/Utils",
    "url": "https://colorcraft-402.netlify.app",
    "description": "Audits WCAG 2.1 contrast ratios and generates 11-step accessible Tailwind/CSS scales with color-blindness simulation.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://colorcraft-402.netlify.app/api/mcp",
    "x402Manifest": "https://colorcraft-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://colorcraft-402.netlify.app/api/palette",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Full 11-step accessible Tailwind & CSS scale, auto-adjusted AA/AAA foreground pairs, and deuteranopia/protanopia/tritanopia simulation"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "cspguard-402",
    "name": "CSPGuard",
    "category": "Dev & API",
    "url": "https://cspguard-402.netlify.app",
    "description": "Fetches live HTTP security headers, grades CSP/HSTS/CORS/Permissions-Policy, and generates hardened Netlify, Nginx, and Vercel configs.",
    "priceFromUsdc": 0.01,
    "mcpEndpoint": "https://cspguard-402.netlify.app/api/mcp",
    "x402Manifest": "https://cspguard-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://cspguard-402.netlify.app/api/audit",
        "method": "POST",
        "priceUsdc": 0.01,
        "description": "Deep CSP directive vulnerability audit, HSTS preload check, and hardened _headers, nginx.conf, and vercel.json snippets"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "utmforge-402",
    "name": "UTMForge",
    "category": "Web/SEO/Marketing",
    "url": "https://utmforge-402.netlify.app",
    "description": "Builds, normalizes, and bulk-validates UTM campaign links with casing, whitespace, and PII leak detection plus CSV/JSON export.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://utmforge-402.netlify.app/api/mcp",
    "x402Manifest": "https://utmforge-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://utmforge-402.netlify.app/api/batch",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Bulk generate/validate up to 50 campaign URLs, detect casing/whitespace/PII leaks, and export clean CSV & JSON"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "copyscore-402",
    "name": "CopyScore",
    "category": "Web/SEO/Marketing",
    "url": "https://copyscore-402.netlify.app",
    "description": "Scores headlines and cold emails for conversion clarity, Flesch-Kincaid readability, spam triggers, passive voice, and sentence rhythm.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://copyscore-402.netlify.app/api/mcp",
    "x402Manifest": "https://copyscore-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://copyscore-402.netlify.app/api/score",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Full breakdown: Flesch-Kincaid, power words, spam-filter highlights, passive voice detections, sentence heatmap & rewrite checklist"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "webhooklab-402",
    "name": "WebhookLab",
    "category": "Dev & API",
    "url": "https://webhooklab-402.netlify.app",
    "description": "Computes and verifies HMAC webhook signatures across GitHub, Stripe-style, Shopify, Slack-style, and custom providers with replay-window checks and middleware snippets.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://webhooklab-402.netlify.app/api/mcp",
    "x402Manifest": "https://webhooklab-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://webhooklab-402.netlify.app/api/verify",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Multi-provider signature verification, timestamp replay-window validation, payload schema inspection & Node/Python/Go middleware code"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "solsplit-402",
    "name": "SolSplit",
    "category": "Crypto/Solana",
    "url": "https://solsplit-402.netlify.app",
    "description": "Solana Multi-Recipient Payout & Revenue-Split Planner, Solana Pay URI Generator & CLI Batch Script Builder",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://solsplit-402.netlify.app/api/mcp",
    "x402Manifest": "https://solsplit-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://solsplit-402.netlify.app/api/plan",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Split SOL/USDC across up to 100 Solana wallets with base58 validation, Solana Pay URIs, CSV export & CLI batch script"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "gaswatch-402",
    "name": "GasWatch",
    "category": "Crypto/Solana",
    "url": "https://gaswatch-402.netlify.app",
    "description": "Live Solana Mainnet Priority Fee, TPS, Slot & Epoch Health Telemetry API",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://gaswatch-402.netlify.app/api/mcp",
    "x402Manifest": "https://gaswatch-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://gaswatch-402.netlify.app/api/fees",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Live Solana Mainnet p25/p50/p75/p90/p99 microlamport priority fees, normal/fast/turbo compute budgets & congestion status"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "emailkit-402",
    "name": "EmailKit",
    "category": "Web/SEO/Marketing",
    "url": "https://emailkit-402.netlify.app",
    "description": "Live SPF / DKIM / DMARC / MX Email Deliverability DNS Auditor & Hardened DNS Record Generator",
    "priceFromUsdc": 0.01,
    "mcpEndpoint": "https://emailkit-402.netlify.app/api/mcp",
    "x402Manifest": "https://emailkit-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://emailkit-402.netlify.app/api/audit",
        "method": "POST",
        "priceUsdc": 0.01,
        "description": "Deep SPF lookup count, DMARC alignment analysis, DKIM selector probing & ready-to-paste hardened DNS TXT records"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "legalgen-402",
    "name": "LegalGen",
    "category": "Content/Utils",
    "url": "https://legalgen-402.netlify.app",
    "description": "Indie SaaS & Digital Product Legal Pack Generator (Privacy, Terms, Cookies, Refund — EN & RU)",
    "priceFromUsdc": 0.01,
    "mcpEndpoint": "https://legalgen-402.netlify.app/api/mcp",
    "x402Manifest": "https://legalgen-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://legalgen-402.netlify.app/api/generate",
        "method": "POST",
        "priceUsdc": 0.01,
        "description": "Generate complete 4-document legal bundle in Markdown + HTML tailored to app, domain, email, payment model, and EN/RU"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "saascalc-402",
    "name": "SaaSCalc",
    "category": "Content/Utils",
    "url": "https://saascalc-402.netlify.app",
    "description": "SaaS Unit Economics & 24-Month Runway Financial Modeler (MRR/ARR, NRR, LTV, CAC, Burn Multiple & CSV)",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://saascalc-402.netlify.app/api/mcp",
    "x402Manifest": "https://saascalc-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://saascalc-402.netlify.app/api/model",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "24-month compounding MRR/ARR/cash/runway projection, burn multiple, 3x3 sensitivity matrix & CSV export"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "promptkits-402",
    "name": "PromptKits",
    "category": "AI & Data",
    "url": "https://promptkits-402.netlify.app",
    "description": "Autonomous Digital Products Storefront for Developers & AI Agents — direct Solana Mainnet USDC/SOL settlement.",
    "priceFromUsdc": 5,
    "mcpEndpoint": "https://promptkits-402.netlify.app/api/mcp",
    "x402Manifest": "https://promptkits-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://promptkits-402.netlify.app/api/catalog",
        "method": "GET",
        "priceUsdc": 0,
        "description": "List all 4 digital developer kits"
      },
      {
        "path": "https://promptkits-402.netlify.app/api/order",
        "method": "POST",
        "priceUsdc": 5,
        "description": "Purchase & unlock developer prompt/code kits via Solana Mainnet USDC"
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "jsonheal-402",
    "name": "JSONHeal 402",
    "category": "AI & Data",
    "url": "https://jsonheal-402.netlify.app",
    "description": "Repairs broken/truncated JSON & LLM markdown-wrapped JSON (trailing commas, single quotes, unquoted keys, Python literals, missing brackets/braces), coerces types against an optional JSON Schema, and returns a line diff + repaired JSON.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://jsonheal-402.netlify.app/api/mcp",
    "x402Manifest": "https://jsonheal-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://jsonheal-402.netlify.app/api/heal",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Repairs broken/truncated JSON & LLM markdown-wrapped JSON (trailing commas, single quotes, unquoted keys, Python literals, missing brackets/braces), coerces types against an optional JSON Schema, and returns a line diff + repaired JSON."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "ocrparse-402",
    "name": "OCRParse 402",
    "category": "AI & Data",
    "url": "https://ocrparse-402.netlify.app",
    "description": "Parses raw OCR / receipt / invoice / table text into structured line items, vendor details, ISO dates, tax, subtotal, total, currency, tables, and key-value entities with line-sum reconciliation.",
    "priceFromUsdc": 0.01,
    "mcpEndpoint": "https://ocrparse-402.netlify.app/api/mcp",
    "x402Manifest": "https://ocrparse-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://ocrparse-402.netlify.app/api/parse",
        "method": "POST",
        "priceUsdc": 0.01,
        "description": "Parses raw OCR / receipt / invoice / table text into structured line items, vendor details, ISO dates, tax, subtotal, total, currency, tables, and key-value entities with line-sum reconciliation."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "ragchunk-402",
    "name": "RAGChunk 402",
    "category": "AI & Data",
    "url": "https://ragchunk-402.netlify.app",
    "description": "Splits long documents into semantic, heading-aware overlapping chunks with token estimates, exact UTF-8 byte & char offsets, heading breadcrumbs, SHA-256 content hashes, and citation IDs ready for RAG pipelines.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://ragchunk-402.netlify.app/api/mcp",
    "x402Manifest": "https://ragchunk-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://ragchunk-402.netlify.app/api/chunk",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Splits long documents into semantic, heading-aware overlapping chunks with token estimates, exact UTF-8 byte & char offsets, heading breadcrumbs, SHA-256 content hashes, and citation IDs ready for RAG pipelines."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "evalbench-402",
    "name": "EvalBench 402",
    "category": "AI & Data",
    "url": "https://evalbench-402.netlify.app",
    "description": "Evaluates LLM responses against a prompt, reference context, and optional JSON schema for groundedness, schema adherence, instruction compliance, verbosity, and estimated cost-efficiency score.",
    "priceFromUsdc": 0.008,
    "mcpEndpoint": "https://evalbench-402.netlify.app/api/mcp",
    "x402Manifest": "https://evalbench-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://evalbench-402.netlify.app/api/grade",
        "method": "POST",
        "priceUsdc": 0.008,
        "description": "Evaluates LLM responses against a prompt, reference context, and optional JSON schema for groundedness, schema adherence, instruction compliance, verbosity, and estimated cost-efficiency score."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "csvforge-402",
    "name": "CSVForge 402",
    "category": "Dev & API",
    "url": "https://csvforge-402.netlify.app",
    "description": "Cleans, deduplicates, infers column types/JSON Schema, and converts between CSV, TSV, JSON, NDJSON, and Markdown tables over x402 Solana USDC.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://csvforge-402.netlify.app/api/mcp",
    "x402Manifest": "https://csvforge-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://csvforge-402.netlify.app/api/transform",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Cleans, deduplicates, infers column types/JSON Schema, and converts between CSV, TSV, JSON, NDJSON, and Markdown tables over x402 Solana USDC."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "yamllint-402",
    "name": "YAMLLint 402",
    "category": "Dev & API",
    "url": "https://yamllint-402.netlify.app",
    "description": "Validates and converts YAML, TOML, .env, and JSON configs, flagging syntax errors, duplicate keys, secret leaks, and Kubernetes/Docker Compose best-practice issues.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://yamllint-402.netlify.app/api/mcp",
    "x402Manifest": "https://yamllint-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://yamllint-402.netlify.app/api/lint",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Validates and converts YAML, TOML, .env, and JSON configs, flagging syntax errors, duplicate keys, secret leaks, and Kubernetes/Docker Compose best-practice issues."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "openapigen-402",
    "name": "OpenAPIGen 402",
    "category": "Dev & API",
    "url": "https://openapigen-402.netlify.app",
    "description": "Generates complete OpenAPI 3.1 specs (JSON + YAML), JSON Schema Draft 2020-12, TypeScript interfaces, and Zod schemas from sample JSON payloads or curl commands.",
    "priceFromUsdc": 0.008,
    "mcpEndpoint": "https://openapigen-402.netlify.app/api/mcp",
    "x402Manifest": "https://openapigen-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://openapigen-402.netlify.app/api/generate",
        "method": "POST",
        "priceUsdc": 0.008,
        "description": "Generates complete OpenAPI 3.1 specs (JSON + YAML), JSON Schema Draft 2020-12, TypeScript interfaces, and Zod schemas from sample JSON payloads or curl commands."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "html2md-402",
    "name": "HTML2MD 402",
    "category": "Dev & API",
    "url": "https://html2md-402.netlify.app",
    "description": "Converts raw HTML snippets or full articles into clean Markdown, plain text, extracted links, headings outline, OpenGraph metadata, and reading-time stats.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://html2md-402.netlify.app/api/mcp",
    "x402Manifest": "https://html2md-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://html2md-402.netlify.app/api/convert",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Converts raw HTML snippets or full articles into clean Markdown, plain text, extracted links, headings outline, OpenGraph metadata, and reading-time stats."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "ogpreview-402",
    "name": "OGPreview 402",
    "category": "Web/SEO/Marketing",
    "url": "https://ogpreview-402.netlify.app",
    "description": "Fetches any public URL's OpenGraph, Twitter Card, favicon, canonical, and meta tags, scores social-share readiness (0-100), outputs missing-tag HTML fixes, and generates a crisp 1200x630 SVG OG preview card.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://ogpreview-402.netlify.app/api/mcp",
    "x402Manifest": "https://ogpreview-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://ogpreview-402.netlify.app/api/audit",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Fetches any public URL's OpenGraph, Twitter Card, favicon, canonical, and meta tags, scores social-share readiness (0-100), outputs missing-tag HTML fixes, and generates a crisp 1200x630 SVG OG preview card."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "dnswatch-402",
    "name": "DNSWatch 402",
    "category": "Web/SEO/Marketing",
    "url": "https://dnswatch-402.netlify.app",
    "description": "Runs live DNS-over-HTTPS queries (A, AAAA, MX, TXT, NS, CNAME, _dmarc, _mta-sts), audits SPF 10-lookup compliance, DMARC enforcement, mail provider fingerprinting, and outputs ready-to-paste DNS remediation records.",
    "priceFromUsdc": 0.008,
    "mcpEndpoint": "https://dnswatch-402.netlify.app/api/mcp",
    "x402Manifest": "https://dnswatch-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://dnswatch-402.netlify.app/api/check",
        "method": "POST",
        "priceUsdc": 0.008,
        "description": "Runs live DNS-over-HTTPS queries (A, AAAA, MX, TXT, NS, CNAME, _dmarc, _mta-sts), audits SPF 10-lookup compliance, DMARC enforcement, mail provider fingerprinting, and outputs ready-to-paste DNS remediation records."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "robotsaudit-402",
    "name": "RobotsAudit 402",
    "category": "Web/SEO/Marketing",
    "url": "https://robotsaudit-402.netlify.app",
    "description": "Fetches and audits a domain's robots.txt, sitemap.xml, and llms.txt, evaluating exact RFC 9309 crawl rules for GPTBot, ClaudeBot, PerplexityBot, Googlebot, and CCBot.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://robotsaudit-402.netlify.app/api/mcp",
    "x402Manifest": "https://robotsaudit-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://robotsaudit-402.netlify.app/api/audit",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Fetches and audits a domain's robots.txt, sitemap.xml, and llms.txt, evaluating exact RFC 9309 crawl rules for GPTBot, ClaudeBot, PerplexityBot, Googlebot, and CCBot."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "priceintel-402",
    "name": "PriceIntel 402",
    "category": "Web/SEO/Marketing",
    "url": "https://priceintel-402.netlify.app",
    "description": "Quantitatively audits SaaS pricing tiers: blended & per-tier ARPU, gross margin, CAC payback period, annual discount break-even retention, Good-Better-Best ladder spacing, usage-tier elasticity matrix, and packaging recommendations.",
    "priceFromUsdc": 0.008,
    "mcpEndpoint": "https://priceintel-402.netlify.app/api/mcp",
    "x402Manifest": "https://priceintel-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://priceintel-402.netlify.app/api/analyze",
        "method": "POST",
        "priceUsdc": 0.008,
        "description": "Quantitatively audits SaaS pricing tiers: blended & per-tier ARPU, gross margin, CAC payback period, annual discount break-even retention, Good-Better-Best ladder spacing, usage-tier elasticity matrix, and packaging recommendations."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "soltoken-402",
    "name": "SolToken 402",
    "category": "Crypto/Solana",
    "url": "https://soltoken-402.netlify.app",
    "description": "Solana Mainnet SPL token mint inspector: live supply, decimals, mint/freeze authority audit, Token-2022 extensions, top holder concentration & rug-risk flags.",
    "priceFromUsdc": 0.008,
    "mcpEndpoint": "https://soltoken-402.netlify.app/api/mcp",
    "x402Manifest": "https://soltoken-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://soltoken-402.netlify.app/api/inspect",
        "method": "POST",
        "priceUsdc": 0.008,
        "description": "Solana Mainnet SPL token mint inspector: live supply, decimals, mint/freeze authority audit, Token-2022 extensions, top holder concentration & rug-risk flags."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "solpdacheck-402",
    "name": "SolPDACheck 402",
    "category": "Crypto/Solana",
    "url": "https://solpdacheck-402.netlify.app",
    "description": "Solana address validator & Ed25519 on-curve vs PDA/off-curve checker, lamports/SOL/USDC atomic unit converter, and Solana Pay URI builder.",
    "priceFromUsdc": 0.005,
    "mcpEndpoint": "https://solpdacheck-402.netlify.app/api/mcp",
    "x402Manifest": "https://solpdacheck-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://solpdacheck-402.netlify.app/api/check",
        "method": "POST",
        "priceUsdc": 0.005,
        "description": "Solana address validator & Ed25519 on-curve vs PDA/off-curve checker, lamports/SOL/USDC atomic unit converter, and Solana Pay URI builder."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "invoicepdf-402",
    "name": "InvoicePDF 402",
    "category": "Content/Utils",
    "url": "https://invoicepdf-402.netlify.app",
    "description": "Print-ready HTML & SVG invoice/receipt renderer with line-item math, tax/discount calculation, multi-currency formatting & optional Solana Pay USDC payment link.",
    "priceFromUsdc": 0.01,
    "mcpEndpoint": "https://invoicepdf-402.netlify.app/api/mcp",
    "x402Manifest": "https://invoicepdf-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://invoicepdf-402.netlify.app/api/render",
        "method": "POST",
        "priceUsdc": 0.01,
        "description": "Print-ready HTML & SVG invoice/receipt renderer with line-item math, tax/discount calculation, multi-currency formatting & optional Solana Pay USDC payment link."
      }
    ],
    "x402dashRegistered": false
  },
  {
    "slug": "leadclean-402",
    "name": "LeadClean 402",
    "category": "Web/SEO/Marketing",
    "url": "https://leadclean-402.netlify.app",
    "description": "B2B lead list normalizer & deduplicator: RFC email syntax check, disposable domain filter, role-based filter, domain extraction & live DNS-over-HTTPS MX verification.",
    "priceFromUsdc": 0.008,
    "mcpEndpoint": "https://leadclean-402.netlify.app/api/mcp",
    "x402Manifest": "https://leadclean-402.netlify.app/.well-known/x402.json",
    "endpoints": [
      {
        "path": "https://leadclean-402.netlify.app/api/clean",
        "method": "POST",
        "priceUsdc": 0.008,
        "description": "B2B lead list normalizer & deduplicator: RFC email syntax check, disposable domain filter, role-based filter, domain extraction & live DNS-over-HTTPS MX verification."
      }
    ],
    "x402dashRegistered": false
  }
];
