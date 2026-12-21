import {
  NETWORK_TO_RAIL,
  type BiqBriefData,
  type BiqCatalogResponse,
  type BiqEnvelope,
  type BiqEventRiskData,
  type BiqMacroIndicator,
  type BiqNetworkActivityData,
  type BiqSampleData,
  type BiqStablecoinEntry,
  type X402PaymentChallenge,
  type X402PaymentReceipt,
} from "./types.js";
import {
  SpendGuard,
  X402ProtocolError,
  microUsdcToUsd,
  parsePaymentRequiredHeader,
  parsePaymentResponseHeader,
} from "./x402.js";

export const DEFAULT_BIQ_BASE_URL = "https://www.blockchainiq.co";

export class BlockchainIqApiError extends Error {
  readonly status: number;
  readonly endpoint: string;
  readonly retryAfterSeconds?: number;
  readonly bodySnippet?: string;

  constructor(
    message: string,
    options: {
      status: number;
      endpoint: string;
      retryAfterSeconds?: number;
      bodySnippet?: string;
    },
  ) {
    super(message);
    this.name = "BlockchainIqApiError";
    this.status = options.status;
    this.endpoint = options.endpoint;
    this.retryAfterSeconds = options.retryAfterSeconds;
    this.bodySnippet = options.bodySnippet;
  }
}

export interface BlockchainIqClientOptions {
  /** Base URL (defaults to https://www.blockchainiq.co) */
  baseUrl?: string;
  /** Fetch implementation for unpaid / discovery requests (defaults to globalThis.fetch) */
  fetchFn?: typeof globalThis.fetch;
  /** x402 payment-enabled fetch implementation (from createX402PaymentFetch) */
  paidFetchFn?: typeof globalThis.fetch;
  /** SpendGuard tracking receipts and caps */
  spendGuard?: SpendGuard;
  /** Optional partner attribution header value (X-BIQ-Partner) */
  partnerId?: string;
  /** Per-request timeout in ms (default: 15000) */
  timeoutMs?: number;
}

export interface PaidCallResult<T> {
  payload: T;
  receipt: X402PaymentReceipt | null;
}

export interface EndpointProbeResult {
  endpoint: string;
  status: number;
  requiresPayment: boolean;
  challenge: X402PaymentChallenge | null;
  priceLabel: string | null;
}

/**
 * Production-grade client for the Blockchain IQ x402 v2 API.
 * Separates free discovery/probe requests from spend-guarded paid x402 calls
 * and captures settlement receipts from PAYMENT-RESPONSE / X-PAYMENT-RESPONSE headers.
 */
export class BlockchainIqClient {
  readonly baseUrl: string;
  readonly spendGuard: SpendGuard;
  private readonly fetchFn: typeof globalThis.fetch;
  private readonly paidFetchFn?: typeof globalThis.fetch;
  private readonly partnerId?: string;
  private readonly timeoutMs: number;

