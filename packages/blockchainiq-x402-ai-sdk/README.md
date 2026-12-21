# Blockchain IQ x402 v2 — Vercel AI SDK Toolkit & Pre-Trade Risk Engine

> Built for the **Blockchain IQ Happy Holidays Build Contest** (**Vercel AI SDK** slot).

A production-grade TypeScript integration connecting the **Vercel AI SDK** (`ai` v7) to the **Blockchain IQ x402 v2 API** (`https://www.blockchainiq.co/api/x402/v1`), with native multi-rail USDC payments (**Solana**, **Base**, and **Polygon**), deterministic **SpendGuard** budget enforcement, settlement receipt capture, and a **Pre-Trade Risk Verdict** engine.

---

## Why This Exists

Autonomous crypto trading and research agents shouldn't blindly execute trades ahead of FOMC/CPI releases or burn uncapped USDC on pay-per-call APIs. This package gives any Vercel AI SDK agent:

1. **Multi-Rail x402 v2 Payments** — Native support for all three Blockchain IQ USDC rails via `@x402/fetch`, `@x402/svm`, and `@x402/evm`:
   - **Solana Mainnet** (`solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp`, USDC `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`, facilitator-sponsored gas via `extra.feePayer`)
   - **Base Mainnet** (`eip155:8453`, USDC `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`)
   - **Polygon Mainnet** (`eip155:137`, USDC `0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359`)
2. **Pre-Signing SpendGuard** — Enforces per-call (`BIQ_MAX_CALL_USD`) and session (`BIQ_SESSION_BUDGET_USD`) micro-USDC caps *before* signing any x402 payment, plus a full receipt ledger recording every `PAYMENT-RESPONSE` transaction hash.
3. **Deterministic Pre-Trade Risk Verdict** — Synthesizes BIQ Market Brief ($0.01) plus optional Event Risk ($0.05) and Circle Stablecoin Liquidity ($0.02) into a `GREEN` / `AMBER` / `RED` regime, `0–100` risk score, 48-hour catalyst blackout flag, and concrete position-size multiplier (`1.0x` / `0.5x` / `0.25x`).
4. **7 Typed Vercel AI SDK Tools** — Ready to drop into `generateText` or `streamText` with Zod v4 input validation.

---

## Architecture

```text
┌───────────────────────────┐
│   Vercel AI SDK Agent     │  generateText({ model, tools: createBlockchainIqTools(client) })
└─────────────┬─────────────┘
              │ invokes Zod-validated tool (e.g. biqRunPreTradeRiskCheck)
              ▼
┌───────────────────────────┐
│    BlockchainIqClient     │  Typed methods, timeouts, HTTP 503/429 handling, X-BIQ-Partner
└─────────────┬─────────────┘
              │ 1. Unpaid GET -> HTTP 402 + PAYMENT-REQUIRED (base64 x402 v2 JSON)
              │ 2. SpendGuard checks per-call & session caps + rail preference
              │ 3. @x402/fetch signs ExactSvmScheme (Solana) or ExactEvmScheme (Base/Polygon)
              │ 4. Retry GET with PAYMENT-SIGNATURE -> HTTP 200 + PAYMENT-RESPONSE (tx hash)
              ▼
┌───────────────────────────┐
│  Blockchain IQ x402 API   │  https://www.blockchainiq.co/api/x402/v1 (74 resources)
└─────────────┬─────────────┘
              │
              ▼
┌───────────────────────────┐
│   Pre-Trade Risk Engine   │  GREEN (1.0x) | AMBER (0.5x) | RED (0.25x) + x402 Spend Summary
└───────────────────────────┘
```

---

## Quickstart

### 1. Install & Run Automated Tests ($0 spend)

```bash
git clone https://github.com/kalasik52/x402hub.git
cd x402hub/packages/blockchainiq-x402-ai-sdk
npm ci
npm test
```

The test suite runs **4 test files** covering:
- `tests/x402.test.ts` — `PAYMENT-REQUIRED` parsing, `PAYMENT-RESPONSE` receipt decoding, `SpendGuard` budget caps, rail selection, key validation
- `tests/risk-engine.test.ts` — `GREEN` / `AMBER` / `RED` Pre-Trade Risk Verdict scoring
- `tests/client-and-tools.test.ts` — Mocked end-to-end paid x402 roundtrip, Vercel AI SDK tool execution, and HTTP 503 / missing-wallet error handling
- `tests/live-probe.test.ts` — Live read-only ($0) verification of `/api/x402/v1`, `/sample`, and the HTTP 402 Solana USDC challenge on `/brief`

