-- T-268: member-only yard furniture, yard decorations and avatar accessories
-- 1) catalog prices for new member furniture / decorations
DO $mig$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('private.town_yard_catalog_price(text,text)'::regprocedure);
  IF position('canopybed' in d) = 0 THEN
    d := replace(d, 'WHEN ''goldlamp'' THEN 360',
      'WHEN ''goldlamp'' THEN 360
      WHEN ''sakurabench'' THEN 560 WHEN ''carousel'' THEN 1180 WHEN ''lanternpath'' THEN 480 WHEN ''wishingwell'' THEN 520
      WHEN ''koipond'' THEN 740 WHEN ''parasolset'' THEN 620 WHEN ''roseswing'' THEN 680');
    d := replace(d, 'WHEN ''toybox'' THEN 55',
      'WHEN ''toybox'' THEN 55
      WHEN ''canopybed'' THEN 880 WHEN ''fireplace'' THEN 720 WHEN ''aquarium'' THEN 640 WHEN ''harp'' THEN 860
      WHEN ''grandbookcase'' THEN 780 WHEN ''chandelier'' THEN 690 WHEN ''gamingdesk'' THEN 960 WHEN ''throne'' THEN 1100');
    IF position('canopybed' in d) = 0 OR position('carousel' in d) = 0 THEN RAISE EXCEPTION 't268 price patch failed'; END IF;
    EXECUTE d;
  END IF;
END
$mig$;

-- 2) member-only kinds
CREATE OR REPLACE FUNCTION private.town_member_only_kind(p_item_type text, p_kind text)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path TO '' AS $f$
  SELECT CASE
    WHEN p_item_type = 'furniture' THEN p_kind IN ('canopybed','fireplace','aquarium','harp','grandbookcase','chandelier','gamingdesk','throne')
    WHEN p_item_type = 'yard' THEN p_kind IN ('gazebo','fountain','pool','wishtree','greenhouse','hottub','marblefountain','gardenbar','cabana','goldlamp',
                                             'sakurabench','carousel','lanternpath','wishingwell','koipond','parasolset','roseswing')
    ELSE false END;
$f$;
REVOKE ALL ON FUNCTION private.town_member_only_kind(text,text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.town_uid_is_member(p_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $f$
  SELECT EXISTS (SELECT 1 FROM public.active_member_tiers() t WHERE t.user_id = p_uid);
$f$;
REVOKE ALL ON FUNCTION private.town_uid_is_member(uuid) FROM PUBLIC, anon, authenticated;

-- 3) buy: members only for member items (already-owned items are unaffected)
CREATE OR REPLACE FUNCTION public.town_yard_buy_catalog(p_item_type text, p_kind text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_price integer;
  v_points integer;
  v_item_id uuid;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  IF private.is_points_blocked(v_uid) THEN RETURN jsonb_build_object('ok', false, 'error', 'points_blocked'); END IF;
  v_price := private.town_yard_catalog_price(p_item_type, p_kind);
  IF v_price IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'unknown_item'); END IF;
  IF private.town_member_only_kind(p_item_type, p_kind) AND NOT private.town_uid_is_member(v_uid) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'members_only');
  END IF;

  SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF v_points < v_price THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_enough_points', 'points', v_points);
  END IF;

  UPDATE public.profiles SET points = v_points - v_price, updated_at = now() WHERE id = v_uid;
  INSERT INTO public.town_yard_items (user_id, item_type, kind, paid_price)
  VALUES (v_uid, p_item_type, p_kind, v_price)
  RETURNING id INTO v_item_id;

  RETURN jsonb_build_object('ok', true, 'points', v_points - v_price, 'price', v_price, 'item_id', v_item_id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_yard_market_buy(p_listing_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_l public.town_yard_market_listings;
  v_buyer_pts integer;
  v_seller_pts integer;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  IF private.is_points_blocked(v_uid) THEN RETURN jsonb_build_object('ok', false, 'error', 'points_blocked'); END IF;

  SELECT * INTO v_l FROM public.town_yard_market_listings WHERE id = p_listing_id AND status = 'active' FOR UPDATE;
  IF v_l.id IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found'); END IF;
  IF v_l.seller_id = v_uid THEN RETURN jsonb_build_object('ok', false, 'error', 'cannot_buy_own'); END IF;
  IF private.town_member_only_kind(v_l.item_type, v_l.kind) AND NOT private.town_uid_is_member(v_uid) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'members_only');
  END IF;

  SELECT COALESCE(points, 0) INTO v_buyer_pts FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF v_buyer_pts < v_l.price THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_enough_points', 'points', v_buyer_pts);
  END IF;

  UPDATE public.profiles SET points = v_buyer_pts - v_l.price, updated_at = now() WHERE id = v_uid;
  SELECT COALESCE(points, 0) INTO v_seller_pts FROM public.profiles WHERE id = v_l.seller_id FOR UPDATE;
  PERFORM set_config('tl.points_block_bypass', 'on', true);
  UPDATE public.profiles SET points = v_seller_pts + v_l.price, updated_at = now() WHERE id = v_l.seller_id;
  PERFORM set_config('tl.points_block_bypass', '', true);

  UPDATE public.town_yard_market_listings
  SET status = 'sold', buyer_id = v_uid, closed_at = now()
  WHERE id = v_l.id;

  IF v_l.item_type = 'crop' THEN
    INSERT INTO public.town_yard_basket (user_id, seed_key, qty, updated_at)
    VALUES (v_uid, v_l.seed_key, v_l.qty, now())
    ON CONFLICT (user_id, seed_key) DO UPDATE SET qty = public.town_yard_basket.qty + EXCLUDED.qty, updated_at = now();
  ELSE
    INSERT INTO public.town_yard_items (user_id, item_type, kind, paid_price)
    VALUES (v_uid, v_l.item_type, v_l.kind, v_l.price);
  END IF;

  RETURN jsonb_build_object('ok', true, 'points', v_buyer_pts - v_l.price, 'price', v_l.price);
END;
$function$;

-- 4) shared price list: append new items
DO $mig$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('public.town_shop_prices()'::regprocedure);
  IF position('canopybed' in d) = 0 THEN
    d := replace(d, '["yard","goldlamp","欧式镀金双头灯"]',
      '["yard","goldlamp","欧式镀金双头灯"],["furniture","canopybed","公主帷幔大床"],["furniture","fireplace","大理石壁炉"],["furniture","aquarium","景观鱼缸"],["furniture","harp","金色竖琴"],["furniture","grandbookcase","典藏大书柜"],["furniture","chandelier","水晶吊灯"],["furniture","gamingdesk","电竞桌"],["furniture","throne","皇家丝绒宝座"],["yard","sakurabench","樱花树下长椅"],["yard","carousel","梦幻旋转木马"],["yard","lanternpath","灯笼小径"],["yard","wishingwell","花园许愿井"],["yard","koipond","锦鲤池"],["yard","parasolset","阳伞花园茶座"],["yard","roseswing","玫瑰秋千"]');
    IF position('canopybed' in d) = 0 THEN RAISE EXCEPTION 't268 shop price patch failed'; END IF;
    EXECUTE d;
  END IF;
END
$mig$;

-- 5) avatar accessories (slot acc)
ALTER TABLE private.cr_items DROP CONSTRAINT IF EXISTS cr_items_slot_check;
ALTER TABLE private.cr_items ADD CONSTRAINT cr_items_slot_check CHECK (slot = ANY (ARRAY['hair','top','bot','shoe','acc']));
INSERT INTO private.cr_items (slot, item_id, name_zh, gender, price, sort, members_only) VALUES
  ('acc','crown','金色皇冠','u',480,1,true),
  ('acc','flowercrown','粉色花环','u',320,2,true),
  ('acc','wizardhat','星星巫师帽','u',380,3,true),
  ('acc','beret','蝴蝶结贝雷帽','u',300,4,true),
  ('acc','halo','金色光环','u',420,5,true),
  ('acc','angelwings','天使翅膀','u',680,6,true),
  ('acc','butterflywings','蝴蝶翅膀','u',620,7,true),
  ('acc','royalcape','皇家披风','u',560,8,true)
