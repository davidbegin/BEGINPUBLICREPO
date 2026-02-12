import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchUser, banUser, unbanUser } from "~/server-fns/users";

export const Route = createFileRoute("/users/$userId")({
    component: UserDetailPage,
    errorComponent: ({ error }) => (
        <div className="error-banner">Failed to load user: {error.message}</div>
    ),
});

function UserDetailPage() {
    const { userId } = Route.useParams();
    const queryClient = useQueryClient();

    const { data, isLoading, error } = useQuery({
        queryKey: ["admin", "users", userId],
        queryFn: () => fetchUser({ data: { userId } }),
    });

    const banMutation = useMutation({
        mutationFn: () => banUser({ data: { userId } }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin", "users", userId] });
            queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
        },
    });

    const unbanMutation = useMutation({
        mutationFn: () => unbanUser({ data: { userId } }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin", "users", userId] });
            queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
        },
    });

    if (isLoading) {
        return <div className="loader">Loading user...</div>;
    }

    if (error) {
        return <div className="error-banner">{error.message}</div>;
    }

    if (!data) {
        return <div className="empty">User not found.</div>;
    }

    const { user, stats } = data;

    return (
        <>
            <div className="page-header">
                <h2 className="page-title">User Detail</h2>
                <div className="actions-bar">
                    <Link to="/users" className="btn btn--ghost btn--sm">
                        Back to Users
                    </Link>
                    <Link
                        to="/users/$userId/posts"
                        params={{ userId }}
                        className="btn btn--ghost btn--sm"
                    >
                        View Posts ({stats.postCount})
                    </Link>
                    {user.handle ? (
                        <>
                            <a
                                href={`/user/${user.handle}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn--ghost btn--sm"
                            >
                                Profile
                            </a>
                            <a
                                href={`https://x.com/${user.handle}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn--ghost btn--sm"
                            >
                                @{user.handle} on X
                            </a>
                        </>
                    ) : null}
                </div>
            </div>

            {banMutation.error ? (
                <div className="error-banner">{banMutation.error.message}</div>
            ) : null}
            {unbanMutation.error ? (
                <div className="error-banner">{unbanMutation.error.message}</div>
            ) : null}

            <div className="detail-grid">
                <div className="card">
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "16px",
                            marginBottom: "16px",
                        }}
                    >
                        {user.image ? (
                            <img src={user.image} alt="" className="avatar avatar--lg" />
                        ) : (
                            <div
                                className="avatar avatar--lg"
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "22px",
                                    fontWeight: 700,
                                    color: "var(--text-muted)",
                                }}
                            >
                                {(user.name ?? "U").charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div>
                            <div
                                style={{
                                    fontSize: "16px",
                                    fontWeight: 600,
                                    color: "var(--text-primary)",
                                }}
                            >
                                {user.name}
                            </div>
                            <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                                {user.email}
                            </div>
                            {user.handle ? (
                                <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                                    @{user.handle}
                                </div>
                            ) : null}
                        </div>
                    </div>

                    <div className="detail-row">
                        <span className="detail-row__label">ID</span>
                        <span className="detail-row__value">{user.id}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-row__label">Status</span>
                        <span className="detail-row__value">
                            {user.banned ? (
                                <span className="badge badge--danger">Banned</span>
                            ) : (
                                <span className="badge badge--success">Active</span>
                            )}
                        </span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-row__label">Joined</span>
                        <span className="detail-row__value">
                            {new Date(user.createdAt).toLocaleString()}
                        </span>
                    </div>

                    <div style={{ marginTop: "16px" }}>
                        {user.banned ? (
                            <button
                                type="button"
                                className="btn btn--primary btn--sm"
                                onClick={() => {
                                    if (window.confirm(`Unban user "${user.name ?? user.id}"?`)) {
                                        unbanMutation.mutate();
                                    }
                                }}
                                disabled={unbanMutation.isPending}
                            >
                                {unbanMutation.isPending ? "Unbanning..." : "Unban User"}
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="btn btn--danger btn--sm"
                                onClick={() => {
                                    if (
                                        window.confirm(
                                            `Ban user "${user.name ?? user.id}"? This is a destructive action.`,
                                        )
                                    ) {
                                        banMutation.mutate();
                                    }
                                }}
                                disabled={banMutation.isPending}
                            >
                                {banMutation.isPending ? "Banning..." : "Ban User"}
                            </button>
                        )}
                    </div>
                </div>

                <div className="card">
                    <div className="card__label" style={{ marginBottom: "12px" }}>
                        Statistics
                    </div>
                    <div className="detail-row">
                        <span className="detail-row__label">Posts</span>
                        <span className="detail-row__value">{stats.postCount}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-row__label">Followers</span>
                        <span className="detail-row__value">{stats.followerCount}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-row__label">Following</span>
                        <span className="detail-row__value">{stats.followingCount}</span>
                    </div>
                </div>
            </div>
        </>
    );
}
