import { describe, expect, it } from "vitest";
import {
  CAIP2_NETWORKS,
  SpendGuard,
  SpendLimitExceededError,
  X402ProtocolError,
  createX402PaymentFetch,
  decodeSolanaPrivateKeyBytes,
  microUsdcToUsd,
  parsePaymentRequiredHeader,
  parsePaymentResponseHeader,
  usdToMicroUsdc,
} from "../src/index.js";

function encodeBase64Json(obj: unknown): string {
  return Buffer.from(JSON.stringify(obj), "utf8").toString("base64");
}

describe("x402 protocol helpers", () => {
  it("converts USD <-> micro-USDC accurately", () => {
    expect(usdToMicroUsdc(0.01)).toBe(10_000n);
    expect(usdToMicroUsdc(0.05)).toBe(50_000n);
    expect(usdToMicroUsdc(1.25)).toBe(1_250_000n);
    expect(microUsdcToUsd(10_000n)).toBe(0.01);
    expect(microUsdcToUsd(250_000n)).toBe(0.25);
    expect(() => usdToMicroUsdc(-1)).toThrow(X402ProtocolError);
  });

  it("parses a valid Blockchain IQ x402 v2 PAYMENT-REQUIRED header with Solana, Base & Polygon rails", () => {
    const header = encodeBase64Json({
      x402Version: 2,
      error: "Payment required",
      resource: {
        url: "https://www.blockchainiq.co/api/x402/v1/brief",
        serviceName: "Crypto Market Brief for Agents",
      },
      accepts: [
        {
          scheme: "exact",
          network: CAIP2_NETWORKS.base,
          amount: "10000",
          asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
          payTo: "0x617dA9383fbA67e86137BC4924b8b7E400fB7C9e",
          maxTimeoutSeconds: 300,
        },
        {
          scheme: "exact",
          network: CAIP2_NETWORKS.solana,
          amount: "10000",
          asset: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
          payTo: "HJF8qQWbgwHM3yzVSnsGDupTaZ2mfpjwwyzUfgqwvZUu",
          maxTimeoutSeconds: 300,
          extra: { feePayer: "BENrLoUbndxoNMUS5JXApGMtNykLjFXXixMtpDwDR9SP" },
        },
      ],
    });

    const parsed = parsePaymentRequiredHeader(header);
    expect(parsed.x402Version).toBe(2);
    expect(parsed.accepts).toHaveLength(2);
    expect(parsed.accepts[1].network).toBe(CAIP2_NETWORKS.solana);
    expect(parsed.accepts[1].amount).toBe("10000");
    expect(parsed.accepts[1].extra?.feePayer).toBe("BENrLoUbndxoNMUS5JXApGMtNykLjFXXixMtpDwDR9SP");
  });

  it("rejects malformed PAYMENT-REQUIRED headers with typed X402ProtocolError", () => {
    expect(() => parsePaymentRequiredHeader("")).toThrow(X402ProtocolError);
    expect(() => parsePaymentRequiredHeader("not-valid-json")).toThrow(X402ProtocolError);
    expect(() => parsePaymentRequiredHeader(encodeBase64Json({ accepts: [] }))).toThrow(
      X402ProtocolError,
    );
    expect(() =>
      parsePaymentRequiredHeader(encodeBase64Json({ x402Version: 2, accepts: [{ scheme: "exact" }] })),
    ).toThrow(X402ProtocolError);
  });

  it("decodes PAYMENT-RESPONSE receipt header including transaction hash & rail", () => {
    const header = encodeBase64Json({
      success: true,
      network: CAIP2_NETWORKS.solana,
      transaction: "5xMockSolanaTxSignature1234567890",
      payer: "4NhSce1Ypedid9tjpx94jGGZb75zWCLXexCjwh2APMwG",
    });

    const receipt = parsePaymentResponseHeader(header, {
      endpoint: "/api/x402/v1/brief",
      fallbackAmountMicroUsdc: 10_000n,
      fallbackPayTo: "HJF8qQWbgwHM3yzVSnsGDupTaZ2mfpjwwyzUfgqwvZUu",
    });

    expect(receipt).not.toBeNull();
    expect(receipt!.rail).toBe("solana");
    expect(receipt!.amountUsd).toBe(0.01);
    expect(receipt!.transactionHash).toBe("5xMockSolanaTxSignature1234567890");
    expect(receipt!.payer).toBe("4NhSce1Ypedid9tjpx94jGGZb75zWCLXexCjwh2APMwG");
    expect(receipt!.success).toBe(true);
  });

  it("enforces per-call and session budgets in SpendGuard", () => {
    const guard = new SpendGuard({
      maxPerCallUsd: 0.05,
      sessionBudgetUsd: 0.08,
      preferredRail: "solana",
    });

    // $0.05 call passes
    expect(() => guard.assertWithinBudget(50_000n, "/api/x402/v1/event-risk")).not.toThrow();
    // $0.10 call fails maxPerCall
    expect(() => guard.assertWithinBudget(100_000n, "/api/x402/v1/networks")).toThrow(
      SpendLimitExceededError,
    );

    guard.recordPayment({
      endpoint: "/api/x402/v1/event-risk",
      timestamp: new Date().toISOString(),
      network: CAIP2_NETWORKS.solana,
      rail: "solana",
      amountMicroUsdc: 50_000n,
      amountUsd: 0.05,
      payTo: "HJF8qQWbgwHM3yzVSnsGDupTaZ2mfpjwwyzUfgqwvZUu",
      transactionHash: "tx1",
      payer: "payer1",
      success: true,
    });

    expect(guard.totalSpentUsd).toBe(0.05);
    expect(guard.remainingBudgetUsd).toBe(0.03);

    // Another $0.05 call would bring total to $0.10 > $0.08 session cap
    expect(() => guard.assertWithinBudget(50_000n, "/api/x402/v1/macro")).toThrow(
      SpendLimitExceededError,
    );
    // $0.01 call still fits
    expect(() => guard.assertWithinBudget(10_000n, "/api/x402/v1/brief")).not.toThrow();
  });

  it("orders accept options by preferredRail and filters allowedRails", () => {
    const guard = new SpendGuard({
      preferredRail: "solana",
      allowedRails: ["solana", "base"],
    });

    const ordered = guard.selectPreferredOptions([
      { scheme: "exact", network: CAIP2_NETWORKS.polygon, amount: "10000", asset: "a", payTo: "p" },
      { scheme: "exact", network: CAIP2_NETWORKS.base, amount: "10000", asset: "a", payTo: "p" },
      { scheme: "exact", network: CAIP2_NETWORKS.solana, amount: "10000", asset: "a", payTo: "p" },
    ]);

    expect(ordered).toHaveLength(2);
    expect(ordered[0].network).toBe(CAIP2_NETWORKS.solana);
    expect(ordered[1].network).toBe(CAIP2_NETWORKS.base);
  });

  it("validates Solana private key decoding and rejects missing wallet config", async () => {
    const dummy64 = Array.from({ length: 64 }, (_, i) => i + 1);
    expect(decodeSolanaPrivateKeyBytes(JSON.stringify(dummy64))).toHaveLength(64);
    expect(() => decodeSolanaPrivateKeyBytes("[1,2,3]")).toThrow(X402ProtocolError);
    await expect(createX402PaymentFetch({})).rejects.toThrow(X402ProtocolError);
  });
});
