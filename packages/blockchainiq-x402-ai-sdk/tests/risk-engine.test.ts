import { describe, expect, it } from "vitest";
import { evaluatePreTradeRisk, type BiqBriefData } from "../src/index.js";

const calmBrief: BiqBriefData = {
  asOf: "2026-12-21T17:00:00.000Z",
  coins: [
    { coinId: "bitcoin", symbol: "btc", price: 96500, change24h: 1.4, change7d: 3.2, change30d: 8.1, marketCapRank: 1, priceSource: "biq" },
    { coinId: "solana", symbol: "sol", price: 215, change24h: 2.1, change7d: 5.4, change30d: 14.0, marketCapRank: 4, priceSource: "biq" },
  ],
  events: [],
  flags: [],
};

describe("evaluatePreTradeRisk", () => {
  it("produces GREEN (1.0x) in calm markets with no imminent catalysts", () => {
    const verdict = evaluatePreTradeRisk({ brief: calmBrief });
    expect(verdict.regime).toBe("GREEN");
    expect(verdict.positionSizeMultiplier).toBe(1.0);
    expect(verdict.catalystBlackout).toBe(false);
    expect(verdict.riskScore).toBeLessThan(35);
    expect(verdict.assetSnapshots[0].trend).toBe("bullish");
  });

  it("produces AMBER (0.5x) when an importance-3 macro event is within 48h", () => {
    const verdict = evaluatePreTradeRisk({
      brief: {
        ...calmBrief,
        events: [
          { date: "2026-12-22", time: "08:30", title: "US CPI", category: "Macro", importance: 3 },
        ],
        flags: ["1 high-importance event in the next 48h: US CPI"],
      },
    });
    expect(verdict.regime).toBe("AMBER");
    expect(verdict.positionSizeMultiplier).toBe(0.5);
    expect(verdict.catalystBlackout).toBe(true);
    expect(verdict.upcomingHighImpactEvents).toHaveLength(1);
  });

  it("produces RED (0.25x) under stacked catalysts + sharp 24h selloff + stablecoin contraction", () => {
    const verdict = evaluatePreTradeRisk({
      brief: {
        asOf: "2026-12-21T17:00:00.000Z",
        coins: [
          { coinId: "bitcoin", symbol: "btc", price: 82000, change24h: -6.8, change7d: -11.0, change30d: -18.5, marketCapRank: 1, priceSource: "biq" },
          { coinId: "solana", symbol: "sol", price: 150, change24h: -9.4, change7d: -14.2, change30d: -22.0, marketCapRank: 4, priceSource: "biq" },
        ],
        events: [
          { date: "2026-12-22", time: "08:30", title: "US CPI", category: "Macro", importance: 3 },
          { date: "2026-12-22", time: "14:00", title: "FOMC Rate Decision", category: "Monetary", importance: 3 },
        ],
        flags: ["2 high-importance events in 48h", "Elevated 24h drawdown"],
      },
      stablecoins: [
        { symbol: "USDC", chain: "ethereum", totalSupply: 40_000_000_000, change7d: -2.4 },
      ],
    });

    expect(verdict.regime).toBe("RED");
    expect(verdict.positionSizeMultiplier).toBe(0.25);
    expect(verdict.riskScore).toBeGreaterThanOrEqual(65);
    expect(verdict.signals.some((s) => s.code === "STABLECOIN_SUPPLY_CONTRACTION")).toBe(true);
  });
});
