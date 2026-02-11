import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { createApiClient } from "../api-client";

const API_URL = process.env.API_URL ?? "http://localhost:8787";

function requireJwt(): string {
  const jwt = getRequestHeader("Cf-Access-Jwt-Assertion");
  if (!jwt) {
    throw new Error(
      "Missing Cf-Access-Jwt-Assertion header — is CF Access configured?",
    );
  }
  return jwt;
}

export const fetchAnalyticsOverview = createServerFn({ method: "GET" }).handler(
  async () => {
    const jwt = requireJwt();
    const client = createApiClient(API_URL, jwt);

    const res = await client.api.admin.analytics.overview.$get();
    if (!res.ok) {
      throw new Error("Failed to fetch analytics");
    }
    return res.json();
  },
);

export const triggerAnalyticsBackfill = createServerFn({
  method: "POST",
}).handler(async () => {
  const jwt = requireJwt();
  const client = createApiClient(API_URL, jwt);

  const res = await client.api.admin.analytics.backfill.$post();
  if (!res.ok) {
    throw new Error("Failed to trigger backfill");
  }
  return res.json();
});

export const fetchBackfillStatus = createServerFn({ method: "GET" }).handler(
  async () => {
    const jwt = requireJwt();
    const client = createApiClient(API_URL, jwt);

    const res = await client.api.admin.analytics.backfill.$get();
    if (!res.ok) {
      throw new Error("Failed to fetch backfill status");
    }
    return res.json();
  },
);
