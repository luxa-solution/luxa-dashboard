import 'server-only';

import { getAdminUser } from '@/lib/auth/admin';
import { getSupabaseAdminClient } from '@/lib/supabase/admin';

import type { CampaignRange } from './types';
import { registrationFilters, webinarSource } from './webinar';

export async function readRegistrations(
  range: CampaignRange,
  page?: string,
  consent?: string,
) {
  if (!(await getAdminUser())) throw new Error('Administrator access required.');
  const filters = registrationFilters(range, page, consent);
  let query = getSupabaseAdminClient()
    .from('webinar_registrations')
    .select(
      'id,name,email,locale,registered_at,marketing_consent,company_name,company_role',
      { count: 'exact' },
    )
    .eq('source', webinarSource);
  if (filters.since) query = query.gte('registered_at', filters.since);
  if (filters.consent !== 'all')
    query = query.eq('marketing_consent', filters.consent === 'yes');
  const { data, error, count } = await query
    .order('registered_at', { ascending: false })
    .order('id', { ascending: false })
    .range(filters.from, filters.to);
  if (error || count === null) return null;
  return { rows: data, count, filters };
}
