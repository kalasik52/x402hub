import { base58 } from "@scure/base";
import { createKeyPairSignerFromBytes } from "@solana/kit";
import { ExactEvmScheme } from "@x402/evm";
import {
  decodePaymentResponseHeader,
  wrapFetchWithPayment,
  x402Client,
} from "@x402/fetch";
import { ExactSvmScheme } from "@x402/svm";
import { privateKeyToAccount } from "viem/accounts";
import {
  CAIP2_NETWORKS,
  NETWORK_TO_RAIL,
  type PaymentRailName,
  type X402AcceptOption,
  type X402PaymentChallenge,
  type X402PaymentReceipt,
} from "./types.js";

export const MICRO_USDC_PER_USD = 1_000_000n;

export class X402ProtocolError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "X402ProtocolError";
    this.code = code;
  }
}

export class SpendLimitExceededError extends X402ProtocolError {
  readonly requestedMicroUsdc: bigint;
  readonly limitMicroUsdc: bigint;
  constructor(
    code: "MAX_CALL_EXCEEDED" | "SESSION_BUDGET_EXCEEDED",
    message: string,
    requestedMicroUsdc: bigint,
    limitMicroUsdc: bigint,
  ) {
    super(code, message);
    this.name = "SpendLimitExceededError";
    this.requestedMicroUsdc = requestedMicroUsdc;
    this.limitMicroUsdc = limitMicroUsdc;
  }
}

/**
 * Convert a USD dollar amount (e.g. 0.01) to micro-USDC (10000n).
 */
export function usdToMicroUsdc(usd: number): bigint {
  if (!Number.isFinite(usd) || usd < 0) {
    throw new X402ProtocolError("INVALID_AMOUNT", `Invalid USD amount: ${usd}`);
  }
  return BigInt(Math.round(usd * 1_000_000));
}

/**
 * Convert micro-USDC (e.g. 10000n) to USD number (0.01).
 */
export function microUsdcToUsd(microUsdc: bigint): number {
  return Number(microUsdc) / 1_000_000;
}

/**
 * Parse a base64-encoded x402 v2 PAYMENT-REQUIRED header into a validated X402PaymentChallenge.
 */
