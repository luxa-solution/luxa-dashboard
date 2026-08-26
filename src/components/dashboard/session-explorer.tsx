'use client';

import { type FormEvent, useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Globe2,
  ListTree,
  Monitor,
  Search,
  UserRound,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type {
  AnalyticsSession,
  AnalyticsSessionDetail,
  AnalyticsSessionPage,
  DateRangeKey,
} from '@/lib/dashboard/types';

type SessionExplorerProps = {
  dateRange: DateRangeKey;
};

type SessionFilters = {
  device: string;
  region: string;
  sort: 'lastAt' | 'views' | 'events' | 'visits';
};

type SessionsResponse = { data: AnalyticsSessionPage };
type SessionDetailResponse = { data: AnalyticsSessionDetail };

const defaultSessionFilters: SessionFilters = {
  device: '',
  region: '',
  sort: 'lastAt',
};

const dateFormatter = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function formatDuration(seconds: number) {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3_600) return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;

  return `${Math.floor(seconds / 3_600)}h ${Math.floor((seconds % 3_600) / 60)}m`;
}

function location(session: AnalyticsSession) {
  return (
    [session.city, session.region, session.country]
      .filter((item) => item && !item.startsWith('Unknown'))
      .join(', ') || 'Location unavailable'
  );
}

function sessionSlug(sessionId: string) {
  const compactId = sessionId.replaceAll('-', '').toUpperCase();

  return `Session ${compactId.slice(0, 4)}-${compactId.slice(4, 8)}`;
}

function sessionSearchUrl(
  dateRange: DateRangeKey,
  page: number,
  search: string,
  filters: SessionFilters,
) {
  const params = new URLSearchParams({ range: dateRange, page: String(page) });

  if (search) params.set('search', search);
  if (filters.device) params.set('device', filters.device);
  if (filters.region) params.set('region', filters.region);
  params.set('sort', filters.sort);

  return `/api/dashboard/analytics/sessions?${params}`;
}

