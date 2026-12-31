import Link from 'next/link';

import { CopyLinkButton } from '@/components/campaigns/copy-link-button';
import { DashboardSection } from '@/components/dashboard/dashboard-section';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { readRegistrations } from '@/lib/marketing/registrations';
import type { CampaignRange } from '@/lib/marketing/types';
import { registrationPageSize, webinarUrl } from '@/lib/marketing/webinar';

const date = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Africa/Lagos',
});

export async function WebinarRegistrations({
  range,
  page,
  consent,
}: {
  range: CampaignRange;
  page?: string;
  consent?: string;
}) {
  const result = await readRegistrations(range, page, consent);
  const pages = result ? Math.max(1, Math.ceil(result.count / registrationPageSize)) : 1;
  const pageUrl = (n: number) =>
    `?range=${range}&consent=${result?.filters.consent}&page=${n}`;
  return (
    <DashboardSection
      eyebrow="Webinar · January 15, 2027"
      title="Registrations"
      description="Each email address has one registration for this webinar. Registration does not create a sales lead."
      actions={<CopyLinkButton value={webinarUrl} />}
    >
      <a
        href={webinarUrl}
        className="text-sm break-all text-primary underline underline-offset-4"
      >
        {webinarUrl}
      </a>
      <form method="get" className="my-5 flex flex-wrap items-end gap-3">
        <label className="grid gap-1.5 text-xs font-semibold">
          Registration date
          <select
            name="range"
            defaultValue={range}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm font-normal"
          >
            <option value="lifetime">All dates</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </label>
        <label className="grid gap-1.5 text-xs font-semibold">
          Marketing consent
          <select
            name="consent"
            defaultValue={result?.filters.consent ?? 'all'}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm font-normal"
          >
            <option value="all">All registrations</option>
            <option value="yes">Consent given</option>
            <option value="no">No consent</option>
          </select>
        </label>
        <Button type="submit" variant="secondary">
          Apply
        </Button>
      </form>
      {!result ? (
        <p role="alert">Supabase could not load registrations. Try again.</p>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-semibold">
            {result.count.toLocaleString()}{' '}
            {result.count === 1 ? 'registration' : 'registrations'}
          </p>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Webinar registrations, most recent first
              </caption>
              <thead className="bg-muted/35 text-xs text-muted-foreground">
                <tr>
                  {[
                    'Name',
                    'Email address',
                    'Company',
                    'Role',
                    'Language',
                    'Registered (WAT)',
                    'Marketing consent',
                  ].map((text) => (
                    <th className="px-4 py-3" key={text}>
                      {text}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {result.rows.map((row) => (
                  <tr key={row.id}>
                    <td className="max-w-52 px-4 py-3 wrap-anywhere" dir="auto">
                      {row.name}
                    </td>
                    <td className="max-w-72 px-4 py-3 wrap-anywhere">{row.email}</td>
                    <td className="max-w-52 px-4 py-3 wrap-anywhere" dir="auto">
                      {row.company_name ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      {row.company_role === 'owner'
                        ? 'Owner or founder'
                        : (row.company_role?.replaceAll('_', ' ') ?? '—')}
                    </td>
                    <td className="px-4 py-3">
                      {row.locale === 'ar' ? 'Arabic' : 'English'}
                    </td>
                    <td className="px-4 py-3">
                      {date.format(new Date(row.registered_at))}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={row.marketing_consent ? 'teal' : 'outline'}>
                        {row.marketing_consent ? 'Yes' : 'No'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!result.rows.length && (
              <p className="p-6 text-sm text-muted-foreground">
                No registrations match this view.
              </p>
            )}
          </div>
          {(pages > 1 || result.filters.page > 1) && (
            <nav
              aria-label="Registration pages"
              className="flex flex-wrap items-center justify-end gap-3 text-sm"
            >
              {result.filters.page > 1 && (
                <Link href={pageUrl(Math.min(pages, result.filters.page - 1))}>
                  Previous
                </Link>
              )}
              <span>
                Page {result.filters.page} of {pages}
              </span>
              {result.filters.page < pages && (
                <Link href={pageUrl(result.filters.page + 1)}>Next</Link>
              )}
            </nav>
          )}
        </div>
      )}
    </DashboardSection>
  );
}