ON CONFLICT (slot, item_id) DO UPDATE SET name_zh = EXCLUDED.name_zh, price = EXCLUDED.price, members_only = true;

ALTER TABLE public.cr_outfits ADD COLUMN IF NOT EXISTS acc text NOT NULL DEFAULT 'none';

CREATE OR REPLACE FUNCTION private.cr_outfit_json(p_uid uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT CASE WHEN o.user_id IS NULL THEN NULL
              ELSE jsonb_build_object('gender', o.gender, 'hair', o.hair, 'top', o.top, 'bot', o.bot, 'shoe', o.shoe, 'acc', coalesce(o.acc, 'none')) END
    FROM (SELECT p_uid AS u) x LEFT JOIN public.cr_outfits o ON o.user_id = x.u;
$function$;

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
      'owner_outfit', (SELECT CASE WHEN o.user_id IS NULL THEN NULL ELSE jsonb_build_object('gender', o.gender, 'hair', o.hair, 'top', o.top, 'bot', o.bot, 'shoe', o.shoe, 'acc', coalesce(o.acc, 'none')) END
                         FROM public.cr_outfits o WHERE o.user_id = p.owner_id LIMIT 1)
    ) ORDER BY p.plot_no), '[]'::jsonb)
    FROM public.town_plots p
    LEFT JOIN public.profiles pr ON pr.id = p.owner_id
    WHERE p.district_id = v_id
  );
