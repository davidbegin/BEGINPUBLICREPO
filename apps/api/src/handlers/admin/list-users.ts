import { drizzle } from "drizzle-orm/d1";
import { sql, like, or, count, eq } from "drizzle-orm";
import { user, xHandleMap } from "../../db/schema";
import type { AdminContext } from "../../types/admin-context";

interface ListUsersQuery {
  page: number;
  limit: number;
  search: string;
}

export async function handleListUsers(c: AdminContext, query: ListUsersQuery) {
  const { page, limit, search } = query;
  const offset = (page - 1) * limit;
  const db = drizzle(c.env.DB);

  const searchFilter =
    search.length > 0
      ? or(like(user.name, `%${search}%`), like(user.email, `%${search}%`))
      : undefined;

  const [users, totalResult] = await Promise.all([
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        banned: user.banned,
        createdAt: user.createdAt,
        handle: xHandleMap.handle,
      })
      .from(user)
      .leftJoin(xHandleMap, eq(user.id, xHandleMap.userId))
      .where(searchFilter)
      .orderBy(sql`${user.createdAt} desc`)
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(user).where(searchFilter),
  ]);

  return c.json({
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      image: u.image,
      banned: u.banned,
      handle: u.handle,
      createdAt: u.createdAt ? u.createdAt.getTime() : 0,
    })),
    total: totalResult[0]?.total ?? 0,
    page,
    limit,
  });
}
