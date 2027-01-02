# x402Hub
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-kalasik52-x402hub-40e77b3f/badge.svg)](https://www.tensorblock.co/mcp/servers/github-kalasik52-x402hub-40e77b3f)


An open **discovery catalog** with 50 service entries and four read-only MCP tools. The hub lists metadata; it does not run 50 tools on your behalf. A listed endpoint, or an HTTP 402 response, is not a successful end-to-end service test.

## First result in one minute: offline CSV → JSON

From an existing checkout, run with Python 3.8+ (on Windows, use `py -3` in place of `python3`):

```sh
python3 -I examples/offline-csv/csv_to_json.py
python3 -I examples/offline-csv/test_csv_to_json.py
```

The sample's three input rows become two JSON records: `001` / `Mug, blue` and `002` / `Notebook "A5"`. This is a standalone local demonstration, not a call to a hosted service. No dependencies to install, account, wallet, network or payment required to run it. [Try your own CSV or check the expected output.](./examples/offline-csv/README.md)

## Directory interfaces

- **Live Hub:** https://x402hub-402.netlify.app
- **Streamable HTTP MCP Endpoint:** `https://x402hub-402.netlify.app/api/mcp`
- **Official MCP Registry:** `app.netlify.x402hub-402/x402hub` ([registry entry](https://registry.modelcontextprotocol.io/v0.1/servers?search=x402hub))
- **x402 Discovery Manifest:** https://x402hub-402.netlify.app/.well-known/x402 (alias: `/.well-known/x402.json`)
- **LLM Catalog (`llms.txt`):** https://x402hub-402.netlify.app/llms.txt
- **JSON Catalog API:** https://x402hub-402.netlify.app/api/catalog
- **OpenAPI Spec:** https://x402hub-402.netlify.app/openapi.json

The directory's metadata interfaces are distinct from the service execution endpoints.

---

## Instant install (npx)

This Node.js 18+ launcher talks to the hosted MCP endpoint. Fetching it via npx and retrieving hosted catalog data require network access; neither is needed for the offline example above.

```bash
npx -y github:kalasik52/x402hub
```

Claude Desktop, Cursor, and Windsurf stdio MCP config:

```json
{
  "mcpServers": {
    "x402hub": {
      "command": "npx",
      "args": ["-y", "github:kalasik52/x402hub"]
    }
  }
}
```

Optional: set `X402HUB_MCP_URL` to point the launcher at another Streamable HTTP MCP endpoint. Default: `https://x402hub-402.netlify.app/api/mcp`.

---

## Quick Start: Connect via MCP

Add `x402Hub` to **Cursor**, **Claude Desktop**, **Windsurf**, or any Streamable HTTP MCP client:

```json
{
  "mcpServers": {
    "x402hub": {
      "url": "https://x402hub-402.netlify.app/api/mcp"
    }
  }
}
```

### curl quickstart

```bash
# Catalog JSON (all 50 services)
curl -s https://x402hub-402.netlify.app/api/catalog | head

# MCP tools/list over Streamable HTTP
curl -s -X POST https://x402hub-402.netlify.app/api/mcp \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

### Built-in MCP tools (hosted)

| Tool | Purpose |
| --- | --- |
| `list_x402_services` | Browse the catalog; optionally filter by category. |
| `search_x402_services` | Case-insensitive substring search across name, slug, description and category; not vector or semantic search. |
| `get_service_details` | Return catalog metadata for one service by slug. |
| `get_payment_config` | Read configuration metadata only; does not execute services or move funds. |

For a read-only discovery check, call `search_x402_services` with `{"query":"csv"}` on the **hosted** endpoint; the text content contains a serialized object with a `services` array. Use a returned `slug` as the argument to `get_service_details`. This checks the directory, not any underlying service.

**Docker vs. hosted vs. npx:** the repository Dockerfile runs `stdio-mcp.mjs`, an introspection build: `tools/list` reports schemas; `tools/call` returns a `discoveryOnly` hint, not service data. The separate `bin/x402hub-mcp.mjs` used by npx forwards to the hosted endpoint. Use the local CSV example to try a real transformation without network access.

---

## Catalog (50 entries)

### Dev & API (13)

| Service | Price (USDC) | Primary x402 Endpoint | Description |
| --- | --- | --- | --- |
| [RepoPulse 402](https://repopulse-402.netlify.app) | $0.005 | `https://repopulse-402.netlify.app/api/v1` | Live npm & PyPI package intelligence and OSV.dev vulnerability auditing over x402 V2 Solana USDC. |
| [NetProbe 402](https://netprobe-402.netlify.app) | $0.005 | `https://netprobe-402.netlify.app/api/probe` | Domain Recon, DNS-over-HTTPS (A/AAAA/MX/TXT/NS/CNAME), SPF/DMARC Email Audit, HTTP Security Headers & Tech Stack Probe API over x402 V2 Solana USDC. |
| [RegexLab](https://regexlab-402.netlify.app) | $0.005 | `https://regexlab-402.netlify.app/api/audit` | Test JavaScript regular expressions live, detect catastrophic backtracking (ReDoS) vulnerabilities, get step-by-step plain-English token explanations, and generate JS, Python, Go, and Rust code. |
| [CronCraft](https://croncraft-402.netlify.app) | $0.005 | `https://croncraft-402.netlify.app/api/simulate` | Translate 5-field cron expressions into plain English, simulate the next 25 runs in any IANA timezone with DST drift checks, and generate GitHub Actions, Kubernetes CronJob, Netlify, and systemd configs. |
| [SQLPolish](https://sqlpolish-402.netlify.app) | $0.005 | `https://sqlpolish-402.netlify.app/api/analyze` | Format SQL queries cleanly, audit static performance and safety risks (SELECT *, missing WHERE on UPDATE/DELETE, leading wildcards, index hints), and convert CREATE TABLE DDL to TypeScript interfaces and Zod schemas. |
| [JWTProbe](https://jwtprobe-402.netlify.app) | $0.005 | `https://jwtprobe-402.netlify.app/api/audit` | Decode JSON Web Tokens instantly, audit security flaws (alg:none, missing exp/iss/aud, overly long TTL, header injection, sensitive PII payload leaks), and generate hardened Node.js, Python, and Go verification code. |
| [DiffSense](https://diffsense-402.netlify.app) | $0.005 | `https://diffsense-402.netlify.app/api/diff` | Compare JSON payloads, API responses, and .env configs semantically, generate standard RFC 6902 JSON Patch arrays, classify breaking vs non-breaking changes with SemVer hints, and produce migration checklists. |
| [CSPGuard](https://cspguard-402.netlify.app) | $0.005 | `https://cspguard-402.netlify.app/api/audit` | Fetches live HTTP security headers, grades CSP/HSTS/CORS/Permissions-Policy, and generates hardened Netlify, Nginx, and Vercel configs. |
| [WebhookLab](https://webhooklab-402.netlify.app) | $0.005 | `https://webhooklab-402.netlify.app/api/verify` | Computes and verifies HMAC webhook signatures across GitHub, Stripe-style, Shopify, Slack-style, and custom providers with replay-window checks and middleware snippets. |
| [CSVForge 402](https://csvforge-402.netlify.app) | $0.005 | `https://csvforge-402.netlify.app/api/transform` | Cleans, deduplicates, infers column types/JSON Schema, and converts between CSV, TSV, JSON, NDJSON, and Markdown tables over x402 Solana USDC. |
| [YAMLLint 402](https://yamllint-402.netlify.app) | $0.005 | `https://yamllint-402.netlify.app/api/lint` | Validates and converts YAML, TOML, .env, and JSON configs, flagging syntax errors, duplicate keys, secret leaks, and Kubernetes/Docker Compose best-practice issues. |
| [OpenAPIGen 402](https://openapigen-402.netlify.app) | $0.005 | `https://openapigen-402.netlify.app/api/generate` | Generates complete OpenAPI 3.1 specs (JSON + YAML), JSON Schema Draft 2020-12, TypeScript interfaces, and Zod schemas from sample JSON payloads or curl commands. |
| [HTML2MD 402](https://html2md-402.netlify.app) | $0.005 | `https://html2md-402.netlify.app/api/convert` | Converts raw HTML snippets or full articles into clean Markdown, plain text, extracted links, headings outline, OpenGraph metadata, and reading-time stats. |

### Web/SEO/Marketing (12)

| Service | Price (USDC) | Primary x402 Endpoint | Description |
| --- | --- | --- | --- |
| [FeedPulse 402](https://feedpulse-402.netlify.app) | $0.005 | `https://feedpulse-402.netlify.app/api/v1` | SSRF-hardened RSS, Atom, and XML Sitemap parser & multi-feed aggregator over x402 V2 Solana USDC. |
| [LinkScout 402](https://linkscout-402.netlify.app) | $0.005 | `https://linkscout-402.netlify.app/api/v1` | SSRF-hardened URL redirect tracer, OpenGraph/JSON-LD metadata extractor, and batch link checker over x402 V2 Solana USDC. |
| [PageClean 402](https://pageclean-402.netlify.app) | $0.005 | `https://pageclean-402.netlify.app/api/extract` | SSRF-hardened Web Content Extractor & Clean Markdown/Article Reader API over x402 V2 Solana USDC. |
| [SeoPulse](https://seopulse-402.netlify.app) | $0.005 | `https://seopulse-402.netlify.app/api/audit` | Technical SEO, JSON-LD Schema.org & AI-Search/GEO Readiness Auditor + MCP Server |
| [UTMForge](https://utmforge-402.netlify.app) | $0.005 | `https://utmforge-402.netlify.app/api/batch` | Builds, normalizes, and bulk-validates UTM campaign links with casing, whitespace, and PII leak detection plus CSV/JSON export. |
| [CopyScore](https://copyscore-402.netlify.app) | $0.005 | `https://copyscore-402.netlify.app/api/score` | Scores headlines and cold emails for conversion clarity, Flesch-Kincaid readability, spam triggers, passive voice, and sentence rhythm. |
| [EmailKit](https://emailkit-402.netlify.app) | $0.005 | `https://emailkit-402.netlify.app/api/audit` | Live SPF / DKIM / DMARC / MX Email Deliverability DNS Auditor & Hardened DNS Record Generator |
| [OGPreview 402](https://ogpreview-402.netlify.app) | $0.005 | `https://ogpreview-402.netlify.app/api/audit` | Fetches any public URL's OpenGraph, Twitter Card, favicon, canonical, and meta tags, scores social-share readiness (0-100), outputs missing-tag HTML fixes, and generates a crisp 1200x630 SVG OG preview card. |
| [DNSWatch 402](https://dnswatch-402.netlify.app) | $0.005 | `https://dnswatch-402.netlify.app/api/check` | Runs live DNS-over-HTTPS queries (A, AAAA, MX, TXT, NS, CNAME, _dmarc, _mta-sts), audits SPF 10-lookup compliance, DMARC enforcement, mail provider fingerprinting, and outputs ready-to-paste DNS remediation records. |
| [RobotsAudit 402](https://robotsaudit-402.netlify.app) | $0.005 | `https://robotsaudit-402.netlify.app/api/audit` | Fetches and audits a domain's robots.txt, sitemap.xml, and llms.txt, evaluating exact RFC 9309 crawl rules for GPTBot, ClaudeBot, PerplexityBot, Googlebot, and CCBot. |
| [PriceIntel 402](https://priceintel-402.netlify.app) | $0.005 | `https://priceintel-402.netlify.app/api/analyze` | Quantitatively audits SaaS pricing tiers: blended & per-tier ARPU, gross margin, CAC payback period, annual discount break-even retention, Good-Better-Best ladder spacing, usage-tier elasticity matrix, and packaging recommendations. |
| [LeadClean 402](https://leadclean-402.netlify.app) | $0.005 | `https://leadclean-402.netlify.app/api/clean` | B2B lead list normalizer & deduplicator: RFC email syntax check, disposable domain filter, role-based filter, domain extraction & live DNS-over-HTTPS MX verification. |

### AI & Data (11)

| Service | Price (USDC) | Primary x402 Endpoint | Description |
| --- | --- | --- | --- |
| [DataShift 402](https://datashift-402.netlify.app) | $0.005 | `https://datashift-402.netlify.app/api/v1` | Self-contained CSV/JSON/YAML/XML converter, JSON Schema validator, and structural JSON diff over x402 V2 Solana USDC. |
| [TextLens 402](https://textlens-402.netlify.app) | $0.005 | `https://textlens-402.netlify.app/api/v1` | Self-contained PII/secret redactor, deterministic RAG chunker with SHA-256 hashes, and text analyzer over x402 V2 Solana USDC. |
| [TokenCost](https://tokencost-402.netlify.app) | $0.005 | `https://tokencost-402.netlify.app/api/estimate` | Estimate BPE token counts and compare exact API costs, prompt caching savings, context window fit, and monthly scale projections across 16+ frontier LLMs (GPT-4o, o3, Claude 4, Gemini 2.5, DeepSeek R1/V3, Grok 3, Llama 4). |
| [SchemaForge](https://schemaforge-402.netlify.app) | $0.005 | `https://schemaforge-402.netlify.app/api/generate` | Infer strict, production-ready TypeScript interfaces, Zod schemas, Pydantic v2 BaseModels, JSON Schema Draft 2020-12, and OpenAPI 3.1 components from any JSON sample — with built-in sample validation. |
| [PromptGuard](https://promptguard-402.netlify.app) | $0.005 | `https://promptguard-402.netlify.app/api/scan` | Detect direct & indirect prompt injections, chat-template breakouts, jailbreaks, system-prompt exfiltration, invisible Unicode smuggling, and leaked API keys before sending text to an LLM. |
| [MockMint](https://mockmint-402.netlify.app) | $0.005 | `https://mockmint-402.netlify.app/api/generate` | Generate reproducible, deterministic seeded synthetic test datasets in JSON, RFC-4180 CSV, or SQL INSERT statements from a simple field schema (UUIDs, names, emails, dates, prices, countries, booleans, enums). |
| [PromptKits](https://promptkits-402.netlify.app) | $0.005 | `https://promptkits-402.netlify.app/api/catalog` | Autonomous Digital Products Storefront for Developers & AI Agents — direct Solana Mainnet USDC/SOL settlement. |
| [JSONHeal 402](https://jsonheal-402.netlify.app) | $0.005 | `https://jsonheal-402.netlify.app/api/heal` | Repairs broken/truncated JSON & LLM markdown-wrapped JSON (trailing commas, single quotes, unquoted keys, Python literals, missing brackets/braces), coerces types against an optional JSON Schema, and returns a line diff + repaired JSON. |
| [OCRParse 402](https://ocrparse-402.netlify.app) | $0.005 | `https://ocrparse-402.netlify.app/api/parse` | Parses raw OCR / receipt / invoice / table text into structured line items, vendor details, ISO dates, tax, subtotal, total, currency, tables, and key-value entities with line-sum reconciliation. |
| [RAGChunk 402](https://ragchunk-402.netlify.app) | $0.005 | `https://ragchunk-402.netlify.app/api/chunk` | Splits long documents into semantic, heading-aware overlapping chunks with token estimates, exact UTF-8 byte & char offsets, heading breadcrumbs, SHA-256 content hashes, and citation IDs ready for RAG pipelines. |
| [EvalBench 402](https://evalbench-402.netlify.app) | $0.005 | `https://evalbench-402.netlify.app/api/grade` | Evaluates LLM responses against a prompt, reference context, and optional JSON schema for groundedness, schema adherence, instruction compliance, verbosity, and estimated cost-efficiency score. |

### Crypto/Solana (7)

| Service | Price (USDC) | Primary x402 Endpoint | Description |
| --- | --- | --- | --- |
| [SolGuard 402](https://solguard-402.apps.grok.bot) | $0.005 | `https://solguard-402.apps.grok.bot/api/v1/audit` | Deterministic Solana pre-trade token safety and liquidity audits, paid in USDC over x402 V2. |
| [CryptoQuote 402](https://cryptoquote-402.netlify.app) | $0.005 | `https://cryptoquote-402.netlify.app/api/v1` | Multi-chain token prices, protocol TVL, and DEX pair liquidity via DefiLlama & DexScreener over x402 V2 Solana USDC. |
| [SolLens](https://sollens-402.netlify.app) | $0.005 | `https://sollens-402.netlify.app/api/decode-tx` | Solana Mainnet Transaction Decoder, Deep Wallet Profiler & Empty-ATA Rent Reclaim Calculator with pay-per-call USDC settlement and MCP server. |
| [SolSplit](https://solsplit-402.netlify.app) | $0.005 | `https://solsplit-402.netlify.app/api/plan` | Solana Multi-Recipient Payout & Revenue-Split Planner, Solana Pay URI Generator & CLI Batch Script Builder |
| [GasWatch](https://gaswatch-402.netlify.app) | $0.005 | `https://gaswatch-402.netlify.app/api/fees` | Live Solana Mainnet Priority Fee, TPS, Slot & Epoch Health Telemetry API |
| [SolToken 402](https://soltoken-402.netlify.app) | $0.005 | `https://soltoken-402.netlify.app/api/inspect` | Solana Mainnet SPL token mint inspector: live supply, decimals, mint/freeze authority audit, Token-2022 extensions, top holder concentration & rug-risk flags. |
| [SolPDACheck 402](https://solpdacheck-402.netlify.app) | $0.005 | `https://solpdacheck-402.netlify.app/api/check` | Solana address validator & Ed25519 on-curve vs PDA/off-curve checker, lamports/SOL/USDC atomic unit converter, and Solana Pay URI builder. |

### Content/Utils (7)

| Service | Price (USDC) | Primary x402 Endpoint | Description |
| --- | --- | --- | --- |
| [DocForge 402](https://docforge-402.netlify.app) | $0.005 | `https://docforge-402.netlify.app/api/v1` | Self-contained QR SVG, 1200x630 OG card SVG, and PDF invoice generator for AI agents over x402 V2 Solana USDC. |
| [ChartMint](https://chartmint-402.netlify.app) | $0.005 | `https://chartmint-402.netlify.app/api/chart` | Autonomous SVG Chart, Sparkline, KPI Badge & 1200x630 OpenGraph Card Generator API for developers and AI agents. |
| [MDPress](https://mdpress-402.netlify.app) | $0.005 | `https://mdpress-402.netlify.app/api/compile` | Compile Markdown with YAML frontmatter into clean semantic HTML, Gmail/Outlook-safe inline-styled email HTML, nested Table of Contents JSON, Flesch readability metrics, and extracted links/headings. |
| [ColorCraft](https://colorcraft-402.netlify.app) | $0.005 | `https://colorcraft-402.netlify.app/api/palette` | Audits WCAG 2.1 contrast ratios and generates 11-step accessible Tailwind/CSS scales with color-blindness simulation. |
| [LegalGen](https://legalgen-402.netlify.app) | $0.005 | `https://legalgen-402.netlify.app/api/generate` | Indie SaaS & Digital Product Legal Pack Generator (Privacy, Terms, Cookies, Refund — EN & RU) |
| [SaaSCalc](https://saascalc-402.netlify.app) | $0.005 | `https://saascalc-402.netlify.app/api/model` | SaaS Unit Economics & 24-Month Runway Financial Modeler (MRR/ARR, NRR, LTV, CAC, Burn Multiple & CSV) |
| [InvoicePDF 402](https://invoicepdf-402.netlify.app) | $0.005 | `https://invoicepdf-402.netlify.app/api/render` | Print-ready HTML & SVG invoice/receipt renderer with line-item math, tax/discount calculation, multi-currency formatting & optional Solana Pay USDC payment link. |

---

## Self-Hosting / Local Development

This repository contains the full Netlify static site and serverless functions for `x402Hub`:

```bash
# Clone and run locally with Netlify CLI
npx netlify-cli dev
```

### Repository Structure
- `public/` — Static directory UI (`index.html`), `llms.txt`, `openapi.json`, `sitemap.xml`, `robots.txt`, and `.well-known/x402.json`.
- `netlify/functions/x402-well-known.mjs` — Serves the same x402 catalog at `/.well-known/x402` and `/.well-known/x402.json`.
- `bin/x402hub-mcp.mjs` — Stdio MCP launcher for `npx -y github:kalasik52/x402hub`.
- `stdio-mcp.mjs` — Local stdio MCP entrypoint used by the Glama Docker build.
- `Dockerfile` — Glama-compatible image (`CMD ["node", "stdio-mcp.mjs"]`).
- `netlify/functions/mcp.mjs` — Streamable HTTP MCP JSON-RPC handler (`/api/mcp`).
- `netlify/functions/catalog.mjs` — Filterable JSON catalog API (`/api/catalog`).
- `netlify/functions/_catalog.mjs` — Canonical registry metadata for all 50 services.
- `netlify/functions/health.mjs` — Health check endpoint (`/api/health`).
- `netlify.toml` — Netlify build & CORS/header configuration.

---

## License

MIT License — see [LICENSE](./LICENSE).
