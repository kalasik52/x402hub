import { SERVICES, jsonResponse } from "./_catalog.mjs";

export default async () => jsonResponse({
  status: "ok",
  service: "x402hub-402",
  totalServices: SERVICES.length,
  timestamp: new Date().toISOString(),
});

export const config = { path: "/api/health" };
