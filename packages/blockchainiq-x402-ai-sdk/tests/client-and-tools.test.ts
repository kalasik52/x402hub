import { describe, expect, it } from "vitest";
import {
  BlockchainIqApiError,
  BlockchainIqClient,
  CAIP2_NETWORKS,
  SpendGuard,
  X402ProtocolError,
  createBlockchainIqTools,
} from "../src/index.js";

function b64(obj: unknown): string {
  return Buffer.from(JSON.stringify(obj), "utf8").toString("base64");
}

describe("BlockchainIqClient & Vercel AI SDK tools (mocked x402 flow)", () => {
  it("completes a mocked paid /brief call, records receipt tx hash, and executes Vercel AI SDK tools", async () => {
    let paidCallCount = 0;

    const mockPaidFetch: typeof globalThis.fetch = async (input) => {
      paidCallCount += 1;
      const url = String(input);

      if (url.includes("/api/x402/v1/brief")) {
        return new Response(
          JSON.stringify({
            source: "Blockchain IQ",
            disclaimer: "Market data and analysis, not investment advice.",
            terms: "https://www.blockchainiq.co/terms",
            data: {
              asOf: "2026-12-21T17:00:00.000Z",
              coins: [
                {
                  coinId: "bitcoin",
                  symbol: "btc",
                  price: 94200,
                  change24h: -1.1,
                  change7d: 2.3,
                  change30d: 7.4,
                  marketCapRank: 1,
                  priceSource: "biq",
                },
                {
                  coinId: "solana",
                  symbol: "sol",
                  price: 204.5,
                  change24h: 0.8,
                  change7d: 4.1,
                  change30d: 12.2,
                  marketCapRank: 4,
                  priceSource: "biq",
                },
              ],
              events: [
                {
                  date: "2026-12-22",
                  time: "08:30",
                  title: "Core PCE",
                  category: "Macro",
                  importance: 3,
                },
              ],
              flags: ["1 high-importance event in next 48h"],
            },
          }),
          {
            status: 200,
            headers: {
              "content-type": "application/json",
              "payment-response": b64({
                success: true,
                network: CAIP2_NETWORKS.solana,
                transaction: "4MockSolanaSettlementHashABC123",
                payer: "4NhSce1Ypedid9tjpx94jGGZb75zWCLXexCjwh2APMwG",
              }),
            },
          },
        );
      }

      return new Response("Not Found", { status: 404 });
    };

    const spendGuard = new SpendGuard({ maxPerCallUsd: 0.1, sessionBudgetUsd: 0.5 });
    const client = new BlockchainIqClient({
      paidFetchFn: mockPaidFetch,
      spendGuard,
    });

    const tools = createBlockchainIqTools(client);
    expect(Object.keys(tools)).toEqual([
      "biqGetCatalog",
      "biqGetFreeSample",
      "biqGetMarketBrief",
      "biqGetEventRisk",
      "biqGetNetworkActivity",
      "biqGetStablecoinsSnapshot",
      "biqRunPreTradeRiskCheck",
    ]);

    const verdict = await tools.biqRunPreTradeRiskCheck.execute!(
      { includeEventRisk: false, includeStablecoins: false, eventHorizonDays: 7 },
      { toolCallId: "tc_1", messages: [] },
    );

    expect(paidCallCount).toBe(1);
    expect(verdict.regime).toBe("AMBER");
    expect(verdict.positionSizeMultiplier).toBe(0.5);
    expect(verdict.x402SpendSummary.callsPaid).toBe(1);
    expect(verdict.x402SpendSummary.totalUsd).toBe(0.01);
    expect(verdict.x402SpendSummary.transactionHashes).toEqual([
      "4MockSolanaSettlementHashABC123",
    ]);
    expect(spendGuard.totalSpentUsd).toBe(0.01);
  });

  it("throws typed X402ProtocolError when calling a paid endpoint without a wallet", async () => {
    const client = new BlockchainIqClient();
    await expect(client.getMarketBrief()).rejects.toThrow(X402ProtocolError);
  });

  it("surfaces HTTP 503 and Retry-After cleanly as BlockchainIqApiError", async () => {
    const mock503: typeof globalThis.fetch = async () =>
      new Response(JSON.stringify({ error: "Stale data" }), {
        status: 503,
        headers: { "retry-after": "60" },
      });

    const client = new BlockchainIqClient({ fetchFn: mock503 });
    try {
      await client.getFreeSample();
      expect.unreachable("Should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(BlockchainIqApiError);
      const apiErr = err as BlockchainIqApiError;
      expect(apiErr.status).toBe(503);
      expect(apiErr.retryAfterSeconds).toBe(60);
    }
  });
});
