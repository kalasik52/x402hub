import { BlockchainIqClient, microUsdcToUsd } from "../src/index.js";

async function main() {
  const client = new BlockchainIqClient();

  console.log("=== 1. Free Catalog Discovery (/api/x402/v1) ===");
  const catalog = await client.getCatalog();
  console.log(`x402Version: ${catalog.x402Version} | Total resources: ${catalog.data.length}`);
  console.log("Supported payment rails:");
  for (const rail of catalog.paymentRails) {
    console.log(`  - ${rail.networkName.padEnd(8)} (${rail.network}) asset=${rail.asset} payTo=${rail.payTo}`);
  }

  console.log("\n=== 2. Free Unpaid Sample (/api/x402/v1/sample) ===");
  const sample = await client.getFreeSample();
  console.log(`Bitcoin (${sample.data.asOf}): tx=${sample.data.transactions.value.toLocaleString()}, activeAddresses=${sample.data.activeAddresses.value.toLocaleString()}, fees=${sample.data.fees.value} BTC`);

  console.log("\n=== 3. Unpaid HTTP 402 Probe (/api/x402/v1/brief) ===");
  const probe = await client.probeEndpoint("/api/x402/v1/brief");
  console.log(`HTTP ${probe.status} | requiresPayment=${probe.requiresPayment} | price=${probe.priceLabel}`);
  if (probe.challenge) {
    for (const opt of probe.challenge.accepts) {
      const usd = microUsdcToUsd(BigInt(opt.amount)).toFixed(4);
      console.log(`  - rail=${opt.network} scheme=${opt.scheme} amount=${opt.amount} ($${usd} USDC) payTo=${opt.payTo}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
