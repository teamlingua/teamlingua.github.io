-- T231: 海景湾 #1–#4 全部 VIP；海#1 为年费 VIP（SVIP）专用地块
CREATE OR REPLACE FUNCTION public.town_is_vip_prime(p_plot_no integer)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
AS $function$
  SELECT p_plot_no IN (1, 2, 3, 4, 23, 24);
$function$;

CREATE OR REPLACE FUNCTION public.town_is_annual_member()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.active_member_tiers() t
     where t.user_id = (select auth.uid()) and t.period = 'y'
  );
$function$;

CREATE OR REPLACE FUNCTION public.town_claim_plot(p_district_no integer, p_plot_no integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_id uuid;
  v_member boolean := false;
  v_is_vip_plot boolean := false;
  v_row public.town_plots%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'login_required');
  END IF;
  IF EXISTS (SELECT 1 FROM public.town_plots WHERE owner_id = v_uid) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_has_plot');
  END IF;

  v_id := public.town_ensure_district(GREATEST(1, COALESCE(p_district_no, 1)));
  IF NOT EXISTS (SELECT 1 FROM public.town_districts WHERE id = v_id AND is_open) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'district_closed');
  END IF;

  SELECT COALESCE(public.is_member(), false) INTO v_member;
  SELECT COALESCE(vip_prime, false) INTO v_is_vip_plot
    FROM public.town_plots
   WHERE district_id = v_id AND plot_no = p_plot_no;

  IF (public.town_is_vip_prime(p_plot_no) OR COALESCE(v_is_vip_plot, false)) AND NOT v_member THEN
    RETURN jsonb_build_object('ok', false, 'error', 'vip_required');
  END IF;

  IF p_plot_no = 1 AND NOT COALESCE(public.town_is_annual_member(), false) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'annual_vip_only');
  END IF;

  UPDATE public.town_plots
     SET owner_id = v_uid, claimed_at = now()
   WHERE district_id = v_id
     AND plot_no = p_plot_no
     AND owner_id IS NULL
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'plot_taken');
  END IF;

  RETURN jsonb_build_object('ok', true, 'plot', to_jsonb(v_row));
EXCEPTION
  WHEN unique_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', 'plot_taken');
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_move_plot(p_district_no integer, p_plot_no integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_member boolean := false;
  v_is_vip_plot boolean := false;
  v_old public.town_plots%ROWTYPE;
  v_id uuid;
  v_row public.town_plots%ROWTYPE;
  v_vouchers integer := 0;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'login_required');
  END IF;

  SELECT * INTO v_old FROM public.town_plots WHERE owner_id = v_uid;
  IF v_old.id IS NULL THEN
    RETURN public.town_claim_plot(p_district_no, p_plot_no);
  END IF;

  IF v_old.plot_no = p_plot_no AND EXISTS (
    SELECT 1 FROM public.town_districts d
    WHERE d.id = v_old.district_id AND d.district_no = GREATEST(1, COALESCE(p_district_no, 1))
  ) THEN
    RETURN jsonb_build_object('ok', true, 'plot', to_jsonb(v_old), 'unchanged', true);
  END IF;

  v_id := public.town_ensure_district(GREATEST(1, COALESCE(p_district_no, 1)));
  IF NOT EXISTS (SELECT 1 FROM public.town_districts WHERE id = v_id AND is_open) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'district_closed');
  END IF;

  SELECT COALESCE(public.is_member(), false) INTO v_member;
  SELECT COALESCE(vip_prime, false) INTO v_is_vip_plot
    FROM public.town_plots
   WHERE district_id = v_id AND plot_no = p_plot_no;

  IF (public.town_is_vip_prime(p_plot_no) OR COALESCE(v_is_vip_plot, false)) AND NOT v_member THEN
    RETURN jsonb_build_object('ok', false, 'error', 'vip_required');
  END IF;

  IF p_plot_no = 1 AND NOT COALESCE(public.town_is_annual_member(), false) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'annual_vip_only');
  END IF;

  IF NOT v_member THEN
    SELECT relocation_vouchers INTO v_vouchers FROM public.town_wallets WHERE user_id = v_uid;
    IF COALESCE(v_vouchers, 0) < 1 THEN
      RETURN jsonb_build_object('ok', false, 'error', 'need_voucher');
    END IF;
  END IF;

  UPDATE public.town_plots SET owner_id = NULL, claimed_at = NULL WHERE id = v_old.id;

  UPDATE public.town_plots
     SET owner_id = v_uid, claimed_at = now(), house_style = v_old.house_style
   WHERE district_id = v_id AND plot_no = p_plot_no AND owner_id IS NULL
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    UPDATE public.town_plots
       SET owner_id = v_uid, claimed_at = v_old.claimed_at, house_style = v_old.house_style
     WHERE id = v_old.id;
    RETURN jsonb_build_object('ok', false, 'error', 'plot_taken');
  END IF;

  IF NOT v_member THEN
    UPDATE public.town_wallets
       SET relocation_vouchers = relocation_vouchers - 1, updated_at = now()
     WHERE user_id = v_uid;
  END IF;

  RETURN jsonb_build_object('ok', true, 'plot', to_jsonb(v_row));
EXCEPTION
  WHEN unique_violation THEN
    UPDATE public.town_plots
       SET owner_id = v_uid, claimed_at = COALESCE(v_old.claimed_at, now()), house_style = v_old.house_style
     WHERE id = v_old.id AND owner_id IS NULL;
    RETURN jsonb_build_object('ok', false, 'error', 'plot_taken');
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_auto_claim()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_member boolean := false;
  v_annual boolean := false;
  v_no integer;
  v_plot integer;
  v_id uuid;
  v_row public.town_plots%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'login_required');
  END IF;
  IF EXISTS (SELECT 1 FROM public.town_plots WHERE owner_id = v_uid) THEN
    SELECT * INTO v_row FROM public.town_plots WHERE owner_id = v_uid;
    RETURN jsonb_build_object('ok', true, 'plot', to_jsonb(v_row));
  END IF;

  SELECT COALESCE(public.is_member(), false) INTO v_member;
  SELECT COALESCE(public.town_is_annual_member(), false) INTO v_annual;

  FOR v_no IN SELECT district_no FROM public.town_districts WHERE is_open ORDER BY district_no LOOP
    v_id := public.town_ensure_district(v_no);
    SELECT p.plot_no INTO v_plot
      FROM public.town_plots p
     WHERE p.district_id = v_id
       AND p.owner_id IS NULL
       AND (v_member OR NOT p.vip_prime)
       AND (v_annual OR p.plot_no <> 1)
     ORDER BY
       CASE WHEN EXISTS (
         SELECT 1 FROM public.town_plots n
          WHERE n.district_id = p.district_id
            AND n.owner_id IS NOT NULL
            AND abs(n.plot_no - p.plot_no) = 1
       ) THEN 0 ELSE 1 END,
       p.plot_no
     LIMIT 1;
    IF v_plot IS NOT NULL THEN
      RETURN public.town_claim_plot(v_no, v_plot);
    END IF;
  END LOOP;

  RETURN jsonb_build_object('ok', false, 'error', 'district_full');
END;
$function$;

UPDATE public.town_plots SET vip_prime = public.town_is_vip_prime(plot_no);
