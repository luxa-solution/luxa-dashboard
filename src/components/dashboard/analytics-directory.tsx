'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPinned, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { SourceSummary } from '@/lib/dashboard/types';

type AnalyticsDirectoryProps = {
  title: string;
  description: string;
  items: SourceSummary[];
  emptyDescription: string;
};

const pageSize = 20;

export function AnalyticsDirectory({
  title,
  description,
  items,
  emptyDescription,
}: AnalyticsDirectoryProps) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const visibleItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return query
      ? items.filter((item) => item.label.toLocaleLowerCase().includes(query))
      : items;
  }, [items, search]);
  const pageCount = Math.max(1, Math.ceil(visibleItems.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageItems = visibleItems.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function updateSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_18px_55px_rgba(18,24,40,0.045)]">
      <div className="flex flex-col gap-4 border-b border-border px-5 py-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-primary uppercase">
            Complete distribution
          </p>
          <h2 className="mt-2 flex items-center gap-2 text-lg font-semibold tracking-[-0.02em] text-foreground">
            <MapPinned className="size-5 text-primary" /> {title}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => updateSearch(event.target.value)}
            className="pl-9"
            placeholder={`Search ${title.toLocaleLowerCase()}`}
            aria-label={`Search ${title.toLocaleLowerCase()}`}
          />
        </div>
      </div>

      <div className="divide-y divide-border">
        {pageItems.length ? (
          pageItems.map((item, index) => (
            <div
              key={item.key}
              className="grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3.5"
            >
              <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                {String((currentPage - 1) * pageSize + index + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0">
                <p
                  className="truncate text-sm font-semibold text-foreground"
                  title={item.label}
                >
                  {item.label}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.context}</p>
              </div>
              <span className="text-sm font-semibold text-foreground tabular-nums">
                {item.value.toLocaleString()}
              </span>
            </div>
          ))
        ) : (
          <div className="flex min-h-44 items-center justify-center px-5 text-center text-sm text-muted-foreground">
            {emptyDescription}
          </div>
        )}
      </div>

      {visibleItems.length > pageSize ? (
        <div className="flex items-center justify-between border-t border-border px-5 py-4">
          <p className="text-xs text-muted-foreground">
            Showing {(currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, visibleItems.length)} of{' '}
            {visibleItems.length.toLocaleString()}
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={currentPage <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              <ChevronLeft /> Previous
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={currentPage >= pageCount}
              onClick={() => setPage((value) => value + 1)}
            >
              Next <ChevronRight />
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