  constructor(options: BlockchainIqClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? DEFAULT_BIQ_BASE_URL).replace(/\/+$/, "");
    this.fetchFn = options.fetchFn ?? globalThis.fetch;
    this.paidFetchFn = options.paidFetchFn;
    this.spendGuard = options.spendGuard ?? new SpendGuard();
    this.partnerId = options.partnerId;
    this.timeoutMs = options.timeoutMs ?? 15_000;
  }

  get hasPaidWallet(): boolean {
    return Boolean(this.paidFetchFn);
  }

  private buildHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: "application/json",
    };
    if (this.partnerId) {
      headers["X-BIQ-Partner"] = this.partnerId;
    }
    return headers;
  }

  private async runFetch(
    fn: typeof globalThis.fetch,
    url: string,
    init: RequestInit = {},
  ): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      return await fn(url, {
        ...init,
        headers: {
          ...this.buildHeaders(),
          ...(init.headers as Record<string, string> | undefined),
        },
        signal: controller.signal,
      });
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        throw new BlockchainIqApiError(`Request timed out after ${this.timeoutMs}ms: ${url}`, {
          status: 408,
          endpoint: url,
        });
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  private async parseJsonOrThrow<T>(res: Response, path: string): Promise<T> {
    if (!res.ok) {
      const retryHeader = res.headers.get("retry-after");
      const retryAfterSeconds = retryHeader ? Number(retryHeader) : undefined;
      let snippet = "";
      try {
        snippet = (await res.text()).slice(0, 400);
      } catch {
        // ignore body read failures
      }
      throw new BlockchainIqApiError(
        `Blockchain IQ API returned HTTP ${res.status} for ${path}${snippet ? `: ${snippet}` : ""}`,
        {
          status: res.status,
          endpoint: path,
          retryAfterSeconds: Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : undefined,
          bodySnippet: snippet || undefined,
        },
      );
    }
    return (await res.json()) as T;
  }

  /**
   * Free: Fetch the full Blockchain IQ x402 v2 catalog (74 resources, price classes, payment rails).
   */
  async getCatalog(): Promise<BiqCatalogResponse> {
    const path = "/api/x402/v1";
    const res = await this.runFetch(this.fetchFn, `${this.baseUrl}${path}`);
    return this.parseJsonOrThrow<BiqCatalogResponse>(res, path);
  }

  /**
   * Free: Fetch Bitcoin's latest single-day network activity sample (unpaid smoke test).
   */
  async getFreeSample(): Promise<BiqEnvelope<BiqSampleData>> {
    const path = "/api/x402/v1/sample";
    const res = await this.runFetch(this.fetchFn, `${this.baseUrl}${path}`);
    return this.parseJsonOrThrow<BiqEnvelope<BiqSampleData>>(res, path);
  }

  /**
   * Free: Unpaid probe of any endpoint to inspect its HTTP 402 PAYMENT-REQUIRED challenge
   * without signing or spending USDC.
   */
  async probeEndpoint(path: string): Promise<EndpointProbeResult> {
    const normalized = path.startsWith("/") ? path : `/${path}`;
    const res = await this.runFetch(this.fetchFn, `${this.baseUrl}${normalized}`);
    if (res.status !== 402) {
      return {
        endpoint: normalized,
        status: res.status,
        requiresPayment: false,
        challenge: null,
        priceLabel: null,
      };
    }

    const header = res.headers.get("payment-required");
    if (!header) {
      throw new X402ProtocolError(
        "MISSING_PAYMENT_REQUIRED_HEADER",
        `HTTP 402 from ${normalized} did not include a PAYMENT-REQUIRED header`,
      );
    }
    const challenge = parsePaymentRequiredHeader(header);
    let priceLabel: string | null = null;
    try {
      const body = (await res.json()) as { price?: string };
      if (typeof body.price === "string") priceLabel = body.price;
    } catch {
      const first = challenge.accepts[0];
      if (first) priceLabel = `$${microUsdcToUsd(BigInt(first.amount)).toFixed(2)}`;
    }

    return {
      endpoint: normalized,
      status: 402,
      requiresPayment: true,
      challenge,
      priceLabel,
    };
  }

  /**
   * Execute a paid x402 v2 GET request with pre-flight budget awareness and receipt capture.
   */
  async callPaidEndpoint<T>(
    path: string,
    estimatedCostMicroUsdc?: bigint,
  ): Promise<PaidCallResult<T>> {
    if (!this.paidFetchFn) {
      throw new X402ProtocolError(
        "PAID_FETCH_NOT_CONFIGURED",
        `Cannot call paid endpoint ${path} without a configured x402 wallet. Use createX402PaymentFetch() and pass paidFetchFn.`,
      );
    }

    const normalized = path.startsWith("/") ? path : `/${path}`;
    if (estimatedCostMicroUsdc !== undefined) {
      this.spendGuard.assertWithinBudget(estimatedCostMicroUsdc, normalized);
    }

    const res = await this.runFetch(this.paidFetchFn, `${this.baseUrl}${normalized}`);
    const payload = await this.parseJsonOrThrow<T>(res, normalized);

    const paymentResponseHeader =
      res.headers.get("payment-response") ?? res.headers.get("x-payment-response");
    const receipt = parsePaymentResponseHeader(paymentResponseHeader, {
      endpoint: normalized,
      fallbackAmountMicroUsdc: estimatedCostMicroUsdc ?? 0n,
    });

    if (receipt) {
      this.spendGuard.recordPayment(receipt);
    } else if (estimatedCostMicroUsdc && estimatedCostMicroUsdc > 0n) {
      // Even if a test server omits PAYMENT-RESPONSE, track the known spend in the ledger.
      const fallbackNetwork = "unknown";
      this.spendGuard.recordPayment({
        endpoint: normalized,
        timestamp: new Date().toISOString(),
        network: fallbackNetwork,
        rail: NETWORK_TO_RAIL[fallbackNetwork] ?? "unknown",
        amountMicroUsdc: estimatedCostMicroUsdc,
        amountUsd: microUsdcToUsd(estimatedCostMicroUsdc),
        payTo: "",
        transactionHash: null,
        payer: null,
        success: true,
      });
    }

    return { payload, receipt };
  }

  /**
   * Paid ($0.01): Market Brief — BTC, ETH, SOL, XRP BIQ Prices, 24h/7d/30d moves, 48h events & risk flags.
   */
  async getMarketBrief(): Promise<PaidCallResult<BiqEnvelope<BiqBriefData>>> {
    return this.callPaidEndpoint<BiqEnvelope<BiqBriefData>>("/api/x402/v1/brief", 10_000n);
  }

  /**
   * Paid ($0.05): Scheduled market-moving events for the next N days (default 7, up to 90).
   */
  async getEventRisk(params?: {
    days?: number;
    minImportance?: 1 | 2 | 3;
  }): Promise<PaidCallResult<BiqEnvelope<BiqEventRiskData>>> {
    const query = new URLSearchParams();
    if (params?.days !== undefined) query.set("days", String(params.days));
    if (params?.minImportance !== undefined) {
      query.set("minImportance", String(params.minImportance));
    }
    const qs = query.toString();
    const path = `/api/x402/v1/event-risk${qs ? `?${qs}` : ""}`;
    return this.callPaidEndpoint<BiqEnvelope<BiqEventRiskData>>(path, 50_000n);
  }

  /**
   * Paid ($0.05): US macro indicators from FRED plus WTI crude, gold and silver.
   */
  async getMacroIndicators(): Promise<PaidCallResult<BiqEnvelope<BiqMacroIndicator[]>>> {
    return this.callPaidEndpoint<BiqEnvelope<BiqMacroIndicator[]>>("/api/x402/v1/macro", 50_000n);
  }

  /**
   * Paid ($0.03): Weekly on-chain network activity metrics & 7d deltas for one chain (e.g. btc, eth, sol).
   */
  async getNetworkActivity(
    chain: string,
  ): Promise<PaidCallResult<BiqEnvelope<BiqNetworkActivityData>>> {
    const safeChain = encodeURIComponent(chain.trim().toLowerCase());
    return this.callPaidEndpoint<BiqEnvelope<BiqNetworkActivityData>>(
      `/api/x402/v1/network/${safeChain}`,
      30_000n,
    );
  }

  /**
   * Paid ($0.02): Circle USDC & EURC supply and 7d net issuance by verified minter class.
   */
  async getStablecoinsSnapshot(): Promise<PaidCallResult<BiqEnvelope<BiqStablecoinEntry[]>>> {
    return this.callPaidEndpoint<BiqEnvelope<BiqStablecoinEntry[]>>(
      "/api/x402/v1/stablecoins",
      20_000n,
    );
  }
}
