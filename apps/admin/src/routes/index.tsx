import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, useCallback } from "react";
import {
  fetchAnalyticsOverview,
  triggerAnalyticsBackfill,
  fetchBackfillStatus,
} from "~/server-fns/analytics";

export const Route = createFileRoute("/")({
  component: Dashboard,
  errorComponent: ({ error }) => (
    <div className="error-banner">
      Failed to load dashboard: {error.message}
    </div>
  ),
});

function Dashboard() {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "analytics", "overview"],
    queryFn: () => fetchAnalyticsOverview(),
  });

  const backfillStatus = useQuery({
    queryKey: ["admin", "analytics", "backfill-status"],
    queryFn: () => fetchBackfillStatus(),
    refetchInterval: 10_000,
  });

  const [backfillLog, setBackfillLog] = useState<string[]>([]);
  const autoLoopRef = useRef(false);

  const stopBackfill = useCallback(() => {
    autoLoopRef.current = false;
  }, []);

  const backfillMutation = useMutation({
    mutationFn: () => triggerAnalyticsBackfill(),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "analytics"] });
      const ts = new Date().toLocaleTimeString();
      setBackfillLog((prev) => [
        ...prev,
        `[${ts}] processed=${result.processed} writes=${result.writes} remaining=${result.remaining}`,
      ]);
      if (result.remaining > 0 && autoLoopRef.current) {
        backfillMutation.mutate();
      } else {
        autoLoopRef.current = false;
      }
    },
    onError: (err) => {
      autoLoopRef.current = false;
      const ts = new Date().toLocaleTimeString();
      setBackfillLog((prev) => [...prev, `[${ts}] ERROR: ${err.message}`]);
    },
  });

  const startAutoBackfill = useCallback(() => {
    autoLoopRef.current = true;
    setBackfillLog([]);
    backfillMutation.mutate();
  }, [backfillMutation]);

  return (
    <>
      <div className="page-header">
        <h2 className="page-title">Dashboard</h2>
      </div>

      {error ? <div className="error-banner">{error.message}</div> : null}
      {data?.aeErrors ? (
        <div className="error-banner">
          AE query errors: {data.aeErrors.join(" | ")}
        </div>
      ) : null}

      {isLoading ? (
        <div className="loader">Loading analytics...</div>
      ) : data ? (
        <>
          <div className="grid-stats">
            <div className="card card--stat">
              <span className="card__label">Total Users</span>
              <span className="card__value">{data.totalUsers}</span>
            </div>
            <div className="card card--stat">
              <span className="card__label">Banned Users</span>
              <span className="card__value">{data.totalBannedUsers}</span>
            </div>
            <div className="card card--stat">
              <span className="card__label">New Users (15m)</span>
              <span className="card__value">{data.newUsersLast15m}</span>
            </div>
            <div className="card card--stat">
              <span className="card__label">New Users (30d)</span>
              <span className="card__value">{data.newUsersLast30d}</span>
            </div>
          </div>

          <div className="page-header" style={{ marginTop: "2rem" }}>
            <h3 className="page-title">Activity Metrics</h3>
          </div>
          <div className="grid-stats">
            <div className="card card--stat">
              <span className="card__label">Posts Created (90d)</span>
              <span className="card__value">{data.postsCreated90d ?? 0}</span>
            </div>
            <div className="card card--stat">
              <span className="card__label">Posts Created (15m)</span>
              <span className="card__value">{data.postsCreated15m ?? 0}</span>
            </div>
            <div className="card card--stat">
              <span className="card__label">Posts Deleted (90d)</span>
              <span className="card__value">{data.postsDeleted90d ?? 0}</span>
            </div>
            <div className="card card--stat">
              <span className="card__label">Net Follows (90d)</span>
              <span className="card__value">{data.followsNet90d ?? 0}</span>
            </div>
            <div className="card card--stat">
              <span className="card__label">Follows (15m)</span>
              <span className="card__value">{data.follows15m ?? 0}</span>
            </div>
          </div>

          <div className="page-header" style={{ marginTop: "2rem" }}>
            <h3 className="page-title">Engagement</h3>
          </div>
          <div className="grid-stats">
            <div className="card card--stat">
              <span className="card__label">Comments (90d)</span>
              <span className="card__value">{data.comments90d ?? 0}</span>
            </div>
            <div className="card card--stat">
              <span className="card__label">Comments (15m)</span>
              <span className="card__value">{data.comments15m ?? 0}</span>
            </div>
            <div className="card card--stat">
              <span className="card__label">Feed Views (90d)</span>
              <span className="card__value">{data.feedViews90d ?? 0}</span>
            </div>
            <div className="card card--stat">
              <span className="card__label">Feed Views (15m)</span>
              <span className="card__value">{data.feedViews15m ?? 0}</span>
            </div>
            <div className="card card--stat">
              <span className="card__label">Profile Views (90d)</span>
              <span className="card__value">{data.profileViews90d ?? 0}</span>
            </div>
            <div className="card card--stat">
              <span className="card__label">Profile Views (15m)</span>
              <span className="card__value">{data.profileViews15m ?? 0}</span>
            </div>
          </div>
        </>
      ) : null}

      <div className="page-header" style={{ marginTop: "2rem" }}>
        <h3 className="page-title">Analytics Backfill</h3>
      </div>
      <div className="card" style={{ padding: "1rem" }}>
        {backfillStatus.data ? (
          <p style={{ marginBottom: "0.75rem" }}>
            {backfillStatus.data.backfilled} / {backfillStatus.data.total} users
            backfilled ({backfillStatus.data.remaining} remaining)
          </p>
        ) : null}
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            disabled={
              backfillMutation.isPending || backfillStatus.data?.remaining === 0
            }
            onClick={startAutoBackfill}
          >
            {backfillMutation.isPending
              ? `Running... (${autoLoopRef.current ? "auto" : "single"})`
              : "Run Backfill (Auto)"}
          </button>
          {backfillMutation.isPending && autoLoopRef.current ? (
            <button
              type="button"
              className="btn btn--sm"
              style={{
                background: "#dc2626",
                color: "white",
                border: "none",
              }}
              onClick={stopBackfill}
            >
              Stop
            </button>
          ) : null}
        </div>
        {backfillLog.length > 0 ? (
          <pre
            style={{
              marginTop: "0.75rem",
              fontSize: "0.75rem",
              whiteSpace: "pre-wrap",
              maxHeight: "200px",
              overflow: "auto",
              background: "#1a1a2e",
              padding: "0.5rem",
              borderRadius: "4px",
            }}
          >
            {backfillLog.join("\n")}
          </pre>
        ) : null}
        {backfillMutation.error && !autoLoopRef.current ? (
          <div className="error-banner" style={{ marginTop: "0.5rem" }}>
            {backfillMutation.error.message}
          </div>
        ) : null}
      </div>
    </>
  );
}
