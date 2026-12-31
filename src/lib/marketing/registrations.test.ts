import { beforeEach, describe, expect, it, vi } from 'vitest';

import { readRegistrations } from './registrations';

const mock = vi.hoisted(() => ({
  admin: vi.fn(),
  from: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth/admin', () => ({ getAdminUser: mock.admin }));
vi.mock('@/lib/supabase/admin', () => ({
  getSupabaseAdminClient: () => ({ from: mock.from }),
}));

describe('webinar registration access', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('denies access before contacting Supabase when the user is not an administrator', async () => {
    mock.admin.mockResolvedValue(null);
    await expect(readRegistrations('lifetime')).rejects.toThrow(
      'Administrator access required',
    );
    expect(mock.from).not.toHaveBeenCalled();
  });

  it('reads only the requested event and consent group with stable pagination', async () => {
    const query = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      gte: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      range: vi
        .fn()
        .mockResolvedValueOnce({ data: [], count: 0, error: null })
        .mockResolvedValueOnce({
          data: null,
          error: { code: 'unavailable' },
          count: null,
        }),
    };
    mock.admin.mockResolvedValue({ role: 'admin' });
    mock.from.mockReturnValue(query);
    const result = await readRegistrations('30d', '2', 'no');
    expect(mock.from).toHaveBeenCalledWith('webinar_registrations');
    expect(query.eq).toHaveBeenCalledWith('source', 'webinar-2027-01-15');
    expect(query.eq).toHaveBeenCalledWith('marketing_consent', false);
    expect(query.gte).toHaveBeenCalledWith('registered_at', expect.any(String));
    expect(query.order).toHaveBeenLastCalledWith('id', { ascending: false });
    expect(query.range).toHaveBeenCalledWith(25, 49);
    expect(result?.count).toBe(0);
    expect(await readRegistrations('lifetime')).toBeNull();
  });
});
