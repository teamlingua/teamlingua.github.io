-- T-220 follow-up: district pets for Pet Park, district-neighbor pet visits,
-- and real membership tier (m/q/y) + chatroom outfit for Town plot owners.

-- 1) town_list_plots: add owner_tier (m/q/y or null) and owner_outfit (chatroom look)
CREATE OR REPLACE FUNCTION public.town_list_plots(p_district_no integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_id uuid;
BEGIN
  v_id := public.town_ensure_district(GREATEST(1, COALESCE(p_district_no, 1)));
  IF NOT EXISTS (SELECT 1 FROM public.town_districts WHERE id = v_id AND is_open) THEN
    RETURN '[]'::jsonb;
  END IF;
  RETURN (
    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'id', p.id,
      'plot_no', p.plot_no,
      'zone', p.zone,
      'vip_prime', p.vip_prime,
      'owner_id', p.owner_id,
      'owner_name', COALESCE(pr.display_name, pr.username),
      'house_style', p.house_style,
      'owner_tier', (SELECT t.period FROM public.active_member_tiers() t WHERE t.user_id = p.owner_id LIMIT 1),
      'owner_outfit', (SELECT CASE WHEN o.user_id IS NULL THEN NULL ELSE jsonb_build_object('gender', o.gender, 'hair', o.hair, 'top', o.top, 'bot', o.bot, 'shoe', o.shoe) END
                         FROM public.cr_outfits o WHERE o.user_id = p.owner_id LIMIT 1)
    ) ORDER BY p.plot_no), '[]'::jsonb)
    FROM public.town_plots p
    LEFT JOIN public.profiles pr ON pr.id = p.owner_id
    WHERE p.district_id = v_id
  );
END;
$function$;

-- 2) Pets of players who own a plot in this Town district (read-only)
CREATE OR REPLACE FUNCTION public.town_list_district_pets(p_district_no integer DEFAULT 1)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_no integer := GREATEST(1, COALESCE(p_district_no, 1));
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'login_required', 'pets', '[]'::jsonb);
  END IF;
  RETURN jsonb_build_object('ok', true, 'district_no', v_no, 'pets', (
    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'owner_id', p.owner_id,
      'plot_no', p.plot_no,
      'owner_name', COALESCE(NULLIF(trim(pr.display_name), ''), pr.username, ''),
      'owner_tier', (SELECT t.period FROM public.active_member_tiers() t WHERE t.user_id = p.owner_id LIMIT 1),
      'is_friend', private.farm_are_friends(v_uid, p.owner_id),
      'pet_id', pet.id,
      'species', pet.species,
      'stage', pet.stage,
      'name', pet.name
    ) ORDER BY p.plot_no), '[]'::jsonb)
    FROM public.town_plots p
    JOIN public.town_districts d ON d.id = p.district_id
    JOIN public.pets pet ON pet.user_id = p.owner_id AND pet.is_active
    LEFT JOIN public.profiles pr ON pr.id = p.owner_id
    WHERE d.district_no = v_no
      AND p.owner_id IS NOT NULL
      AND p.owner_id <> v_uid
  ));
