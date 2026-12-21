/**
 * Strongly-typed data models for the Blockchain IQ x402 v2 API,
 * x402 payment challenges/receipts, spend guardrails, and Pre-Trade Risk Verdicts.
 */

export type PaymentRailName = "solana" | "base" | "polygon";

export type Caip2Network = `${string}:${string}`;

export const CAIP2_NETWORKS: Record<PaymentRailName, Caip2Network> = {
  solana: "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp",
  base: "eip155:8453",
  polygon: "eip155:137",
};

export const NETWORK_TO_RAIL: Record<string, PaymentRailName> = {
  "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp": "solana",
  "eip155:8453": "base",
  "eip155:137": "polygon",
};

export interface X402AcceptOption {
  scheme: string;
  network: string;
  amount: string;
  asset: string;
  payTo: string;
  maxTimeoutSeconds?: number;
  extra?: Record<string, unknown>;
}

export interface X402PaymentChallenge {
  x402Version: number;
  error?: string;
  resource?: {
    url?: string;
    description?: string;
    mimeType?: string;
    serviceName?: string;
    tags?: string[];
  };
  accepts: X402AcceptOption[];
}

export interface X402PaymentReceipt {
  endpoint: string;
  timestamp: string;
  network: string;
  rail: PaymentRailName | "unknown";
  amountMicroUsdc: bigint;
  amountUsd: number;
  payTo: string;
  transactionHash: string | null;
  payer: string | null;
  success: boolean;
  rawHeader?: Record<string, unknown>;
}

export interface BiqEnvelope<T> {
  source: string;
  disclaimer: string;
  terms: string;
  data: T;
  [key: string]: unknown;
}

export interface BiqCatalogResource {
  id: string;
  method: string;
  path: string;
  priceClass: string;
  price: string;
  title: string;
  description: string;
  returns?: string;
  parameters?: Record<string, unknown>;
}

export interface BiqCatalogResponse {
  source: string;
  disclaimer: string;
  terms: string;
  x402Version: number;
  network: string;
  networkName: string;
  asset: string;
  paymentRails: Array<{
    network: string;
    networkName: string;
    asset: string;
    assetAddress?: string;
    payTo: string;
  }>;
  priceClasses: Record<string, string>;
  howToPay: string;
  data: BiqCatalogResource[];
}

export interface BiqSampleData {
  chain: string;
  dashboardSlug: string;
  title: string;
  asOf: string;
  transactions: { value: number; unit: string; basis: string };
  activeAddresses: { value: number; unit: string; basis: string };
  fees: { value: number; unit: string; basis: string };
  refreshedAt: string;
}

export interface BiqBriefCoin {
  coinId: string;
  symbol: string;
  price: number | null;
  change24h: number | null;
  change7d: number | null;
  change30d: number | null;
  marketCapRank: number | null;
  priceSource: string;
}

export interface BiqBriefEvent {
  date: string;
  time: string | null;
  title: string;
  category: string;
  importance: number;
}

export interface BiqBriefData {
  asOf: string;
  coins: BiqBriefCoin[];
  events: BiqBriefEvent[];
  flags: string[];
}

export interface BiqEventRiskItem {
  id: string;
  date: string;
  time: string | null;
  category: string;
  region: string;
  title: string;
  detail?: string;
  importance: number;
  firm: boolean;
  source: string;
  sourceUrl?: string;
}

export interface BiqEventRiskData {
  from: string;
  days: number;
  events: BiqEventRiskItem[];
}

export interface BiqMacroIndicator {
  seriesId: string;
  label: string;
  category: string;
  value: number;
  unit: string;
  asOf: string;
  priorValue: number | null;
  priorAsOf: string | null;
  position: number;
  refreshedAt: string;
}

export interface BiqNetworkMetric {
  panelSlug: string;
  title: string;
  unit: string;
  latest: { t: string; v: number };
  prior?: { t: string; v: number } | null;
  change7dPct?: number | null;
}

export interface BiqNetworkActivityData {
  dashboardSlug: string;
  title: string;
  chain: string;
  metrics: BiqNetworkMetric[];
}

export interface BiqStablecoinEntry {
  token?: string;
  symbol?: string;
  chain?: string;
  totalSupply?: number;
  change1d?: number | null;
  change7d?: number | null;
  change30d?: number | null;
  netIssuance7d?: Record<string, number>;
  [key: string]: unknown;
}

export type RiskRegime = "GREEN" | "AMBER" | "RED";

export interface RiskSignal {
  code: string;
  severity: "info" | "warn" | "critical";
  points: number;
  summary: string;
}

export interface PreTradeRiskVerdict {
  asOf: string;
  regime: RiskRegime;
  riskScore: number; // 0 (calm) to 100 (extreme risk)
  positionSizeMultiplier: number; // 1.0 (GREEN), 0.5 (AMBER), 0.25 (RED)
  catalystBlackout: boolean;
  signals: RiskSignal[];
  assetSnapshots: Array<{
    symbol: string;
    price: number | null;
    change24h: number | null;
    change7d: number | null;
    trend: "bullish" | "bearish" | "mixed" | "unknown";
  }>;
  upcomingHighImpactEvents: Array<{
    date: string;
    time: string | null;
    title: string;
    category: string;
    importance: number;
  }>;
  recommendation: string;
  x402SpendSummary: {
    callsPaid: number;
    totalUsd: number;
    transactionHashes: string[];
  };
}
