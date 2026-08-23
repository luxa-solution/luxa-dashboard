'use client';

import { useActionState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import { useFormStatus } from 'react-dom';

import {
  deleteFeedback,
  type FeedbackTriageState,
} from '@/app/dashboard/feedback/actions';
import { Button } from '@/components/ui/button';

const initialState: FeedbackTriageState = { message: '' };

function DeleteButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" variant="destructive" size="sm" disabled={pending}>
      {pending ? (
        <Loader2 className="animate-spin" aria-hidden="true" />
      ) : (
        <Trash2 aria-hidden="true" />
      )}
      {pending ? 'Deleting' : 'Delete feedback'}
    </Button>
  );
}

export function FeedbackDeleteButton({
  feedbackId,
  feedbackTitle,
}: {
  feedbackId: string;
  feedbackTitle: string;
}) {
  const [state, formAction] = useActionState(deleteFeedback, initialState);

  return (
    <form
      action={formAction}
      className="flex flex-wrap items-center justify-between gap-3"
      onSubmit={(event) => {
        if (
          !window.confirm(
            `Delete “${feedbackTitle}”? This permanently removes the submission.`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="feedbackId" value={feedbackId} />
      <p
        className={state.success ? 'text-xs text-success' : 'text-xs text-destructive'}
        aria-live="polite"
      >
        {state.message}
      </p>
      <DeleteButton />
    </form>
  );
}
