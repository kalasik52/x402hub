import { tool, type Tool } from "ai";
import { z } from "zod";
import type { BlockchainIqClient } from "./client.js";
import { evaluatePreTradeRisk } from "./risk-engine.js";

/**
 * Create a complete suite of Vercel AI SDK tools backed by the Blockchain IQ x402 v2 API.
 * Every paid tool automatically respects the client's SpendGuard (per-call & session USDC caps)
 * and returns payment receipt metadata alongside the structured market data.
 */
export interface BlockchainIqToolset {
  biqGetCatalog: Tool<any, any>;
  biqGetFreeSample: Tool<any, any>;
  biqGetMarketBrief: Tool<any, any>;
  biqGetEventRisk: Tool<any, any>;
  biqGetNetworkActivity: Tool<any, any>;
  biqGetStablecoinsSnapshot: Tool<any, any>;
  biqRunPreTradeRiskCheck: Tool<any, any>;
}

export function createBlockchainIqTools(client: BlockchainIqClient): BlockchainIqToolset {
  return {
    biqGetCatalog: tool({
      description:
        "Free. Discover available Blockchain IQ x402 v2 endpoints, prices, and supported USDC payment rails (Solana, Base, Polygon). Optionally filter by keyword.",
      inputSchema: z.object({
        query: z
          .string()
          .optional()
          .describe("Optional keyword to filter endpoints by id, title, or description"),
        limit: z
          .number()
          .int()
          .min(1)
          .max(50)
          .default(15)
          .describe("Maximum number of endpoints to return"),
      }),
      execute: async ({ query, limit }) => {
        const catalog = await client.getCatalog();
        const q = query?.trim().toLowerCase();
        const filtered = q
          ? catalog.data.filter(
              (item) =>
                item.id.toLowerCase().includes(q) ||
                item.title.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q),
            )
          : catalog.data;

        return {
          x402Version: catalog.x402Version,
          paymentRails: catalog.paymentRails,
          totalCatalogResources: catalog.data.length,
          matchedCount: filtered.length,
          resources: filtered.slice(0, limit).map((r) => ({
            id: r.id,
            method: r.method,
            path: r.path,
            price: r.price,
            title: r.title,
            description: r.description,
          })),
        };
      },
    }),

    biqGetFreeSample: tool({
      description:
        "Free ($0). Fetch Bitcoin's latest single-day network activity (transactions, active addresses, fees in BTC) to verify Blockchain IQ API connectivity before spending USDC.",
      inputSchema: z.object({}),
      execute: async () => {
        const sample = await client.getFreeSample();
        return {
          asOf: sample.data.asOf,
          chain: sample.data.chain,
          transactions: sample.data.transactions.value,
          activeAddresses: sample.data.activeAddresses.value,
          feesBtc: sample.data.fees.value,
          refreshedAt: sample.data.refreshedAt,
        };
      },
    }),

    biqGetMarketBrief: tool({
      description:
        "Paid ($0.01 USDC via x402). Fetch the Blockchain IQ Market Brief: BTC, ETH, SOL, and XRP BIQ Prices, 24h/7d/30d moves, scheduled macro/crypto events in the next 48 hours, and risk flags.",
      inputSchema: z.object({}),
      execute: async () => {
        const { payload, receipt } = await client.getMarketBrief();
        return {
          asOf: payload.data.asOf,
          coins: payload.data.coins,
          events: payload.data.events,
          flags: payload.data.flags,
          payment: receipt
            ? {
                rail: receipt.rail,
                amountUsd: receipt.amountUsd,
                transactionHash: receipt.transactionHash,
              }
            : null,
        };
      },
    }),

    biqGetEventRisk: tool({
      description:
        "Paid ($0.05 USDC via x402). Fetch scheduled market-moving US macro releases, central bank decisions (FOMC/ECB/BoJ), Treasury auctions, and crypto/regulatory catalysts.",
      inputSchema: z.object({
        days: z
          .number()
          .int()
          .min(1)
          .max(90)
          .default(7)
          .describe("Lookahead horizon in days (1-90)"),
        minImportance: z
          .union([z.literal(1), z.literal(2), z.literal(3)])
          .default(2)
          .describe("Minimum event importance (1=low, 2=medium, 3=high)"),
      }),
      execute: async ({ days, minImportance }) => {
        const { payload, receipt } = await client.getEventRisk({ days, minImportance });
        return {
          from: payload.data.from,
          days: payload.data.days,
          eventCount: payload.data.events.length,
          events: payload.data.events,
          payment: receipt
            ? {
                rail: receipt.rail,
                amountUsd: receipt.amountUsd,
                transactionHash: receipt.transactionHash,
              }
            : null,
        };
      },
    }),

    biqGetNetworkActivity: tool({
      description:
        "Paid ($0.03 USDC via x402). Fetch weekly on-chain network activity metrics and 7-day changes for a specific blockchain (e.g. btc, eth, sol).",
      inputSchema: z.object({
        chain: z
          .string()
          .min(2)
          .max(20)
          .describe("Short chain identifier such as btc, eth, sol, doge, ltc"),
      }),
      execute: async ({ chain }) => {
        const { payload, receipt } = await client.getNetworkActivity(chain);
        return {
          chain: payload.data.chain,
          title: payload.data.title,
          metrics: payload.data.metrics,
          payment: receipt
            ? {
                rail: receipt.rail,
                amountUsd: receipt.amountUsd,
                transactionHash: receipt.transactionHash,
              }
            : null,
        };
      },
    }),

    biqGetStablecoinsSnapshot: tool({
      description:
        "Paid ($0.02 USDC via x402). Fetch Circle USDC (Ethereum, Base, Arbitrum) and EURC supply, 1d/7d/30d changes, and 7-day net issuance by verified minter class (CCTP, Gateway).",
      inputSchema: z.object({}),
      execute: async () => {
        const { payload, receipt } = await client.getStablecoinsSnapshot();
        return {
          entries: payload.data,
          payment: receipt
            ? {
                rail: receipt.rail,
                amountUsd: receipt.amountUsd,
                transactionHash: receipt.transactionHash,
              }
            : null,
        };
      },
    }),

    biqRunPreTradeRiskCheck: tool({
      description:
        "Paid ($0.01 to $0.08 USDC via x402). Run a deterministic Pre-Trade Risk Verdict before entering a crypto trade: combines BIQ Market Brief ($0.01) with optional Event Risk ($0.05) and Stablecoin Liquidity ($0.02) to output a GREEN/AMBER/RED regime, 0-100 risk score, and position-size multiplier (1.0x / 0.5x / 0.25x).",
      inputSchema: z.object({
        includeEventRisk: z
          .boolean()
          .default(false)
          .describe("Include 7-day Event Risk calendar (+$0.05 USDC)"),
        includeStablecoins: z
          .boolean()
          .default(false)
          .describe("Include Circle USDC/EURC liquidity check (+$0.02 USDC)"),
        eventHorizonDays: z
          .number()
          .int()
          .min(1)
          .max(30)
          .default(7)
          .describe("Days to check when includeEventRisk is true"),
      }),
      execute: async ({ includeEventRisk, includeStablecoins, eventHorizonDays }) => {
        const receiptsBefore = client.spendGuard.getReceipts().length;
        const briefRes = await client.getMarketBrief();
        const eventRes = includeEventRisk
          ? await client.getEventRisk({ days: eventHorizonDays, minImportance: 2 })
          : undefined;
        const stableRes = includeStablecoins
          ? await client.getStablecoinsSnapshot()
          : undefined;

        const callReceipts = client.spendGuard.getReceipts().slice(receiptsBefore);
        return evaluatePreTradeRisk({
          brief: briefRes.payload.data,
          eventRisk: eventRes?.payload.data,
          stablecoins: stableRes?.payload.data,
          receipts: callReceipts,
        });
      },
    }),
  };
}
