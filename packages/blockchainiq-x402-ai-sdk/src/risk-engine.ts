import type {
  BiqBriefData,
  BiqEventRiskData,
  BiqStablecoinEntry,
  PreTradeRiskVerdict,
  RiskRegime,
  RiskSignal,
  X402PaymentReceipt,
} from "./types.js";

export interface RiskEvaluationInput {
  brief: BiqBriefData;
  eventRisk?: BiqEventRiskData;
  stablecoins?: BiqStablecoinEntry[];
  receipts?: readonly X402PaymentReceipt[];
}

function classifyTrend(
  change24h: number | null,
  change7d: number | null,
): "bullish" | "bearish" | "mixed" | "unknown" {
  if (change24h === null && change7d === null) return "unknown";
  const d1 = change24h ?? 0;
  const d7 = change7d ?? 0;
  if (d1 > 0.5 && d7 > 0.5) return "bullish";
  if (d1 < -0.5 && d7 < -0.5) return "bearish";
  return "mixed";
}

/**
 * Deterministic Pre-Trade Risk Verdict engine.
 * Synthesizes Blockchain IQ's Market Brief (+ optional Event Risk & Stablecoin Liquidity)
 * into a 0-100 risk score, GREEN/AMBER/RED regime, and concrete position-sizing multiplier
 * so an autonomous trading or portfolio agent can gate execution before entering risk.
 */
