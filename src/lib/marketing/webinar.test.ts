import { describe, expect, it, vi } from 'vitest';

import { toTrackingSlug } from './tracking';
import { registrationFilters, webinarSource, webinarUrl } from './webinar';

describe('webinar campaign', () => {
  it('keeps the registration source unchanged when creating a campaign', () => {
    expect(toTrackingSlug(webinarSource)).toBe('webinar-2027-01-15');
    expect(webinarUrl).toBe('https://www.luxasolution.com/webinar');
  });
  it('includes registrations before the campaign was created', () => {
    expect(registrationFilters('lifetime', '2', 'no')).toEqual({
      page: 2,
      from: 25,
      to: 49,
      since: null,
      consent: 'no',
    });
  });
  it.each(['NaN', '-1', '4.5', 'Infinity', '1e20', '0'])(
    'rejects invalid page %s and invalid consent filters',
    (page) => {
      expect(registrationFilters('lifetime', page, 'maybe')).toMatchObject({
        from: 0,
        to: 24,
        consent: 'all',
      });
    },
  );
  it('uses a rolling time window and keeps positive consent distinct', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2027-01-15T12:00:00Z'));
      expect(registrationFilters('7d', '1', 'yes')).toMatchObject({
        since: '2027-01-08T12:00:00.000Z',
        consent: 'yes',
      });
    } finally {
      vi.useRealTimers();
    }
  });
});
