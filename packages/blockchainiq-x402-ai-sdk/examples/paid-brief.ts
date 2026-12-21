import "dotenv/config";
import {
  BlockchainIqClient,
  SpendGuard,
  createX402PaymentFetch,
  evaluatePreTradeRisk,
  type PaymentRailName,
} from "../src/index.js";

async function main() {
  const solanaPrivateKey = process.env.SOLANA_PRIVATE_KEY?.trim() || undefined;
  const evmPrivateKey = process.env.EVM_PRIVATE_KEY?.trim() || undefined;

  if (!solanaPrivateKey && !evmPrivateKey) {
    console.error(
      "Missing wallet key. Copy .env.example to .env and set SOLANA_PRIVATE_KEY (Solana USDC) or EVM_PRIVATE_KEY (Base/Polygon USDC).",
    );
    process.exit(1);
  }

  const preferredRail = (process.env.BIQ_PREFERRED_RAIL?.trim() as PaymentRailName | undefined) ?? "solana";
  const maxPerCallUsd = Number(process.env.BIQ_MAX_CALL_USD ?? "0.10");
  const sessionBudgetUsd = Number(process.env.BIQ_SESSION_BUDGET_USD ?? "0.50");

  const spendGuard = new SpendGuard({
    maxPerCallUsd,
    sessionBudgetUsd,
    preferredRail,
  });

  const paymentSetup = await createX402PaymentFetch({
    solanaPrivateKey,
    solanaRpcUrl: process.env.SOLANA_RPC_URL?.trim() || undefined,
    evmPrivateKey,
    spendGuard,
  });

  console.log("Configured x402 rails:", paymentSetup.configuredRails.join(", "));
  console.log("Wallet addresses:", paymentSetup.addresses);
  console.log(`SpendGuard: maxPerCall=$${maxPerCallUsd.toFixed(2)} | sessionBudget=$${sessionBudgetUsd.toFixed(2)}`);

  const client = new BlockchainIqClient({
    paidFetchFn: paymentSetup.fetchWithPayment,
    spendGuard,
    partnerId: process.env.BIQ_PARTNER_ID?.trim() || undefined,
  });

  console.log("\nCalling paid endpoint GET /api/x402/v1/brief ($0.01 USDC)...");
  const { payload, receipt } = await client.getMarketBrief();
  const verdict = evaluatePreTradeRisk({
    brief: payload.data,
    receipts: spendGuard.getReceipts(),
  });

  console.log("\n=== LIVE BIQ MARKET BRIEF ===");
  console.log(`asOf: ${payload.data.asOf}`);
  for (const c of payload.data.coins) {
    console.log(
      `  ${c.symbol.toUpperCase().padEnd(5)} price=$${c.price ?? "n/a"} | 24h=${c.change24h ?? "n/a"}% | 7d=${c.change7d ?? "n/a"}% | 30d=${c.change30d ?? "n/a"}%`,
    );
  }

  console.log("\n=== PRE-TRADE RISK VERDICT ===");
  console.log(`Regime: ${verdict.regime} (score ${verdict.riskScore}/100) | Position Size Multiplier: ${verdict.positionSizeMultiplier}x`);
  console.log(`Catalyst Blackout (48h): ${verdict.catalystBlackout}`);
  console.log(`Recommendation: ${verdict.recommendation}`);

  console.log("\n=== X402 PAYMENT RECEIPT ===");
  console.log(JSON.stringify(receipt, (_k, v) => (typeof v === "bigint" ? v.toString() : v), 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
