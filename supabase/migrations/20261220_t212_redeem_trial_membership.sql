-- TeamLingua T-212: 300 Coins -> 3-Day Trial Membership Exchange
-- DO NOT APPLY AUTOMATICALLY. Review & apply to production Supabase after approval.
--
-- Verified against production schema (abcwiryhsqenehhrvojs):
--   public.memberships columns: id, user_id, tier, starts_at, expires_at, source, created_at, payment_customer, plan_period
--   Constraints (all preserved unchanged):
--     memberships_tier_check:        tier IN ('ai', 'ai_plus_1', 'ai_plus_4')
--     memberships_source_check:      source IN ('wechat_manual', 'stripe', 'manual_paid', 'referral')
--     memberships_plan_period_check: plan_period IS NULL OR plan_period IN ('m', 'q', 'y')
--     memberships_period:            expires_at > starts_at
--   Trigger trg_r97_membership_paid -> private.r97_trg_membership_paid():
--     Immediately returns when NEW.source = 'referral', so inserting source = 'referral'
--     (1) will NOT generate a paid referral reward for the inviter, and
--     (2) will NOT block a future first paid subscription from awarding the referral reward.
--   public.is_member():
--     Returns true while starts_at <= now() < expires_at, then automatically expires (no auto-renew).
--
-- Business rules:
--   1. Costs 300 coins (profiles.points).
--   2. Grants 3 days of AI membership (not a full month, plan_period = NULL, no auto-renew).
--   3. Once per person per calendar month (Pacific/Auckland timezone).
--   4. Existing active members cannot exchange.

CREATE TABLE IF NOT EXISTS public.member_trial_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  redeemed_month text NOT NULL, -- format: YYYY-MM in Pacific/Auckland
  coins_spent integer NOT NULL DEFAULT 300 CHECK (coins_spent = 300),
  membership_id uuid REFERENCES public.memberships(id) ON DELETE SET NULL,
  trial_starts_at timestamptz NOT NULL DEFAULT now(),
  trial_ends_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, redeemed_month)
);

CREATE INDEX IF NOT EXISTS idx_member_trial_redemptions_user_month
  ON public.member_trial_redemptions (user_id, redeemed_month);

ALTER TABLE public.member_trial_redemptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own trial redemptions" ON public.member_trial_redemptions;
CREATE POLICY "Users can view own trial redemptions"
  ON public.member_trial_redemptions
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.redeem_trial_membership()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_now timestamptz := now();
  v_end timestamptz := v_now + interval '3 days';
  v_ym text := to_char(v_now AT TIME ZONE 'Pacific/Auckland', 'YYYY-MM');
  v_is_member boolean := false;
  v_points integer := 0;
  v_new_points integer := 0;
  v_mem_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  -- Serialize concurrent redemption attempts for the same user
  PERFORM pg_advisory_xact_lock(hashtext('redeem_trial_membership:' || v_uid::text));

  -- 1. Existing active members cannot exchange
  SELECT COALESCE(public.is_member(), false) INTO v_is_member;
  IF v_is_member THEN
    RAISE EXCEPTION 'already_member';
  END IF;

  -- 2. Once per person per calendar month (Pacific/Auckland)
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

  IF NOT FOUND OR v_points < 300 THEN
    RAISE EXCEPTION 'insufficient_coins';
  END IF;

  -- 4. Deduct 300 coins
  UPDATE public.profiles
  SET points = points - 300,
      updated_at = v_now
  WHERE id = v_uid
  RETURNING points INTO v_new_points;

  -- 5. Grant 3-day non-auto-renewing AI trial membership
  --    Uses source = 'referral' & plan_period = NULL so existing CHECK constraints
  --    stay untouched and trg_r97_membership_paid skips paid-referral reward creation.
  INSERT INTO public.memberships (user_id, tier, starts_at, expires_at, source, plan_period)
  VALUES (v_uid, 'ai', v_now, v_end, 'referral', NULL)
  RETURNING id INTO v_mem_id;

  -- 6. Record redemption (UNIQUE (user_id, redeemed_month) enforces 1/month)
  INSERT INTO public.member_trial_redemptions (
    user_id, redeemed_month, coins_spent, membership_id, trial_starts_at, trial_ends_at
  )
  VALUES (v_uid, v_ym, 300, v_mem_id, v_now, v_end);

  RETURN jsonb_build_object(
    'ok', true,
    'coins_spent', 300,
    'points', v_new_points,
    'membership_id', v_mem_id,
    'tier', 'ai',
    'trial_starts_at', v_now,
    'trial_ends_at', v_end,
    'auto_renew', false
  );
END;
$$;

REVOKE ALL ON FUNCTION public.redeem_trial_membership() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.redeem_trial_membership() TO authenticated;
