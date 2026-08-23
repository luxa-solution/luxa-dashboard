import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  deleteWorkspaceFeedback: vi.fn(),
  requirePermission: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));

vi.mock('@/lib/auth/workspace', () => ({
  requirePermission: mocks.requirePermission,
}));

vi.mock('@/lib/feedback/repository', () => ({
  deleteWorkspaceFeedback: mocks.deleteWorkspaceFeedback,
  insertWorkspaceFeedback: vi.fn(),
  updateWorkspaceFeedback: vi.fn(),
}));

vi.mock('@/lib/feedback/types', () => ({
  feedbackCategories: ['bug', 'feature'],
  feedbackImpacts: ['blocking', 'slowing_work', 'improvement', 'idea'],
  feedbackStatuses: ['new', 'reviewing', 'planned', 'resolved', 'closed'],
}));

import { deleteFeedback } from './actions';

function deletionForm(id: string) {
  const formData = new FormData();
  formData.set('feedbackId', id);
  return formData;
}

describe('feedback deletion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requirePermission.mockResolvedValue({ id: 'admin-user-id' });
  });

  it('rejects an invalid feedback identifier', async () => {
    const result = await deleteFeedback({ message: '' }, deletionForm('invalid'));

    expect(mocks.requirePermission).toHaveBeenCalledWith('feedback.manage');
    expect(mocks.deleteWorkspaceFeedback).not.toHaveBeenCalled();
    expect(result).toEqual({ message: 'Choose a valid feedback item.' });
  });

  it('deletes feedback and revalidates the workspace list', async () => {
    const id = '5882a8f5-563f-42f0-8d8d-470f8b73e29f';
    mocks.deleteWorkspaceFeedback.mockResolvedValue(true);

    const result = await deleteFeedback({ message: '' }, deletionForm(id));

    expect(mocks.deleteWorkspaceFeedback).toHaveBeenCalledWith(id);
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/dashboard/feedback');
    expect(result).toEqual({ message: 'Feedback deleted.', success: true });
  });

  it('does not revalidate when the feedback item no longer exists', async () => {
    const id = '5882a8f5-563f-42f0-8d8d-470f8b73e29f';
    mocks.deleteWorkspaceFeedback.mockResolvedValue(false);

    const result = await deleteFeedback({ message: '' }, deletionForm(id));

    expect(mocks.revalidatePath).not.toHaveBeenCalled();
    expect(result).toEqual({ message: 'That feedback item no longer exists.' });
  });
});
