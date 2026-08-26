import {
  getAnalyticsFiltersFromUrl,
  getDashboardSessionDetail,
  getDashboardSessionPage,
} from '@/lib/analytics/server';
import { getAdminUser } from '@/lib/auth/admin';

export const dynamic = 'force-dynamic';

function pageNumber(value: string | null) {
  const parsed = Number.parseInt(value ?? '', 10);

  return Number.isFinite(parsed) ? Math.max(1, parsed) : 1;
}

function sessionFilter(value: string | null) {
  return value?.trim().slice(0, 80) || undefined;
}

function sessionSort(value: string | null) {
  return ['lastAt', 'firstAt', 'views', 'events', 'visits'].includes(value ?? '')
    ? (value as 'lastAt' | 'firstAt' | 'views' | 'events' | 'visits')
    : 'lastAt';
}

export async function GET(request: Request) {
  if (!(await getAdminUser())) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(request.url);
  const filters = getAnalyticsFiltersFromUrl(request.url);
  const sessionId = url.searchParams.get('sessionId');

  try {
    if (sessionId) {
      const detail = await getDashboardSessionDetail(sessionId, filters);

      if (!detail) {
        return Response.json({ error: 'Session unavailable' }, { status: 404 });
      }

      return Response.json({ data: detail });
    }

    const data = await getDashboardSessionPage(filters, {
      page: pageNumber(url.searchParams.get('page')),
      pageSize: 20,
      search: sessionFilter(url.searchParams.get('search')),
      device: sessionFilter(url.searchParams.get('device')),
      region: sessionFilter(url.searchParams.get('region')),
      orderBy: sessionSort(url.searchParams.get('sort')),
    });

    if (!data) {
      return Response.json({ error: 'Analytics unavailable' }, { status: 503 });
    }

    return Response.json({ data });
  } catch {
    return Response.json({ error: 'Unable to load session analytics' }, { status: 502 });
  }
}
