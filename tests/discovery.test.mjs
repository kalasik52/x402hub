import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { SERVICES, buildX402Manifest } from "../netlify/functions/_catalog.mjs";
import wellKnownHandler from "../netlify/functions/x402-well-known.mjs";
import mcpHandler from "../netlify/functions/mcp.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const STATIC_MANIFEST = JSON.parse(readFileSync(join(ROOT, "public/.well-known/x402.json"), "utf8"));
const LLMS_TXT = readFileSync(join(ROOT, "public/llms.txt"), "utf8");
const NETLIFY_TOML = readFileSync(join(ROOT, "netlify.toml"), "utf8");

function mcpRequest(body, headers = {}) {
  return new Request("https://x402hub-402.netlify.app/api/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

describe("/.well-known/x402 discovery alias", () => {
  it("serves the same JSON catalog as /.well-known/x402.json", async () => {
    const res = await wellKnownHandler(new Request("https://x402hub-402.netlify.app/.well-known/x402"));
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") || "", /application\/json/);
    assert.equal(res.headers.get("access-control-allow-origin"), "*");
    const body = await res.json();
    assert.deepEqual(body, STATIC_MANIFEST);
    assert.equal(body.totalServices, 50);
    assert.equal(body.services.length, 50);
  });

  it("keeps the generated manifest aligned with the static catalog and registry", () => {
    assert.deepEqual(buildX402Manifest(), STATIC_MANIFEST);
    assert.equal(SERVICES.length, 50);
  });

  it("rewrites /.well-known/x402 to the static JSON catalog in netlify.toml", () => {
    assert.match(NETLIFY_TOML, /from\s*=\s*"\/\.well-known\/x402"/);
    assert.match(NETLIFY_TOML, /to\s*=\s*"\/\.well-known\/x402\.json"/);
    assert.match(NETLIFY_TOML, /status\s*=\s*200/);
  });
});

describe("/llms.txt live-service counts", () => {
  it("uses 50 consistently in the header, summary, and section counts", () => {
    const lines = LLMS_TXT.split("\n");
    assert.equal(lines[0], "# x402Hub — 50 Live Solana x402 & MCP Microservices");
    assert.match(LLMS_TXT, /directory of 50 live pay-per-call APIs/);
    assert.match(LLMS_TXT, /## All 50 Live x402 \/ MCP Services/);
    assert.doesNotMatch(LLMS_TXT, /\b34\b/);

    const listed = [...LLMS_TXT.matchAll(/^- \*\*.+MCP: https?:\/\/\S+/gm)];
    assert.equal(listed.length, 50);

    const categoryCounts = [...LLMS_TXT.matchAll(/^### .+\((\d+)\)$/gm)].map((match) => Number(match[1]));
    assert.deepEqual(categoryCounts, [13, 11, 12, 7, 7]);
    assert.equal(categoryCounts.reduce((sum, n) => sum + n, 0), 50);
  });
});

describe("MCP tools/list without initialize", () => {
  it("returns the tool list immediately with no session or initialize handshake", async () => {
    const started = Date.now();
    const res = await mcpHandler(mcpRequest({ jsonrpc: "2.0", id: 1, method: "tools/list" }));
    const elapsed = Date.now() - started;
    assert.equal(res.status, 200);
    assert.ok(elapsed < 500, `tools/list took ${elapsed}ms`);
    const body = await res.json();
    assert.equal(body.jsonrpc, "2.0");
    assert.equal(body.id, 1);
    assert.equal(body.result.tools.length, 4);
    assert.deepEqual(
      body.result.tools.map((tool) => tool.name),
      ["list_x402_services", "search_x402_services", "get_service_details", "get_payment_config"],
    );
  });

  it("still answers tools/list when a cold client sends a bogus session id", async () => {
    const started = Date.now();
    const res = await mcpHandler(
      mcpRequest(
        { jsonrpc: "2.0", id: 7, method: "tools/list", params: {} },
        { "mcp-session-id": "cold-client-no-initialize", accept: "application/json, text/event-stream" },
      ),
    );
    const elapsed = Date.now() - started;
    assert.equal(res.status, 200);
    assert.ok(elapsed < 500, `session-less tools/list took ${elapsed}ms`);
    const body = await res.json();
    assert.equal(body.result.tools.length, 4);
  });

  it("rejects a standalone SSE GET immediately instead of hanging", async () => {
    const started = Date.now();
    const res = await mcpHandler(
      new Request("https://x402hub-402.netlify.app/api/mcp", {
        method: "GET",
        headers: { accept: "text/event-stream" },
      }),
    );
    const elapsed = Date.now() - started;
    assert.equal(res.status, 405);
    assert.ok(elapsed < 500, `SSE GET took ${elapsed}ms`);
  });
});
