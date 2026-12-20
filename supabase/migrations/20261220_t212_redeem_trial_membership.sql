-- TeamLingua T-212: 300 Coins -> 3-Day Trial Membership Exchange
-- DO NOT APPLY AUTOMATICALLY. Review & apply to production Supabase after launch approval.
-- Rules:
--   1. Costs 300 coins (points).
--   2. Grants 3 days of trial membership (not a full month, no auto-renew).
--   3. Once per person per calendar month (Pacific/Auckland timezone).
--   4. Existing active members cannot exchange.

CREATE TABLE IF NOT EXISTS public.member_trial_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  redeemed_month text NOT NULL, -- format: YYYY-MM in Pacific/Auckland
  coins_spent integer NOT NULL DEFAULT 300 CHECK (coins_spent = 300),
  trial_starts_at timestamptz NOT NULL DEFAULT now(),
  trial_ends_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, redeemed_month)
);

ALTER TABLE public.member_trial_redemptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own trial redemptions" ON public.member_trial_redemptions;
CREATE POLICY "Users can view own trial redemptions"
  ON public.member_trial_redemptions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Atomic RPC: redeem_trial_membership()
-- Note: Adapt column/table names (profiles.points, memberships.expires_at) if your production
-- schema uses slightly different names before applying.
CREATE OR REPLACE FUNCTION public.redeem_trial_membership()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_ym text := to_char(now() AT TIME ZONE 'Pacific/Auckland', 'YYYY-MM');
  v_is_member boolean := false;
  v_points integer := 0;
  v_end timestamptz := now() + interval '3 days';
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  -- 1. Existing active members cannot exchange
  SELECT COALESCE(public.is_member(), false) INTO v_is_member;
  IF v_is_member THEN
    RAISE EXCEPTION 'already_member';
  END IF;

  -- 2. Once per person per calendar month
  IF EXISTS (
    SELECT 1 FROM public.member_trial_redemptions
    WHERE user_id = v_uid AND redeemed_month = v_ym
  ) THEN
    RAISE EXCEPTION 'already_redeemed_this_month';
  END IF;

  -- 3. Lock profile row and verify >= 300 coins
  SELECT COALESCE(points, 0) INTO v_points
  FROM public.profiles
  WHERE id = v_uid
  FOR UPDATE;

  IF v_points < 300 THEN
    RAISE EXCEPTION 'insufficient_coins';
  END IF;

  -- 4. Deduct 300 coins
  UPDATE public.profiles
  SET points = points - 300
  WHERE id = v_uid;

  -- 5. Record redemption (enforces 1/month uniqueness)
  INSERT INTO public.member_trial_redemptions (user_id, redeemed_month, coins_spent, trial_starts_at, trial_ends_at)
  VALUES (v_uid, v_ym, 300, now(), v_end);

  -- 6. Grant 3-day non-auto-renewing trial membership
  INSERT INTO public.memberships (user_id, plan, status, current_period_end, auto_renew)
  VALUES (v_uid, 'trial_3d_coins', 'active', v_end, false)
  ON CONFLICT (user_id) DO UPDATE
    SET plan = 'trial_3d_coins',
        status = 'active',
        current_period_end = EXCLUDED.current_period_end,
        auto_renew = false;

  RETURN jsonb_build_object(
    'ok', true,
    'coins_spent', 300,
    'trial_ends_at', v_end,
    'auto_renew', false
  );
END;
$$;

REVOKE ALL ON FUNCTION public.redeem_trial_membership() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.redeem_trial_membership() TO authenticated;
