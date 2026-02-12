import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchDashboardOverview } from "~/server-fns/dashboard";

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
        queryKey: ["admin", "dashboard", "overview"],
        queryFn: () => fetchDashboardOverview(),
    });

    return (
        <>
            <div className="page-header">
                <h2 className="page-title">Dashboard</h2>
            </div>

            {error ? <div className="error-banner">{error.message}</div> : null}

            {isLoading ? (
                <div className="loader">Loading...</div>
            ) : data ? (
                <div className="grid-stats">
                    <div className="card card--stat">
                        <span className="card__label">Total Users!</span>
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
            ) : null}
        </>
    );
}
