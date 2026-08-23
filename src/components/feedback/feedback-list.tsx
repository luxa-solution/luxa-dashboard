import { Bug, CalendarClock, Lightbulb, UserRound } from 'lucide-react';

import { FeedbackDeleteButton } from '@/components/feedback/feedback-delete-button';
import { FeedbackTriageForm } from '@/components/feedback/feedback-triage-form';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { FeedbackItem } from '@/lib/feedback/types';
import {
  feedbackCategoryLabels,
  feedbackImpactLabels,
  feedbackStatusLabels,
} from '@/lib/feedback/types';

const statusVariants = {
  new: 'default',
  reviewing: 'warm',
  planned: 'violet',
  resolved: 'teal',
  closed: 'secondary',
} as const;

function formatSubmittedAt(value: string) {
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function FeedbackAdminControls({
  item,
  idSuffix,
}: {
  item: FeedbackItem;
  idSuffix: string;
}) {
  return (
    <div className="grid gap-3">
      <FeedbackTriageForm item={item} idSuffix={idSuffix} />
      <div className="border-t border-border pt-3">
        <FeedbackDeleteButton feedbackId={item.id} feedbackTitle={item.title} />
      </div>
    </div>
  );
}

export function FeedbackList({
  items,
  canManage,
}: {
  items: FeedbackItem[];
  canManage: boolean;
}) {
  if (!items.length) {
    return (
      <div className="rounded-lg border border-dashed border-border px-6 py-12 text-center">
        <p className="text-sm font-semibold text-foreground">No feedback yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          New submissions will appear here with their review status.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-hidden rounded-lg border border-border bg-background lg:block">
        <Table>
          <TableHeader className="bg-muted/25">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[38%]">Feedback</TableHead>
              <TableHead>Type and impact</TableHead>
              <TableHead>Submitted by</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Received</TableHead>
            </TableRow>
          </TableHeader>
          {items.map((item) => {
            const CategoryIcon = item.category === 'bug' ? Bug : Lightbulb;

            return (
              <TableBody key={item.id} className="border-b border-border last:border-b-0">
                <TableRow className="align-top">
                  <TableCell>
                    <p className="font-semibold text-foreground">{item.title}</p>
                    <p className="mt-1.5 max-w-2xl text-xs leading-5 whitespace-pre-wrap text-muted-foreground">
                      {item.description}
                    </p>
                    {item.expectedOutcome ? (
                      <p className="mt-2 max-w-2xl text-xs leading-5 text-muted-foreground">
                        <span className="font-semibold text-foreground">
                          Expected result:
                        </span>{' '}
                        {item.expectedOutcome}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-2">
                      <Badge variant={item.category === 'bug' ? 'destructive' : 'violet'}>
                        <CategoryIcon className="mr-1 size-3.5" aria-hidden="true" />
                        {feedbackCategoryLabels[item.category]}
                      </Badge>
                      <span className="text-xs font-medium text-muted-foreground">
                        {feedbackImpactLabels[item.impact]}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="max-w-48 truncate text-sm font-medium text-foreground">
                      {item.submitterName}
                    </p>
                    <p className="mt-1 max-w-48 truncate text-xs text-muted-foreground">
                      {item.submitterEmail}
                    </p>
                    {item.pagePath ? (
                      <p
                        className="mt-2 max-w-48 truncate text-[0.6875rem] text-muted-foreground"
                        title={item.pagePath}
                      >
                        {item.pagePath}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariants[item.status]}>
                      {feedbackStatusLabels[item.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    <time dateTime={item.createdAt}>
                      {formatSubmittedAt(item.createdAt)}
                    </time>
                  </TableCell>
                </TableRow>
                {canManage ? (
                  <TableRow className="bg-muted/15 hover:bg-muted/20">
                    <TableCell colSpan={5} className="px-5 py-4">
                      <FeedbackAdminControls item={item} idSuffix="desktop" />
                    </TableCell>
                  </TableRow>
                ) : item.adminNote ? (
                  <TableRow className="bg-muted/15 hover:bg-muted/20">
                    <TableCell colSpan={5} className="px-5 py-3">
                      <p className="text-xs font-semibold text-foreground">
                        Admin update
                      </p>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {item.adminNote}
                      </p>
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            );
          })}
        </Table>
      </div>

      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-background lg:hidden">
        {items.map((item) => {
          const CategoryIcon = item.category === 'bug' ? Bug : Lightbulb;

          return (
            <article key={item.id} className="p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={item.category === 'bug' ? 'destructive' : 'violet'}>
                      <CategoryIcon className="mr-1 size-3.5" aria-hidden="true" />
                      {feedbackCategoryLabels[item.category]}
                    </Badge>
                    <Badge variant={statusVariants[item.status]}>
                      {feedbackStatusLabels[item.status]}
                    </Badge>
                    <span className="text-xs font-medium text-muted-foreground">
                      {feedbackImpactLabels[item.impact]}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 whitespace-pre-wrap text-muted-foreground">
                    {item.description}
                  </p>
                  {item.expectedOutcome ? (
                    <div className="mt-4 border-l-2 border-primary/40 pl-4">
                      <p className="text-xs font-semibold text-foreground">
                        Expected result
                      </p>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        {item.expectedOutcome}
                      </p>
                    </div>
                  ) : null}
                </div>
                <dl className="grid shrink-0 gap-2 text-xs text-muted-foreground sm:w-56">
                  <div className="flex items-center gap-2">
                    <UserRound className="size-3.5" aria-hidden="true" />
                    <span className="truncate">{item.submitterName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CalendarClock className="size-3.5" aria-hidden="true" />
                    <time dateTime={item.createdAt}>
                      {formatSubmittedAt(item.createdAt)}
                    </time>
                  </div>
                  {item.pagePath ? (
                    <div className="truncate text-[0.6875rem]" title={item.pagePath}>
                      {item.pagePath}
                    </div>
                  ) : null}
                </dl>
              </div>
              {item.adminNote && !canManage ? (
                <div className="mt-4 rounded-md bg-muted/40 p-4">
                  <p className="text-xs font-semibold text-foreground">Admin update</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {item.adminNote}
                  </p>
                </div>
              ) : null}
              {canManage ? (
                <div className="mt-4">
                  <FeedbackAdminControls item={item} idSuffix="mobile" />
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </>
  );
}