### 2. Free Connectivity & 402 Probe ($0 spend)

```bash
npm run demo:free
```

### 3. Make a Real Paid x402 Call ($0.01 USDC)

Copy `.env.example` to `.env` and provide **either** a Solana wallet key or an EVM wallet key funded with at least $0.01 USDC (never commit `.env`):

```bash
cp .env.example .env
# Edit .env and set SOLANA_PRIVATE_KEY (Base58 or 64-byte JSON array)
# OR EVM_PRIVATE_KEY (0x-prefixed hex key with Base or Polygon USDC)
npm run demo:paid
```

This calls `GET https://www.blockchainiq.co/api/x402/v1/brief` ($0.01 USDC), computes the live Pre-Trade Risk Verdict, and prints the exact settlement transaction hash from the `PAYMENT-RESPONSE` header.

### 4. Run the Full Vercel AI SDK Agent Loop

Set `OPENAI_API_KEY` in `.env` (alongside your Solana or EVM wallet key) and run:

```bash
npm run demo:agent
```

---

## Available Vercel AI SDK Tools

| Tool Name | Endpoint | Price (USDC) | Purpose |
| --- | --- | --- | --- |
| `biqGetCatalog` | `GET /api/x402/v1` | Free | Discover all 74 Blockchain IQ endpoints, prices & payment rails |
| `biqGetFreeSample` | `GET /api/x402/v1/sample` | Free | Unpaid Bitcoin daily network activity smoke test |
| `biqGetMarketBrief` | `GET /api/x402/v1/brief` | $0.01 | BTC, ETH, SOL, XRP BIQ Prices, 24h/7d/30d moves, 48h events & risk flags |
| `biqGetEventRisk` | `GET /api/x402/v1/event-risk` | $0.05 | Scheduled US macro, central bank, Treasury & crypto catalysts (1–90d) |
| `biqGetNetworkActivity` | `GET /api/x402/v1/network/{chain}` | $0.03 | Weekly on-chain metrics & 7-day deltas for a chain (`btc`, `eth`, `sol`, ...) |
| `biqGetStablecoinsSnapshot` | `GET /api/x402/v1/stablecoins` | $0.02 | Circle USDC/EURC supply & 7d net issuance by verified minter class |
| `biqRunPreTradeRiskCheck` | Composite (`/brief` + optional) | $0.01–$0.08 | Deterministic `GREEN`/`AMBER`/`RED` verdict + position-sizing multiplier |

---

## Programmatic Usage

```ts
import { openai } from "@ai-sdk/openai";
import { generateText, stepCountIs } from "ai";
import {
  BlockchainIqClient,
  SpendGuard,
  createBlockchainIqTools,
  createX402PaymentFetch,
} from "blockchainiq-x402-ai-sdk";

const spendGuard = new SpendGuard({
  maxPerCallUsd: 0.10,
  sessionBudgetUsd: 0.50,
  preferredRail: "solana",
});

const { fetchWithPayment } = await createX402PaymentFetch({
  solanaPrivateKey: process.env.SOLANA_PRIVATE_KEY,
  spendGuard,
});

const client = new BlockchainIqClient({
  paidFetchFn: fetchWithPayment,
  spendGuard,
});

const { text } = await generateText({
  model: openai("gpt-4o-mini"),
  tools: createBlockchainIqTools(client),
  stopWhen: stepCountIs(5),
  prompt: "Run a pre-trade risk check before I buy SOL.",
});
```

---

## Verified Live Paid Execution

This integration has been verified end-to-end against the live Blockchain IQ x402 v2 API (`GET https://www.blockchainiq.co/api/x402/v1/brief`, `$0.01` USDC):

- **Network:** Base Mainnet (`eip155:8453`)
- **Amount:** `10000` micro-USDC (`$0.01` USDC)
- **Settlement Transaction Hash:** [`0x07dbc7e87416ebdcf6e798b37a200a7c24a2645f4cabe82331f5012f3a84201c`](https://basescan.org/tx/0x07dbc7e87416ebdcf6e798b37a200a7c24a2645f4cabe82331f5012f3a84201c) (block `73420005`, `status: 0x1`)

---

## Security & Secret Hygiene

- No private keys, API keys, or `.env` files are ever committed (`.gitignore` excludes all `.env*` files).
- `SpendGuard` hooks directly into `x402Client.onBeforePaymentCreation` so over-budget calls are aborted **before** any wallet signature is produced.
- All market data is from Blockchain IQ (`https://www.blockchainiq.co/terms`) and is for market analysis, not investment advice.

## License

MIT — see [LICENSE](./LICENSE).
