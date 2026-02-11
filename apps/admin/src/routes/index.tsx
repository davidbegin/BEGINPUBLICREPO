import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchAnalyticsOverview,
  triggerAnalyticsBackfill,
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

  const backfill = useMutation({
    mutationFn: () => triggerAnalyticsBackfill(),
    onSuccess: () => {
      // Refetch overview after backfill completes
      queryClient.invalidateQueries({
        queryKey: ["admin", "analytics", "overview"],
      });
    },
  });

  return (
    <>
      <div className="page-header">
        <h2 className="page-title">Dashboard</h2>
      </div>

      {error ? <div className="error-banner">{error.message}</div> : null}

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

          <div
            className="page-header"
            style={{
              marginTop: "2rem",
              display: "flex",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <h3 className="page-title" style={{ margin: 0 }}>
              Activity Metrics
            </h3>
            <button
              className="btn btn--sm"
              disabled={backfill.isPending}
              onClick={() => backfill.mutate()}
              title="Backfill AE data from existing DOs (run once)"
            >
              {backfill.isPending ? "Backfilling..." : "Backfill"}
            </button>
            {backfill.isSuccess ? (
              <span style={{ fontSize: "0.85rem", color: "#4ade80" }}>
                Done: {backfill.data.totalPosts} posts,{" "}
                {backfill.data.totalFollows} follows from{" "}
                {backfill.data.usersProcessed} users
              </span>
            ) : null}
            {backfill.isError ? (
              <span style={{ fontSize: "0.85rem", color: "#f87171" }}>
                {backfill.error.message}
              </span>
            ) : null}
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
        </>
      ) : null}
    </>
  );
}