export function evaluatePreTradeRisk(input: RiskEvaluationInput): PreTradeRiskVerdict {
  const signals: RiskSignal[] = [];
  let score = 10; // baseline market uncertainty

  // 1. High-importance scheduled catalysts from Market Brief (next 48h)
  const briefHighImpact = input.brief.events.filter((e) => e.importance >= 3);
  const extendedHighImpact = (input.eventRisk?.events ?? []).filter((e) => e.importance >= 3);

  const mergedHighImpact = new Map<
    string,
    { date: string; time: string | null; title: string; category: string; importance: number }
  >();
  for (const e of [...briefHighImpact, ...extendedHighImpact]) {
    const key = `${e.date}|${e.title.toLowerCase()}`;
    if (!mergedHighImpact.has(key)) {
      mergedHighImpact.set(key, {
        date: e.date,
        time: e.time,
        title: e.title,
        category: e.category,
        importance: e.importance,
      });
    }
  }

  const catalystBlackout = briefHighImpact.length > 0;
  if (briefHighImpact.length >= 2) {
    score += 35;
    signals.push({
      code: "MULTIPLE_48H_HIGH_IMPACT_EVENTS",
      severity: "critical",
      points: 35,
      summary: `${briefHighImpact.length} importance-3 catalysts within 48h (${briefHighImpact.map((e) => e.title).join(", ")})`,
    });
  } else if (briefHighImpact.length === 1) {
    score += 22;
    signals.push({
      code: "IMMINENT_HIGH_IMPACT_EVENT",
      severity: "warn",
      points: 22,
      summary: `High-importance catalyst within 48h: ${briefHighImpact[0].title} (${briefHighImpact[0].date}${briefHighImpact[0].time ? ` ${briefHighImpact[0].time} ET` : ""})`,
    });
  }

  if (extendedHighImpact.length > briefHighImpact.length) {
    const extraCount = extendedHighImpact.length - briefHighImpact.length;
    const pts = Math.min(12, extraCount * 4);
    score += pts;
    signals.push({
      code: "UPCOMING_WEEK_CATALYSTS",
      severity: "info",
      points: pts,
      summary: `${extraCount} additional importance-3 event(s) in the extended ${input.eventRisk?.days ?? 7}-day window`,
    });
  }

  // 2. BIQ-native risk flags
  if (input.brief.flags.length > 0) {
    const pts = Math.min(20, input.brief.flags.length * 7);
    score += pts;
    signals.push({
      code: "BIQ_RISK_FLAGS",
      severity: input.brief.flags.length >= 2 ? "warn" : "info",
      points: pts,
      summary: `Blockchain IQ flagged: ${input.brief.flags.join(" | ")}`,
    });
  }

  // 3. Drawdown & volatility stress across BTC, ETH, SOL, XRP
  const assetSnapshots = input.brief.coins.map((c) => ({
    symbol: c.symbol.toUpperCase(),
    price: c.price,
    change24h: c.change24h,
    change7d: c.change7d,
    trend: classifyTrend(c.change24h, c.change7d),
  }));

  const sharp24hDrops = input.brief.coins.filter(
    (c) => c.change24h !== null && c.change24h <= -5,
  );
  if (sharp24hDrops.length > 0) {
    const pts = Math.min(25, sharp24hDrops.length * 10);
    score += pts;
    signals.push({
      code: "SHARP_24H_DRAWDOWN",
      severity: sharp24hDrops.length >= 2 ? "critical" : "warn",
      points: pts,
      summary: `Sharp 24h selloff (>=5%) in ${sharp24hDrops.map((c) => `${c.symbol.toUpperCase()} (${c.change24h?.toFixed(1)}%)`).join(", ")}`,
    });
  }

  const deep30dDrawdowns = input.brief.coins.filter(
    (c) => c.change30d !== null && c.change30d <= -15,
  );
  if (deep30dDrawdowns.length >= 2) {
    score += 12;
    signals.push({
      code: "BROAD_30D_BEAR_REGIME",
      severity: "warn",
      points: 12,
      summary: `${deep30dDrawdowns.length} majors down >=15% over 30d`,
    });
  }

  // 4. Optional stablecoin liquidity check (USDC/EURC 7d supply contraction)
  if (input.stablecoins && input.stablecoins.length > 0) {
    const contracting = input.stablecoins.filter(
      (s) => typeof s.change7d === "number" && s.change7d < -1,
    );
    if (contracting.length > 0) {
      score += 10;
      signals.push({
        code: "STABLECOIN_SUPPLY_CONTRACTION",
        severity: "warn",
        points: 10,
        summary: `7-day Circle stablecoin supply contraction detected across ${contracting.length} rail(s)`,
      });
    } else {
      signals.push({
        code: "STABLECOIN_LIQUIDITY_STABLE",
        severity: "info",
        points: 0,
        summary: "Circle USDC/EURC 7-day supply steady or expanding",
      });
    }
  }

  const riskScore = Math.max(0, Math.min(100, Math.round(score)));
  let regime: RiskRegime;
  let positionSizeMultiplier: number;
  let recommendation: string;

  if (riskScore >= 65) {
    regime = "RED";
    positionSizeMultiplier = 0.25;
    recommendation =
      "High event or volatility risk. Defer new directional entries or cap position size at 0.25x until catalysts clear.";
  } else if (riskScore >= 35) {
    regime = "AMBER";
    positionSizeMultiplier = 0.5;
    recommendation =
      "Elevated risk regime. Reduce position sizing to 0.5x, tighten stops, and avoid opening right before scheduled macro releases.";
  } else {
    regime = "GREEN";
    positionSizeMultiplier = 1.0;
    recommendation =
      "Constructive/calm risk regime. Standard 1.0x position sizing permitted under normal stop-loss rules.";
  }

  const receipts = input.receipts ?? [];
  const totalUsd = Number(
    receipts.reduce((sum, r) => sum + r.amountUsd, 0).toFixed(6),
  );
  const transactionHashes = receipts
    .map((r) => r.transactionHash)
    .filter((h): h is string => Boolean(h));

  return {
    asOf: input.brief.asOf,
    regime,
    riskScore,
    positionSizeMultiplier,
    catalystBlackout,
    signals,
    assetSnapshots,
    upcomingHighImpactEvents: [...mergedHighImpact.values()],
    recommendation,
    x402SpendSummary: {
      callsPaid: receipts.length,
      totalUsd,
      transactionHashes,
    },
  };
}