END;
$function$;
REVOKE ALL ON FUNCTION public.town_list_district_pets(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.town_list_district_pets(integer) TO authenticated, service_role;

-- 3) Visit a district neighbor's pet (same rewards/limits as visit_member_pet, but allowed
--    when the owner lives in the same Town district as the visitor, even across chatrooms)
CREATE OR REPLACE FUNCTION public.town_visit_district_pet(p_district_no integer, p_owner_id uuid, p_room_id uuid DEFAULT NULL, p_preset text DEFAULT NULL, p_free_text text DEFAULT NULL, p_gift text DEFAULT NULL)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
DECLARE
  uid uuid := auth.uid();
  today date := private.auckland_today();
  cap integer := 8;
  v_used integer := 0;
  v_msg text;
  v_preset text;
  v_free text;
  v_gift text;
  v_room uuid;
  rec_owner public.pets;
  rec_visit public.pet_visits;
  pts_v integer;
  pts_o integer;
  v_title text;
  v_floor integer;
  v_cost integer := 0;
  award_v integer := 1;
  award_o integer := 1;
  first_id uuid;
  second_id uuid;
  v_full integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION '未登录'; END IF;
  IF p_owner_id IS NULL THEN RAISE EXCEPTION '请选择要拜访的队友'; END IF;
  IF p_owner_id = uid THEN RAISE EXCEPTION '不能拜访自己的宠物'; END IF;

  IF NOT EXISTS (
    SELECT 1
      FROM public.town_plots b
      JOIN public.town_districts d ON d.id = b.district_id
     WHERE b.owner_id = p_owner_id
       AND d.district_no = GREATEST(1, COALESCE(p_district_no, 1))
  ) THEN
    RAISE EXCEPTION '对方没有住在这个小镇街区';
  END IF;

  -- room_id is only a log reference: prefer the caller's room, else any shared/owner/visitor room
  IF p_room_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.room_members WHERE room_id = p_room_id AND user_id = uid) THEN
    v_room := p_room_id;
  END IF;
  IF v_room IS NULL THEN
    SELECT rm.room_id INTO v_room FROM public.room_members rm
     WHERE rm.user_id = uid AND EXISTS (SELECT 1 FROM public.room_members x WHERE x.room_id = rm.room_id AND x.user_id = p_owner_id)
     LIMIT 1;
  END IF;
  IF v_room IS NULL THEN
    SELECT rm.room_id INTO v_room FROM public.room_members rm WHERE rm.user_id = p_owner_id ORDER BY rm.joined_at LIMIT 1;
  END IF;
  IF v_room IS NULL THEN
    SELECT rm.room_id INTO v_room FROM public.room_members rm WHERE rm.user_id = uid ORDER BY rm.joined_at LIMIT 1;
  END IF;
  IF v_room IS NULL THEN RAISE EXCEPTION '暂时无法记录这次拜访，请稍后再试'; END IF;

  v_preset := private.visit_preset_text(NULLIF(btrim(COALESCE(p_preset, '')), ''));
  v_free := private.sanitize_visit_free_text(p_free_text);
  IF v_preset IS NOT NULL AND v_free IS NOT NULL THEN
    v_msg := v_preset || ' ' || v_free;
  ELSE
    v_msg := COALESCE(v_preset, v_free);
  END IF;

  v_gift := NULLIF(btrim(COALESCE(p_gift, '')), '');
  IF v_gift IS NOT NULL AND v_gift IS DISTINCT FROM 'snack' THEN
    RAISE EXCEPTION '礼物只能选择小零食';
  END IF;
  IF v_msg IS NULL AND v_gift IS NULL THEN
    RAISE EXCEPTION '请写一句留言，或送一份小零食';
  END IF;

  IF uid < p_owner_id THEN
    first_id := uid; second_id := p_owner_id;
  ELSE
    first_id := p_owner_id; second_id := uid;
  END IF;
  PERFORM 1 FROM public.profiles WHERE id = first_id FOR UPDATE;
  PERFORM 1 FROM public.profiles WHERE id = second_id FOR UPDATE;

  SELECT COALESCE(points, 0) INTO pts_v FROM public.profiles WHERE id = uid;
  SELECT COALESCE(points, 0) INTO pts_o FROM public.profiles WHERE id = p_owner_id;
  IF pts_o IS NULL THEN RAISE EXCEPTION '找不到对方的资料'; END IF;

  SELECT count(*)::integer INTO v_used FROM public.pet_visits WHERE visitor_id = uid AND day = today;
  IF v_used >= cap THEN
    RAISE EXCEPTION '今天的拜访次数已用完（% / %）', cap, cap;
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.pet_visits WHERE visitor_id = uid AND owner_id = p_owner_id AND day = today
  ) THEN
    RAISE EXCEPTION '今天已经拜访过这位邻居了';
  END IF;

  rec_owner := private.persist_pet_decay(p_owner_id);
  IF rec_owner.user_id IS NULL OR rec_owner.id IS NULL THEN
    RAISE EXCEPTION '对方还没有领养宠物';
  END IF;

  IF v_gift = 'snack' THEN
    v_cost := 5;
    IF pts_v < v_cost THEN
      RAISE EXCEPTION '金币不够，送不了小零食';
    END IF;
    v_title := private.member_title_id(uid, v_room);
    v_floor := 0;
    IF (pts_v - v_cost) < v_floor THEN
      RAISE EXCEPTION '%', private.title_drop_block_message(v_title, pts_v, v_cost);
    END IF;
  END IF;

  IF v_cost > 0 THEN
    pts_v := pts_v - v_cost;
  END IF;
  IF private.is_points_blocked(uid) THEN award_o := 0; END IF;
  IF private.tl85_enforced() AND award_o > 0 AND (SELECT count(*) FROM public.pet_visits WHERE owner_id = p_owner_id AND day = today AND COALESCE(owner_awarded, 0) > 0) >= COALESCE((SELECT visit_host_daily_cap FROM private.points_device_config WHERE id), 3) THEN award_o := 0; END IF;
  pts_v := pts_v + award_v;
  pts_o := pts_o + award_o;

  UPDATE public.profiles SET points = pts_v, updated_at = now() WHERE id = uid;
  UPDATE public.profiles SET points = pts_o, updated_at = now() WHERE id = p_owner_id;

  IF v_gift = 'snack' THEN
    v_full := LEAST(100, private.pet_fullness_now(rec_owner.fullness, rec_owner.fullness_as_of) + 15);
    UPDATE public.pets
       SET fullness = v_full, fullness_as_of = now(), updated_at = now()
     WHERE id = rec_owner.id
     RETURNING * INTO rec_owner;
    rec_owner := private.pet_apply_mood_bond(rec_owner.id, 8, 8, NULL);
  END IF;

  INSERT INTO public.pet_visits (day, room_id, visitor_id, owner_id, pet_id, message, gift, visitor_awarded, owner_awarded)
  VALUES (today, v_room, uid, p_owner_id, rec_owner.id, v_msg, v_gift, award_v, award_o)
  RETURNING * INTO rec_visit;

  RETURN jsonb_build_object(
    'ok', true,
    'day', today,
    'message', v_msg,
    'gift', v_gift,
    'visitor_points', pts_v,
    'owner_points', pts_o,
    'visitor_awarded', award_v,
    'owner_awarded', award_o,
    'cost', v_cost,
    'used', v_used + 1,
    'cap', cap,
    'pet', private.pet_snapshot(rec_owner)
  );
END;
$function$;
REVOKE ALL ON FUNCTION public.town_visit_district_pet(integer, uuid, uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.town_visit_district_pet(integer, uuid, uuid, text, text, text) TO authenticated, service_role;