END;
$function$;

-- buy (if needed) + equip / unequip an accessory; persisted on the saved outfit
CREATE OR REPLACE FUNCTION public.dress_equip_acc(p_item text, p_request_id uuid DEFAULT NULL)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
DECLARE v_me uuid := auth.uid(); v_it private.cr_items; v_cost int := 0; v_points int; v_after int;
        v_gender text; v_owned boolean;
BEGIN
  IF v_me IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('cr_dress:' || v_me::text));
  p_item := coalesce(nullif(p_item, ''), 'none');
  IF p_item <> 'none' THEN
    SELECT * INTO v_it FROM private.cr_items WHERE slot = 'acc' AND item_id = p_item;
    IF v_it.item_id IS NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'bad_item'); END IF;
    v_owned := EXISTS (SELECT 1 FROM public.cr_wardrobe w WHERE w.user_id = v_me AND w.slot = 'acc' AND w.item_id = p_item);
    IF NOT v_owned THEN
      IF v_it.members_only AND NOT EXISTS (SELECT 1 FROM public.active_member_tiers() t WHERE t.user_id = v_me) THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'members_only');
      END IF;
      v_cost := v_it.price;
      IF v_cost > 0 THEN
        IF private.is_points_blocked(v_me) THEN RETURN jsonb_build_object('ok', false, 'reason', 'points_blocked'); END IF;
        SELECT coalesce(points, 0) INTO v_points FROM public.profiles WHERE id = v_me;
        IF v_points < v_cost THEN
          RETURN jsonb_build_object('ok', false, 'reason', 'not_enough_points', 'cost', v_cost, 'points', v_points, 'short', v_cost - v_points);
        END IF;
        v_after := private.tl86_debit(v_me, v_cost, 'dress_item', coalesce(p_request_id, gen_random_uuid()));
        INSERT INTO public.cr_wardrobe (user_id, slot, item_id, price_paid, request_id)
        VALUES (v_me, 'acc', p_item, v_cost, coalesce(p_request_id, gen_random_uuid())) ON CONFLICT DO NOTHING;
      END IF;
    END IF;
  END IF;
  SELECT gender INTO v_gender FROM public.cr_outfits WHERE user_id = v_me;
  IF v_gender IS NULL THEN
    INSERT INTO public.cr_outfits (user_id, gender, hair, top, bot, shoe, acc)
    VALUES (v_me, 'f', 'bob', 'dr_plaid', 'dshorts', 'white', p_item)
    ON CONFLICT (user_id) DO UPDATE SET acc = EXCLUDED.acc, updated_at = now();
  ELSE
    UPDATE public.cr_outfits SET acc = p_item, updated_at = now() WHERE user_id = v_me;
  END IF;
  SELECT coalesce(points, 0) INTO v_after FROM public.profiles WHERE id = v_me;
  RETURN jsonb_build_object('ok', true, 'spent', v_cost, 'points', v_after, 'outfit', private.cr_outfit_json(v_me));
END;
$function$;
REVOKE ALL ON FUNCTION public.dress_equip_acc(text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.dress_equip_acc(text, uuid) TO authenticated, service_role;