export function SessionExplorer({ dateRange }: SessionExplorerProps) {
  const [sessionPage, setSessionPage] = useState<AnalyticsSessionPage | null>(null);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [filters, setFilters] = useState<SessionFilters>(defaultSessionFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<SessionFilters>(defaultSessionFilters);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<AnalyticsSession | null>(null);
  const [detail, setDetail] = useState<AnalyticsSessionDetail | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  const totalPages = Math.max(
    1,
    Math.ceil((sessionPage?.count ?? 0) / (sessionPage?.pageSize ?? 20)),
  );

  const requestPage = useCallback(
    async function requestPage(
      page: number,
      nextSearch: string,
      nextFilters: SessionFilters,
    ) {
      const response = await fetch(
        sessionSearchUrl(dateRange, page, nextSearch, nextFilters),
        { cache: 'no-store' },
      );
      const payload = (await response.json()) as SessionsResponse | { error?: string };

      if (!response.ok || !('data' in payload)) {
        throw new Error('error' in payload ? payload.error : 'Unable to load sessions');
      }

      return payload.data;
    },
    [dateRange],
  );

  async function loadPage(page: number, nextSearch: string, nextFilters: SessionFilters) {
    setIsLoading(true);
    setError('');

    try {
      setSessionPage(await requestPage(page, nextSearch, nextFilters));
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : 'Unable to load sessions',
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    void requestPage(1, '', defaultSessionFilters)
      .then((data) => {
        if (!cancelled) setSessionPage(data);
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(
            loadError instanceof Error ? loadError.message : 'Unable to load sessions',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [requestPage]);

  async function openSession(session: AnalyticsSession) {
    setSelected(session);
    setDetail(null);
    setIsLoadingDetail(true);

    try {
      const params = new URLSearchParams({ range: dateRange, sessionId: session.id });
      const response = await fetch(`/api/dashboard/analytics/sessions?${params}`, {
        cache: 'no-store',
      });
      const payload = (await response.json()) as
        SessionDetailResponse | { error?: string };

      if (!response.ok || !('data' in payload)) {
        throw new Error(
          'error' in payload ? payload.error : 'Unable to load session detail',
        );
      }

      setDetail(payload.data);
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : 'Unable to load session detail',
      );
    } finally {
      setIsLoadingDetail(false);
    }
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextSearch = search.trim();

    setAppliedSearch(nextSearch);
    setAppliedFilters(filters);
    void loadPage(1, nextSearch, filters);
  }

  const activity = detail?.activity
    .slice()
    .sort((first, second) => first.createdAt.localeCompare(second.createdAt));

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_18px_55px_rgba(18,24,40,0.045)]">
      <div className="flex flex-col gap-5 border-b border-border px-5 py-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-primary uppercase">
            Session explorer
          </p>
          <h2 className="mt-2 text-lg font-semibold tracking-[-0.02em] text-foreground">
            Anonymous visitor journeys
          </h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
            Open any session to inspect its device and location context alongside the
            pages and controlled events it produced.
          </p>
        </div>
        <form
          className="grid w-full gap-2 sm:grid-cols-2 lg:max-w-3xl lg:grid-cols-[minmax(170px,1fr)_130px_minmax(140px,0.8fr)_150px_80px]"
          onSubmit={handleSearch}
        >
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
              placeholder="Search sessions"
              aria-label="Search anonymous sessions"
            />
          </div>
          <select
            value={filters.device}
            onChange={(event) =>
              setFilters((current) => ({ ...current, device: event.target.value }))
            }
            className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground"
            aria-label="Filter sessions by device"
          >
            <option value="">All devices</option>
            <option value="desktop">Desktop</option>
            <option value="mobile">Mobile</option>
            <option value="tablet">Tablet</option>
          </select>
          <Input
            value={filters.region}
            onChange={(event) =>
              setFilters((current) => ({ ...current, region: event.target.value }))
            }
            placeholder="Region (e.g. US-NY)"
            aria-label="Filter sessions by region"
          />
          <select
            value={filters.sort}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                sort: event.target.value as SessionFilters['sort'],
              }))
            }
            className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground"
            aria-label="Sort sessions"
          >
            <option value="lastAt">Latest activity</option>
            <option value="views">Most page views</option>
            <option value="events">Most events</option>
            <option value="visits">Most visits</option>
          </select>
          <Button type="submit" variant="secondary" disabled={isLoading}>
            Apply
          </Button>
        </form>
      </div>

      {error ? (
        <div className="border-b border-destructive/20 bg-destructive/5 px-5 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Visitor</TableHead>
            <TableHead>Last activity</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Device</TableHead>
            <TableHead className="text-right">Visits</TableHead>
            <TableHead className="text-right">Views</TableHead>
            <TableHead className="text-right">Events</TableHead>
            <TableHead className="text-right">Duration</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sessionPage?.data.length ? (
            sessionPage.data.map((session) => (
              <TableRow
                key={session.id}
                className="cursor-pointer"
                onClick={() => void openSession(session)}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-primary/20 bg-primary/10 text-primary">
                      <UserRound className="size-4" aria-hidden />
                    </span>
                    <div>
                      <p className="font-semibold text-foreground">
                        {sessionSlug(session.id)}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Anonymous visitor
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <p className="font-semibold text-foreground">
                    {dateFormatter.format(new Date(session.lastAt))}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    First seen {dateFormatter.format(new Date(session.firstAt))}
                  </p>
                </TableCell>
                <TableCell>
                  <div className="flex items-start gap-2">
                    <Globe2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <span className="max-w-48 text-sm text-foreground">
                      {location(session)}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-start gap-2">
                    <Monitor className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <span className="text-sm text-foreground">
                      {session.browser} on {session.operatingSystem}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {session.visits.toLocaleString()}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {session.views.toLocaleString()}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {session.events.toLocaleString()}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {formatDuration(session.totalTimeSeconds)}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={8}
                className="h-48 text-center text-sm text-muted-foreground"
              >
                {isLoading
                  ? 'Loading sessions…'
                  : 'No anonymous sessions matched this range.'}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="flex flex-col gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {sessionPage
            ? `${sessionPage.count.toLocaleString()} sessions in this range`
            : 'Session data unavailable'}
          {appliedSearch ? ` · filtered by “${appliedSearch}”` : ''}
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              void loadPage(
                Math.max(1, (sessionPage?.page ?? 1) - 1),
                appliedSearch,
                appliedFilters,
              )
            }
            disabled={isLoading || !sessionPage || sessionPage.page <= 1}
          >
            <ChevronLeft /> Previous
          </Button>
          <span className="min-w-20 text-center text-xs font-semibold text-muted-foreground">
            {sessionPage ? `${sessionPage.page} / ${totalPages}` : '—'}
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              void loadPage(
                Math.min(totalPages, (sessionPage?.page ?? 1) + 1),
                appliedSearch,
                appliedFilters,
              )
            }
            disabled={isLoading || !sessionPage || sessionPage.page >= totalPages}
          >
            Next <ChevronRight />
          </Button>
        </div>
      </div>

      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent side="right" className="max-w-2xl overflow-y-auto p-0 sm:max-w-2xl">
          <div className="border-b border-border bg-muted/20 px-6 py-6 pr-14">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full border border-primary/20 bg-primary/10 text-primary">
                <UserRound className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-primary uppercase">
                  Anonymous visitor
                </p>
                <SheetTitle className="mt-1 text-xl tracking-[-0.03em]">
                  {selected ? sessionSlug(selected.id) : 'Session detail'}
                </SheetTitle>
              </div>
            </div>
            <SheetDescription className="mt-4 max-w-lg">
              {selected
                ? `${location(selected)} · first seen ${dateFormatter.format(new Date(selected.firstAt))}`
                : 'Anonymous Umami activity; identity and unrestricted custom properties are excluded.'}
            </SheetDescription>
          </div>
          {isLoadingDetail ? (
            <div className="p-6 text-sm text-muted-foreground">
              Loading journey detail…
            </div>
          ) : detail ? (
            <div className="space-y-7 p-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ['Visits', detail.session.visits],
                  ['Views', detail.session.views],
                  ['Events', detail.session.events],
                  ['Engaged', formatDuration(detail.session.totalTimeSeconds)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg border border-border bg-muted/25 p-3"
                  >
                    <p className="text-[0.625rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                      {label}
                    </p>
                    <p className="mt-1 text-lg font-semibold tabular-nums">{value}</p>
                  </div>
                ))}
              </div>

              <section>
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <Monitor className="size-4 text-primary" /> Session context
                </h3>
                <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                  {[
                    ['Device', detail.session.device],
                    ['Browser', detail.session.browser],
                    ['Operating system', detail.session.operatingSystem],
                    ['Screen', detail.session.screen],
                    ['Language', detail.session.language],
                    ['Hostname', detail.session.hostname || 'Unavailable'],
                  ].map(([label, value]) => (
                    <div key={label} className="border-b border-border pb-2">
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="mt-1 font-semibold text-foreground">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              {detail.properties.length ? (
                <section>
                  <h3 className="text-sm font-semibold">Allowed session properties</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {detail.properties.map((property) => (
                      <Badge key={`${property.key}-${property.value}`} variant="outline">
                        {property.key}: {property.value}
                      </Badge>
                    ))}
                  </div>
                </section>
              ) : null}

              <section>
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <ListTree className="size-4 text-primary" /> Journey timeline
                </h3>
                <ol className="mt-4 space-y-4 border-l border-border pl-5">
                  {activity?.length ? (
                    activity.map((item) => (
                      <li key={item.id} className="relative">
                        <span className="absolute top-1.5 -left-[1.85rem] size-2.5 rounded-full border-2 border-card bg-primary" />
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={item.type === 'event' ? 'teal' : 'outline'}>
                            {item.type === 'event' ? 'Event' : 'Page view'}
                          </Badge>
                          <span className="font-semibold text-foreground">
                            {item.type === 'event' ? item.eventName : item.path}
                            {item.query}
                          </span>
                        </div>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Clock3 className="size-3" />{' '}
                          {dateFormatter.format(new Date(item.createdAt))}
                          {item.referrer ? ` · from ${item.referrer}` : ''}
                        </p>
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-muted-foreground">
                      No activity records were returned for this session.
                    </li>
                  )}
                </ol>
              </section>
            </div>
          ) : (
            <div className="p-6 text-sm text-muted-foreground">
              Session detail is unavailable.
            </div>
          )}
        </SheetContent>
      </Sheet>
    </section>
  );
}
