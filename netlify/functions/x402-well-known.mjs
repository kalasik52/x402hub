import { CORS_HEADERS, buildX402Manifest, jsonResponse } from "./_catalog.mjs";

export default async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
  if (req.method !== "GET" && req.method !== "HEAD") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const manifest = buildX402Manifest();
  if (req.method === "HEAD") {
    return new Response(null, {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS },
    });
  }
  return jsonResponse(manifest);
};

export const config = { path: "/.well-known/x402" };
