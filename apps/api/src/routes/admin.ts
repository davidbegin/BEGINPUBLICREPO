import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { cfAccessGuard } from '../middleware/cf-access';
import { handleAnalyticsBackfill } from '../handlers/admin/analytics-backfill';
import { handleAnalyticsBackfillStatus } from '../handlers/admin/analytics-backfill-status';
import { handleAnalyticsOverview } from '../handlers/admin/analytics-overview';
import { handleBanUser } from '../handlers/admin/ban-user';
import { handleDeletePost } from '../handlers/admin/delete-post';
import { handleGetPost } from '../handlers/admin/get-post';
import { handleGetUser } from '../handlers/admin/get-user';
import { handleListFormulaGroups } from '../handlers/admin/list-formula-groups';
import { handleListUserPosts } from '../handlers/admin/list-user-posts';
import { handleListUsers } from '../handlers/admin/list-users';
import { handleUnbanUser } from '../handlers/admin/unban-user';
import { handleCreateFormulaGroup } from '../handlers/admin/create-formula-group';
import { handleInviteGroupMember } from '../handlers/admin/invite-group-member';
import { handleListGroupPotentialMembers } from '../handlers/admin/list-group-potential-members';
import { handleTriggerGroupRecompute } from '../handlers/admin/trigger-group-recompute';
import { handleUpdateFormulaGroup } from '../handlers/admin/update-formula-group';

const listUsersQuery = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  search: z.string().optional().default(""),
});

const listUserPostsQuery = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

const banUserBody = z.object({
  reason: z.string().optional(),
});

const deletePostBody = z.object({
  userId: z.string().min(1),
});

export const adminApp = new Hono<{ Bindings: Env }>()
  .use("*", cfAccessGuard())
  .get("/users", zValidator("query", listUsersQuery), (c) =>
    handleListUsers(c, c.req.valid("query")),
  )
  .get("/users/:userId", (c) => handleGetUser(c))
  .post("/users/:userId/ban", zValidator("json", banUserBody), (c) =>
    handleBanUser(c),
  )
  .post("/users/:userId/unban", (c) => handleUnbanUser(c))
  .get("/users/:userId/posts", zValidator("query", listUserPostsQuery), (c) =>
    handleListUserPosts(c, c.req.valid("query")),
  )
  .get('/posts/:postId', (c) => handleGetPost(c))
  .post('/posts/:postId/delete', zValidator('json', deletePostBody), (c) =>
    handleDeletePost(c, c.req.valid('json')),
  )
  .get('/groups/formula', (c) => handleListFormulaGroups(c))
  .post('/groups/formula', (c) => handleCreateFormulaGroup(c))
  .patch('/groups/:groupId/formula', (c) => handleUpdateFormulaGroup(c))
  .get('/groups/:groupId/invitations', (c) => handleListGroupPotentialMembers(c))
  .post('/groups/:groupId/invitations', (c) => handleInviteGroupMember(c))
  .post('/groups/:groupId/recompute', (c) => handleTriggerGroupRecompute(c))
  .post('/analytics/backfill', (c) => handleAnalyticsBackfill(c))
  .get('/analytics/backfill', (c) => handleAnalyticsBackfillStatus(c))
  .get('/analytics/overview', (c) => handleAnalyticsOverview(c));
