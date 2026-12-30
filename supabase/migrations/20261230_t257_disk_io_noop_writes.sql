-- T-257: stop no-op writes that burn Disk IO.
-- town_ensure_district rewrote all 30 plots on every town_bootstrap / town_list_plots / claim / move call.
-- town_vip_grace rewrote the wallet on every call for members.
-- Behaviour is unchanged: rows are only skipped when the stored values already equal the new values.

CREATE OR REPLACE FUNCTION public.town_ensure_district(p_district_no integer DEFAULT 1)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_id uuid;
  v_no integer := GREATEST(1, COALESCE(p_district_no, 1));
  i integer;
BEGIN
  INSERT INTO public.town_districts (district_no, plot_capacity, is_open)
  VALUES (v_no, 30, v_no = 1)
  ON CONFLICT (district_no) DO NOTHING;

  SELECT id INTO v_id FROM public.town_districts WHERE district_no = v_no;

  FOR i IN 1..30 LOOP
    INSERT INTO public.town_plots (district_id, plot_no, zone, vip_prime)
    VALUES (v_id, i, public.town_zone_for_plot(i), public.town_is_vip_prime(i))
    ON CONFLICT (district_id, plot_no) DO UPDATE
      SET zone = EXCLUDED.zone,
          vip_prime = EXCLUDED.vip_prime
      WHERE public.town_plots.zone IS DISTINCT FROM EXCLUDED.zone
         OR public.town_plots.vip_prime IS DISTINCT FROM EXCLUDED.vip_prime;
  END LOOP;

  RETURN v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_vip_grace()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_member boolean := false;
  v_wallet public.town_wallets%ROWTYPE;
  v_plot public.town_plots%ROWTYPE;
  v_std integer;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'login_required');
  END IF;
  SELECT COALESCE(public.is_member(), false) INTO v_member;
  INSERT INTO public.town_wallets (user_id) VALUES (v_uid) ON CONFLICT (user_id) DO NOTHING;
  SELECT * INTO v_wallet FROM public.town_wallets WHERE user_id = v_uid;
  SELECT * INTO v_plot FROM public.town_plots WHERE owner_id = v_uid;

  IF v_member THEN
    UPDATE public.town_wallets
       SET vip_expired_at = NULL, vip_items_stored = false, furniture_cap = 16, updated_at = now()
     WHERE user_id = v_uid
       AND (vip_expired_at IS NOT NULL
            OR vip_items_stored IS DISTINCT FROM false
            OR furniture_cap IS DISTINCT FROM 16);
    RETURN jsonb_build_object('ok', true, 'member', true, 'grace', false);
  END IF;

  IF v_wallet.vip_expired_at IS NULL THEN
    UPDATE public.town_wallets SET vip_expired_at = now(), updated_at = now() WHERE user_id = v_uid;
    RETURN jsonb_build_object('ok', true, 'member', false, 'grace', true, 'days_left', 7);
  END IF;

  IF v_wallet.vip_expired_at > now() - interval '7 days' THEN
    RETURN jsonb_build_object('ok', true, 'member', false, 'grace', true,
      'days_left', GREATEST(0, 7 - FLOOR(EXTRACT(EPOCH FROM (now() - v_wallet.vip_expired_at)) / 86400)));
  END IF;

  IF v_plot.id IS NOT NULL AND v_plot.vip_prime THEN
    SELECT plot_no INTO v_std
      FROM public.town_plots
     WHERE district_id = v_plot.district_id AND owner_id IS NULL AND NOT vip_prime
     ORDER BY plot_no LIMIT 1;
    IF v_std IS NOT NULL THEN
      UPDATE public.town_plots SET owner_id = NULL, claimed_at = NULL WHERE id = v_plot.id;
      UPDATE public.town_plots SET owner_id = v_uid, claimed_at = now(), house_style = v_plot.house_style
       WHERE district_id = v_plot.district_id AND plot_no = v_std AND owner_id IS NULL;
    END IF;
  END IF;

  UPDATE public.town_wallets
     SET vip_items_stored = true, furniture_cap = 8, updated_at = now()
   WHERE user_id = v_uid
     AND (vip_items_stored IS DISTINCT FROM true OR furniture_cap IS DISTINCT FROM 8);

  RETURN jsonb_build_object('ok', true, 'member', false, 'grace', false, 'relocated', true);
END;
$function$;
