import { describe, expect, it } from 'vitest';

import {
  campaignChannelPresets,
  isTrackingValue,
  publicCampaignUrl,
  toTrackingSlug,
} from './tracking';
import { addCampaignMetrics, emptyCampaignMetrics } from './types';

describe('campaign tracking values', () => {
  it('never folds the active campaign count into numeric campaign metrics', () => {
    const totals = { ...emptyCampaignMetrics(), activeCampaigns: 2 };
    const metrics = { ...emptyCampaignMetrics(), redirectRequests: 3 };

    addCampaignMetrics(totals, metrics);

    expect(totals).toMatchObject({ activeCampaigns: 2, redirectRequests: 3 });
    expect(Number.isNaN(totals.activeCampaigns)).toBe(false);
  });

  it('normalizes names into stable lowercase slugs', () => {
    expect(toTrackingSlug(' Q4 Platform Audit — Education ')).toBe(
      'q4-platform-audit-education',
    );
  });

  it('rejects fragmented or unsafe values', () => {
    expect(isTrackingValue('linkedin', 100)).toBe(true);
    expect(isTrackingValue('paid_social', 100)).toBe(true);
    expect(isTrackingValue('Paid Social', 100)).toBe(false);
    expect(isTrackingValue('https://example.com', 100)).toBe(false);
  });

  it('keeps channel presets deterministic', () => {
    expect(campaignChannelPresets.google_ads).toMatchObject({
      source: 'google',
      medium: 'cpc',
    });
    expect(campaignChannelPresets.partner.configurableSource).toBe(true);
  });

  it('creates the canonical public short URL', () => {
    expect(publicCampaignUrl('abcdef123456')).toBe(
      'https://www.luxasolution.com/go/abcdef123456',
    );
  });
});
