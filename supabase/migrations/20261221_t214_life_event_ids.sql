-- T-214 preview: let start_life_main_round accept the 9 real client life event ids.
-- Client (life-pano.js / life-extra.js) uses:
--   arr_taxi, arr_sim, rent_bond, rent_pay, rent_repair, rent_inspect, rent_renew, rent_moveout,
--   job_call, job_coffee, int_intro, int_ask, work_standup, work_landlord_return
-- Server previously accepted only:
--   arr_taxi, arr_sim, rent_bond, rent_leak, job_cv, job_phone, iv_intro, iv_salary,
--   work_standup, work_landlord_return
-- so rent_pay, rent_repair, rent_inspect, rent_renew, rent_moveout, job_call, job_coffee,
-- int_intro, int_ask were rejected and finishing them did not mark today's main task done.
-- Old ids are kept so nothing that still sends them breaks.
-- Not applied to production.

CREATE OR REPLACE FUNCTION public.start_life_main_round(p_event_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_today date := private.auckland_today();
  v_ev text := btrim(COALESCE(p_event_id, ''));
  v_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;
  IF v_ev NOT IN (
    -- ids already accepted
    'arr_taxi', 'arr_sim', 'rent_bond', 'rent_leak',
    'job_cv', 'job_phone', 'iv_intro', 'iv_salary',
    'work_standup', 'work_landlord_return',
    -- T-214: real client event ids
    'rent_pay', 'rent_repair', 'rent_inspect', 'rent_renew', 'rent_moveout',
    'job_call', 'job_coffee', 'int_intro', 'int_ask'
  ) THEN
    RAISE EXCEPTION 'invalid_event';
  END IF;

  INSERT INTO private.life_main_rounds (user_id, day, event_id, started_at)
  VALUES (v_uid, v_today, v_ev, now())
  RETURNING id INTO v_id;

  RETURN jsonb_build_object('ok', true, 'round_id', v_id, 'day', v_today);
END;
$$;

REVOKE ALL ON FUNCTION public.start_life_main_round(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.start_life_main_round(text) TO authenticated;
