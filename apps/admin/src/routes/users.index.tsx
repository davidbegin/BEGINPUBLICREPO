import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { fetchUsers } from "~/server-fns/users";
import { useEffect, useState } from "react";

const searchSchema = z.object({
    page: z.coerce.number().optional().default(1),
    limit: z.coerce.number().optional().default(20),
    search: z.string().optional().default(""),
});

export const Route = createFileRoute("/users/")({
    validateSearch: searchSchema,
    component: UsersPage,
    errorComponent: ({ error }) => (
        <div className="error-banner">Failed to load users: {error.message}</div>
    ),
});

function UsersPage() {
    const { page, limit, search } = Route.useSearch();
    const navigate = useNavigate();
    const [searchInput, setSearchInput] = useState(search);

    // Sync local input when URL search param changes (back/forward nav)
    useEffect(() => {
        setSearchInput(search);
    }, [search]);

    const { data, isLoading, error } = useQuery({
        queryKey: ["admin", "users", { page, limit, search }],
        queryFn: () => fetchUsers({ data: { page, limit, search } }),
    });

    const totalPages = data ? Math.ceil(data.total / limit) : 0;

    function handleSearch(e: React.FormEvent) {
        e.preventDefault();
        navigate({ to: "/users", search: { page: 1, limit, search: searchInput } });
    }

    return (
        <>
            <div className="page-header">
                <h2 className="page-title">Users</h2>
                <form onSubmit={handleSearch} style={{ display: "flex", gap: "8px" }}>
                    <input
                        type="text"
                        className="input"
                        placeholder="Search by name or email..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        style={{ width: "260px" }}
                    />
                    <button type="submit" className="btn btn--ghost">
                        Search
                    </button>
                </form>
            </div>

            {error ? <div className="error-banner">{error.message}</div> : null}

            {isLoading ? (
                <div className="loader">Loading users...</div>
            ) : data ? (
                <>
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Status</th>
                                    <th>Joined</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.users.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="empty">
                                            No users found.
                                        </td>
                                    </tr>
                                ) : (
                                    data.users.map((u) => (
                                        <tr key={u.id}>
                                            <td
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "8px",
                                                }}
                                            >
                                                {u.image ? (
                                                    <img src={u.image} alt="" className="avatar" />
                                                ) : null}
                                                <div>
                                                    <span
                                                        style={{
                                                            color: "var(--text-primary)",
                                                            fontWeight: 500,
                                                        }}
                                                    >
                                                        {u.name}
                                                    </span>
                                                    {u.handle ? (
                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                gap: "6px",
                                                                fontSize: "11px",
                                                            }}
                                                        >
                                                            <a
                                                                href={`/user/${u.handle}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                style={{ color: "var(--text-muted)" }}
                                                            >
                                                                @{u.handle}
                                                            </a>
                                                            <a
                                                                href={`https://x.com/${u.handle}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                style={{ color: "var(--text-muted)" }}
                                                            >
                                                                X
                                                            </a>
                                                        </div>
                                                    ) : null}
                                                </div>
                                            </td>
                                            <td>{u.email}</td>
                                            <td>
                                                {u.banned ? (
                                                    <span className="badge badge--danger">Banned</span>
                                                ) : (
                                                    <span className="badge badge--success">Active</span>
                                                )}
                                            </td>
                                            <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                <Link
                                                    to="/users/$userId"
                                                    params={{ userId: u.id }}
                                                    className="admin-table__link"
                                                >
                                                    View
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 ? (
                        <div className="pagination">
                            <button
                                type="button"
                                className="btn btn--ghost btn--sm"
                                disabled={page <= 1}
                                onClick={() =>
                                    navigate({
                                        to: "/users",
                                        search: { page: page - 1, limit, search },
                                    })
                                }
                            >
                                Prev
                            </button>
                            <span className="pagination__info">
                                Page {page} of {totalPages}
                            </span>
                            <button
                                type="button"
                                className="btn btn--ghost btn--sm"
                                disabled={page >= totalPages}
                                onClick={() =>
                                    navigate({
                                        to: "/users",
                                        search: { page: page + 1, limit, search },
                                    })
                                }
                            >
                                Next
                            </button>
                        </div>
                    ) : null}
                </>
            ) : null}
        </>
    );
}
