import { createServerFn } from '@tanstack/react-start';
import { createAdminApiClient } from './admin-api';

export const fetchAnalyticsOverview = createServerFn({ method: 'GET' }).handler(async () => {
  const client = createAdminApiClient();
  const res = await client.api.admin.analytics.overview.$get();
  if (!res.ok) {
    throw new Error('Failed to fetch analytics');
  }
  return res.json();
});

export const triggerAnalyticsBackfill = createServerFn({
  method: 'POST',
}).handler(async () => {
  const client = createAdminApiClient();

  const res = await client.api.admin.analytics.backfill.$post();
  if (!res.ok) {
    throw new Error('Failed to trigger backfill');
  }
  return res.json();
});

export const fetchBackfillStatus = createServerFn({ method: 'GET' }).handler(async () => {
  const client = createAdminApiClient();
  const res = await client.api.admin.analytics.backfill.$get();
  if (!res.ok) {
    throw new Error('Failed to fetch backfill status');
  }
  return res.json();
});
