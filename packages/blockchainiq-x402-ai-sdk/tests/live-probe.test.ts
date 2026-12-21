import { describe, expect, it } from "vitest";
import { BlockchainIqClient, CAIP2_NETWORKS } from "../src/index.js";

describe("Live read-only ($0) Blockchain IQ x402 v2 API probe", () => {
  const client = new BlockchainIqClient({ timeoutMs: 15_000 });

  it("fetches the live catalog with x402Version=2 and Solana + Base + Polygon rails", async () => {
    const catalog = await client.getCatalog();
    expect(catalog.source).toBe("Blockchain IQ");
    expect(catalog.x402Version).toBe(2);
    expect(catalog.data.length).toBeGreaterThan(20);

    const networks = catalog.paymentRails.map((r) => r.network);
    expect(networks).toContain(CAIP2_NETWORKS.solana);
    expect(networks).toContain(CAIP2_NETWORKS.base);
    expect(networks).toContain(CAIP2_NETWORKS.polygon);
  });

  it("fetches the free /sample endpoint with valid Bitcoin metrics", async () => {
    const sample = await client.getFreeSample();
    expect(sample.data.chain).toBe("btc");
    expect(sample.data.transactions.value).toBeGreaterThan(0);
    expect(sample.data.activeAddresses.value).toBeGreaterThan(0);
  });

  it("probes /brief unpaid and validates HTTP 402 PAYMENT-REQUIRED Solana USDC challenge ($0.01)", async () => {
    const probe = await client.probeEndpoint("/api/x402/v1/brief");
    expect(probe.status).toBe(402);
    expect(probe.requiresPayment).toBe(true);
    expect(probe.priceLabel).toBe("$0.01");
    expect(probe.challenge).not.toBeNull();
    expect(probe.challenge!.x402Version).toBe(2);

    const solanaAccept = probe.challenge!.accepts.find(
      (a) => a.network === CAIP2_NETWORKS.solana,
    );
    expect(solanaAccept).toBeDefined();
    expect(solanaAccept!.scheme).toBe("exact");
    expect(solanaAccept!.amount).toBe("10000");
    expect(solanaAccept!.asset).toBe("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v");
    expect(solanaAccept!.payTo).toBe("HJF8qQWbgwHM3yzVSnsGDupTaZ2mfpjwwyzUfgqwvZUu");
  });
});
