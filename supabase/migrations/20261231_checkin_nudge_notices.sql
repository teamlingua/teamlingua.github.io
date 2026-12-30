ALTER TABLE public.ci_nudges ADD COLUMN IF NOT EXISTS read_at timestamptz;

REVOKE UPDATE ON public.ci_nudges FROM PUBLIC, anon, authenticated;
GRANT UPDATE (read_at) ON public.ci_nudges TO authenticated;

CREATE POLICY ci_nudges_mark_read_recipient ON public.ci_nudges
  FOR UPDATE TO authenticated
  USING (to_user_id = (SELECT auth.uid()))
  WITH CHECK (to_user_id = (SELECT auth.uid()) AND read_at IS NOT NULL);

CREATE INDEX IF NOT EXISTS idx_ci_nudges_unread_recipient
  ON public.ci_nudges (to_user_id, day) WHERE read_at IS NULL;

NOTIFY pgrst, 'reload schema';
