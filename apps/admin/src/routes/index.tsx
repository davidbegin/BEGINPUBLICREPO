import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchAnalyticsOverview } from "~/server-fns/analytics";

export const Route = createFileRoute("/")({
  component: Dashboard,
  errorComponent: ({ error }) => (
    <div className="error-banner">
      Failed to load dashboard: {error.message}
    </div>
  ),
});

function Dashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "analytics", "overview"],
    queryFn: () => fetchAnalyticsOverview(),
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
    </>
  );
}
