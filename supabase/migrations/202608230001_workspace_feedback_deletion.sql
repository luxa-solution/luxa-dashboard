begin;

grant delete on table public.workspace_feedback to service_role;

comment on table public.workspace_feedback is
  'Sales workspace feedback managed by administrators, including permanent deletion of obsolete or inappropriate submissions.';

commit;