export function parsePaymentRequiredHeader(headerValue: string): X402PaymentChallenge {
  const trimmed = headerValue.trim();
  if (!trimmed) {
    throw new X402ProtocolError("EMPTY_HEADER", "PAYMENT-REQUIRED header is empty");
  }

  let decodedJson: string;
  try {
    decodedJson = Buffer.from(trimmed, "base64").toString("utf8");
  } catch (err) {
    throw new X402ProtocolError(
      "INVALID_BASE64",
      `Failed to base64-decode PAYMENT-REQUIRED header: ${String(err)}`,
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(decodedJson);
  } catch (err) {
    throw new X402ProtocolError(
      "INVALID_JSON",
      `Failed to parse PAYMENT-REQUIRED JSON payload: ${String(err)}`,
    );
  }

  if (!parsed || typeof parsed !== "object") {
    throw new X402ProtocolError("INVALID_SCHEMA", "PAYMENT-REQUIRED payload must be a JSON object");
  }

  const record = parsed as Record<string, unknown>;
  if (typeof record.x402Version !== "number") {
    throw new X402ProtocolError("MISSING_VERSION", "PAYMENT-REQUIRED payload missing numeric x402Version");
  }
  if (!Array.isArray(record.accepts) || record.accepts.length === 0) {
    throw new X402ProtocolError("MISSING_ACCEPTS", "PAYMENT-REQUIRED payload missing non-empty accepts array");
  }

  const accepts: X402AcceptOption[] = record.accepts.map((raw, idx) => {
    if (!raw || typeof raw !== "object") {
      throw new X402ProtocolError("INVALID_ACCEPT", `accepts[${idx}] is not an object`);
    }
    const r = raw as Record<string, unknown>;
    const amount = typeof r.amount === "string" ? r.amount : typeof r.maxAmountRequired === "string" ? r.maxAmountRequired : "";
    if (!r.scheme || !r.network || !amount || !r.asset || !r.payTo) {
      throw new X402ProtocolError(
        "INCOMPLETE_ACCEPT",
        `accepts[${idx}] missing required x402 fields (scheme, network, amount, asset, payTo)`,
      );
    }
    return {
      scheme: String(r.scheme),
      network: String(r.network),
      amount,
      asset: String(r.asset),
      payTo: String(r.payTo),
      maxTimeoutSeconds: typeof r.maxTimeoutSeconds === "number" ? r.maxTimeoutSeconds : undefined,
      extra: r.extra && typeof r.extra === "object" ? (r.extra as Record<string, unknown>) : undefined,
    };
  });

  return {
    x402Version: record.x402Version,
    error: typeof record.error === "string" ? record.error : undefined,
    resource:
      record.resource && typeof record.resource === "object"
        ? (record.resource as X402PaymentChallenge["resource"])
        : undefined,
    accepts,
  };
}

/**
 * Decode a PAYMENT-RESPONSE or X-PAYMENT-RESPONSE header returned on HTTP 200 after x402 settlement.
 */
export function parsePaymentResponseHeader(
  headerValue: string | null,
  context: {
    endpoint: string;
    fallbackNetwork?: string;
    fallbackAmountMicroUsdc?: bigint;
    fallbackPayTo?: string;
  },
): X402PaymentReceipt | null {
  if (!headerValue || !headerValue.trim()) {
    return null;
  }

  let decoded: Record<string, unknown> | null = null;
  try {
    decoded = decodePaymentResponseHeader(headerValue) as unknown as Record<string, unknown>;
  } catch {
    try {
      decoded = JSON.parse(Buffer.from(headerValue.trim(), "base64").toString("utf8")) as Record<
        string,
        unknown
      >;
    } catch {
      try {
        decoded = JSON.parse(headerValue.trim()) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
  }

  if (!decoded || typeof decoded !== "object") {
    return null;
  }

  const network =
    (typeof decoded.network === "string" && decoded.network) ||
    context.fallbackNetwork ||
    "unknown";
  const rail = NETWORK_TO_RAIL[network] ?? "unknown";
  const txHash =
    (typeof decoded.transaction === "string" && decoded.transaction) ||
    (typeof decoded.txHash === "string" && decoded.txHash) ||
    (typeof decoded.signature === "string" && decoded.signature) ||
    null;
  const payer = typeof decoded.payer === "string" ? decoded.payer : null;
  const amountMicroUsdc = context.fallbackAmountMicroUsdc ?? 0n;

  return {
    endpoint: context.endpoint,
    timestamp: new Date().toISOString(),
    network,
    rail,
    amountMicroUsdc,
    amountUsd: microUsdcToUsd(amountMicroUsdc),
    payTo: context.fallbackPayTo ?? "",
    transactionHash: txHash,
    payer,
    success: decoded.success !== false,
    rawHeader: decoded,
  };
}

export interface SpendGuardOptions {
  /** Maximum USDC allowed for a single x402 call (in USD, e.g. 0.10). Default: 0.10 */
  maxPerCallUsd?: number;
  /** Maximum cumulative USDC allowed for the session (in USD, e.g. 0.50). Default: 0.50 */
  sessionBudgetUsd?: number;
  /** Preferred payment rail when multiple options are available */
  preferredRail?: PaymentRailName;
  /** Restrict allowed rails (optional) */
  allowedRails?: PaymentRailName[];
}

/**
 * Deterministic spend guard and payment receipt ledger for autonomous x402 agents.
 * Enforces per-call and session caps BEFORE a wallet signs a payment authorization.
 */
export class SpendGuard {
  readonly maxPerCallMicroUsdc: bigint;
  readonly sessionBudgetMicroUsdc: bigint;
  readonly preferredRail?: PaymentRailName;
  readonly allowedRails?: Set<PaymentRailName>;
  private spentMicroUsdc = 0n;
  private readonly receipts: X402PaymentReceipt[] = [];

  constructor(options: SpendGuardOptions = {}) {
    this.maxPerCallMicroUsdc = usdToMicroUsdc(options.maxPerCallUsd ?? 0.1);
    this.sessionBudgetMicroUsdc = usdToMicroUsdc(options.sessionBudgetUsd ?? 0.5);
    this.preferredRail = options.preferredRail;
    this.allowedRails = options.allowedRails ? new Set(options.allowedRails) : undefined;
  }

  get totalSpentMicroUsdc(): bigint {
    return this.spentMicroUsdc;
  }

  get totalSpentUsd(): number {
    return microUsdcToUsd(this.spentMicroUsdc);
  }

  get remainingBudgetUsd(): number {
    const remaining = this.sessionBudgetMicroUsdc - this.spentMicroUsdc;
    return microUsdcToUsd(remaining > 0n ? remaining : 0n);
  }

  getReceipts(): readonly X402PaymentReceipt[] {
    return [...this.receipts];
  }

  /**
   * Validate a proposed payment amount against per-call and session limits.
   * Throws SpendLimitExceededError if either cap would be breached.
   */
  assertWithinBudget(amountMicroUsdc: bigint, endpoint: string): void {
    if (amountMicroUsdc > this.maxPerCallMicroUsdc) {
      throw new SpendLimitExceededError(
        "MAX_CALL_EXCEEDED",
        `x402 call to ${endpoint} costs $${microUsdcToUsd(amountMicroUsdc).toFixed(4)} USDC, exceeding maxPerCallUsd ($${microUsdcToUsd(this.maxPerCallMicroUsdc).toFixed(4)})`,
        amountMicroUsdc,
        this.maxPerCallMicroUsdc,
      );
    }

    if (this.spentMicroUsdc + amountMicroUsdc > this.sessionBudgetMicroUsdc) {
      throw new SpendLimitExceededError(
        "SESSION_BUDGET_EXCEEDED",
        `x402 call to ${endpoint} ($${microUsdcToUsd(amountMicroUsdc).toFixed(4)}) would exceed sessionBudgetUsd ($${microUsdcToUsd(this.sessionBudgetMicroUsdc).toFixed(4)}; already spent $${this.totalSpentUsd.toFixed(4)})`,
        this.spentMicroUsdc + amountMicroUsdc,
        this.sessionBudgetMicroUsdc,
      );
    }
  }

  /**
   * Filter and order x402 accept options according to allowedRails and preferredRail.
   */
  selectPreferredOptions(accepts: X402AcceptOption[]): X402AcceptOption[] {
    let filtered = accepts;
    if (this.allowedRails && this.allowedRails.size > 0) {
      filtered = accepts.filter((opt) => {
        const rail = NETWORK_TO_RAIL[opt.network];
        return rail ? this.allowedRails!.has(rail) : false;
      });
    }
    if (!this.preferredRail) {
      return filtered;
    }
    const targetNetwork = CAIP2_NETWORKS[this.preferredRail];
    return [...filtered].sort((a, b) => {
      if (a.network === targetNetwork && b.network !== targetNetwork) return -1;
      if (b.network === targetNetwork && a.network !== targetNetwork) return 1;
      return 0;
    });
  }

  recordPayment(receipt: X402PaymentReceipt): void {
    this.spentMicroUsdc += receipt.amountMicroUsdc;
    this.receipts.push(receipt);
  }
}

/**
 * Decode a Solana private key from either Base58 or a JSON byte array string ("[1,2,...]").
 */
export function decodeSolanaPrivateKeyBytes(rawKey: string): Uint8Array {
  const trimmed = rawKey.trim();
  if (!trimmed) {
    throw new X402ProtocolError("EMPTY_SOLANA_KEY", "SOLANA_PRIVATE_KEY is empty");
  }
  if (trimmed.startsWith("[")) {
    const parsed = JSON.parse(trimmed) as unknown;
    if (!Array.isArray(parsed) || parsed.length !== 64) {
      throw new X402ProtocolError(
        "INVALID_SOLANA_KEY",
        "JSON SOLANA_PRIVATE_KEY must be a 64-byte array",
      );
    }
    return Uint8Array.from(parsed as number[]);
  }
  const bytes = base58.decode(trimmed);
  if (bytes.length !== 64) {
    throw new X402ProtocolError(
      "INVALID_SOLANA_KEY",
      `Base58 SOLANA_PRIVATE_KEY decoded to ${bytes.length} bytes; expected 64-byte keypair`,
    );
  }
  return bytes;
}

export interface MultiRailWalletConfig {
  /** Base58 or JSON 64-byte Solana keypair for Solana USDC payments */
  solanaPrivateKey?: string;
  /** Optional custom Solana RPC URL for @x402/svm */
  solanaRpcUrl?: string;
  /** 0x-prefixed 32-byte EVM private key for Base / Polygon USDC payments */
  evmPrivateKey?: string;
  /** Spend guardrails & rail preference */
  spendGuard?: SpendGuard;
  /** Custom base fetch implementation (defaults to globalThis.fetch) */
  baseFetch?: typeof globalThis.fetch;
}

export interface X402PaymentSetup {
  fetchWithPayment: typeof globalThis.fetch;
  configuredRails: PaymentRailName[];
  addresses: Partial<Record<PaymentRailName, string>>;
  spendGuard: SpendGuard;
}

/**
 * Create a multi-rail x402 v2 payment-enabled fetch wrapper supporting:
 *  - Solana mainnet USDC (solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp) via @x402/svm
 *  - Base mainnet USDC (eip155:8453) via @x402/evm
 *  - Polygon mainnet USDC (eip155:137) via @x402/evm
 */
export async function createX402PaymentFetch(
  config: MultiRailWalletConfig,
): Promise<X402PaymentSetup> {
  const spendGuard = config.spendGuard ?? new SpendGuard();
  const baseFetch = config.baseFetch ?? globalThis.fetch;
  const client = new x402Client();
  const configuredRails: PaymentRailName[] = [];
  const addresses: Partial<Record<PaymentRailName, string>> = {};

  if (config.solanaPrivateKey) {
    const keyBytes = decodeSolanaPrivateKeyBytes(config.solanaPrivateKey);
    const svmSigner = await createKeyPairSignerFromBytes(keyBytes);
    const svmScheme = new ExactSvmScheme(
      svmSigner,
      config.solanaRpcUrl ? { rpcUrl: config.solanaRpcUrl } : undefined,
    );
    client.register(CAIP2_NETWORKS.solana, svmScheme);
    configuredRails.push("solana");
    addresses.solana = svmSigner.address;
  }

  if (config.evmPrivateKey) {
    const normalized = config.evmPrivateKey.startsWith("0x")
      ? (config.evmPrivateKey as `0x${string}`)
      : (`0x${config.evmPrivateKey}` as `0x${string}`);
    const evmAccount = privateKeyToAccount(normalized);
    const evmScheme = new ExactEvmScheme(evmAccount);
    client.register(CAIP2_NETWORKS.base, evmScheme);
    client.register(CAIP2_NETWORKS.polygon, evmScheme);
    configuredRails.push("base", "polygon");
    addresses.base = evmAccount.address;
    addresses.polygon = evmAccount.address;
  }

  if (configuredRails.length === 0) {
    throw new X402ProtocolError(
      "NO_WALLET_CONFIGURED",
      "Configure at least one wallet: SOLANA_PRIVATE_KEY (Solana USDC) or EVM_PRIVATE_KEY (Base/Polygon USDC).",
    );
  }

  // Enforce preferred rail & spend guardrails before any signature is created
  client.registerPolicy((_version, requirements) => {
    const ordered = spendGuard.selectPreferredOptions(
      requirements as unknown as X402AcceptOption[],
    );
    return ordered.filter((req) => {
      const rail = NETWORK_TO_RAIL[req.network];
      return rail ? configuredRails.includes(rail) : false;
    }) as typeof requirements;
  });

  client.onBeforePaymentCreation(async (context) => {
    const req = context.selectedRequirements as unknown as { amount?: string; maxAmountRequired?: string; network?: string };
    const rawAmount = req.amount ?? req.maxAmountRequired ?? "0";
    const amountMicroUsdc = BigInt(rawAmount);
    spendGuard.assertWithinBudget(amountMicroUsdc, req.network ?? "x402-resource");
  });

  const fetchWithPayment = wrapFetchWithPayment(baseFetch, client);
  return {
    fetchWithPayment,
    configuredRails,
    addresses,
    spendGuard,
  };
}
