-- T-220: Town rules update
-- 1. Relocation voucher (搬家券) price updated from 80 to 200 coins/points.
-- 2. Remove ineffective member decoration item (vip_pack) from town_buy.
-- 3. Enforce VIP estate (vip_prime) members-only on both town_claim_plot and town_move_plot,
--    while keeping first-time move-in to normal plots completely free (0 threshold).

CREATE OR REPLACE FUNCTION public.town_buy(p_item text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_price integer;
  v_points integer;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'login_required');
  END IF;

  v_price := CASE p_item
    WHEN 'voucher' THEN 200
    WHEN 'seeds' THEN 20
    WHEN 'furniture' THEN 40
    ELSE NULL
  END;
  IF v_price IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unknown_item');
  END IF;

  SELECT points INTO v_points FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF COALESCE(v_points, 0) < v_price THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_enough_points');
  END IF;

  UPDATE public.profiles SET points = points - v_price WHERE id = v_uid;
  INSERT INTO public.town_wallets (user_id) VALUES (v_uid) ON CONFLICT (user_id) DO NOTHING;

  IF p_item = 'voucher' THEN
    UPDATE public.town_wallets SET relocation_vouchers = relocation_vouchers + 1, updated_at = now() WHERE user_id = v_uid;
  ELSE
    INSERT INTO public.town_inventory (user_id, item_key, qty, vip_only)
    VALUES (v_uid, p_item, 1, false)
    ON CONFLICT (user_id, item_key) DO UPDATE SET qty = public.town_inventory.qty + 1;
  END IF;

  RETURN jsonb_build_object('ok', true, 'points', v_points - v_price, 'item', p_item);
END;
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
