import "dotenv/config";
import { openai } from "@ai-sdk/openai";
import { generateText, stepCountIs } from "ai";
import {
  BlockchainIqClient,
  SpendGuard,
  createBlockchainIqTools,
  createX402PaymentFetch,
  type PaymentRailName,
} from "../src/index.js";

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    console.error("Set OPENAI_API_KEY in .env to run the Vercel AI SDK agent demo.");
    process.exit(1);
  }

  const solanaPrivateKey = process.env.SOLANA_PRIVATE_KEY?.trim() || undefined;
  const evmPrivateKey = process.env.EVM_PRIVATE_KEY?.trim() || undefined;
  if (!solanaPrivateKey && !evmPrivateKey) {
    console.error("Set SOLANA_PRIVATE_KEY or EVM_PRIVATE_KEY in .env for x402 paid tool calls.");
    process.exit(1);
  }

  const spendGuard = new SpendGuard({
    maxPerCallUsd: Number(process.env.BIQ_MAX_CALL_USD ?? "0.10"),
    sessionBudgetUsd: Number(process.env.BIQ_SESSION_BUDGET_USD ?? "0.20"),
    preferredRail: (process.env.BIQ_PREFERRED_RAIL?.trim() as PaymentRailName | undefined) ?? "solana",
  });

  const paymentSetup = await createX402PaymentFetch({
    solanaPrivateKey,
    solanaRpcUrl: process.env.SOLANA_RPC_URL?.trim() || undefined,
    evmPrivateKey,
    spendGuard,
  });

  const client = new BlockchainIqClient({
    paidFetchFn: paymentSetup.fetchWithPayment,
    spendGuard,
    partnerId: process.env.BIQ_PARTNER_ID?.trim() || undefined,
  });

  const tools = createBlockchainIqTools(client);
  const modelName = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

  const result = await generateText({
    model: openai(modelName),
    tools,
    stopWhen: stepCountIs(5),
    system:
      "You are a disciplined crypto risk analyst. Always call biqRunPreTradeRiskCheck first (start with includeEventRisk: false to keep x402 spend at $0.01 unless extra catalysts are needed) and report the exact risk regime, position-size multiplier, key drivers, and total x402 USDC spent.",
    prompt:
      "Should I open a new SOL or BTC spot position right now? Give me a concise pre-trade risk briefing backed by live Blockchain IQ x402 data.",
  });

  console.log("=== AGENT BRIEFING ===");
  console.log(result.text);
  console.log("\n=== X402 SESSION LEDGER ===");
  console.log(`Total USDC spent: $${spendGuard.totalSpentUsd.toFixed(4)} | Remaining budget: $${spendGuard.remainingBudgetUsd.toFixed(4)}`);
  for (const r of spendGuard.getReceipts()) {
    console.log(`  - ${r.endpoint} | rail=${r.rail} | $${r.amountUsd.toFixed(4)} | tx=${r.transactionHash ?? "n/a"}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
