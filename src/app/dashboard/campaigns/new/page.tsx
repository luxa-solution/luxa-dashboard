import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import { CampaignCreateForm } from '@/components/campaigns/campaign-create-form';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Button } from '@/components/ui/button';
import { getAdminUser } from '@/lib/auth/admin';

export default async function NewCampaignPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  if (!(await getAdminUser())) redirect('/dashboard');
  const webinar = (await searchParams).type === 'webinar';
  return (
    <>
      <DashboardHeader
        eyebrow="Campaign links / create"
        title={webinar ? 'Set up the webinar' : 'Name the demand initiative'}
        description={
          webinar
            ? 'Link the January 15 webinar to its existing registration records. You can change the campaign name later.'
            : 'The campaign groups channel links under one immutable reporting key. You can rename the display label later without fragmenting history.'
        }
        actions={
          <Button asChild variant="secondary">
            <Link href="/dashboard/campaigns">
              <ArrowLeft aria-hidden />
              Campaigns
            </Link>
          </Button>
        }
      />
      <section className="rounded-xl border border-border bg-card p-5 sm:p-7">
        <CampaignCreateForm webinar={webinar} />
      </section>
    </>
  );
}
