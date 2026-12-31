import type { CampaignRange } from './types';

// The public form writes this immutable event key into webinar_registrations.source.
export const webinarSource = 'webinar-2027-01-15';
export const webinarUrl = 'https://www.luxasolution.com/webinar';
export const registrationPageSize = 25;

export function registrationFilters(
  range: CampaignRange,
  page?: string,
  consent?: string,
) {
  const number = Number(page);
  const current =
    Number.isSafeInteger(number) && number > 0 && number <= 1_000_000 ? number : 1;
  const from = (current - 1) * registrationPageSize;
  const days = range === 'lifetime' ? null : { '7d': 7, '30d': 30, '90d': 90 }[range];
  return {
    page: current,
    from,
    to: from + registrationPageSize - 1,
    since: days === null ? null : new Date(Date.now() - days * 86_400_000).toISOString(),
    consent: consent === 'yes' || consent === 'no' ? consent : 'all',
  };
}
