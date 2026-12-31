CREATE OR REPLACE FUNCTION public.claim_daily_surprise()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
DECLARE
  uid uuid := auth.uid();
  rec public.profiles;
  pet public.pets;
  v_today date := private.auckland_today();
  v_owned jsonb;
  v_missing text[];
  v_item text;
  v_kind text;
  v_amount integer := 0;
  v_roll integer;
  v_payload jsonb;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION '未登录'; END IF;
  SELECT * INTO rec FROM public.profiles WHERE id = uid FOR UPDATE;
  IF rec.id IS NULL THEN RAISE EXCEPTION '未找到资料'; END IF;
  IF rec.daily_surprise_date IS NOT DISTINCT FROM v_today THEN
    RETURN jsonb_build_object('ok', true, 'already', true, 'reward', rec.daily_surprise, 'points', COALESCE(rec.points, 0));
  END IF;

  pet := private.persist_pet_decay(uid);
  v_roll := (floor(random() * 100))::integer;

  IF pet.user_id IS NOT NULL THEN
    v_owned := private.pet_accessories_sanitize(pet.accessories);
    SELECT COALESCE(array_agg(x), ARRAY[]::text[]) INTO v_missing
      FROM unnest(ARRAY['bow','hat','scarf','glasses']) AS x
     WHERE NOT (v_owned ? x);
    IF v_missing IS NOT NULL AND array_length(v_missing, 1) IS NOT NULL AND v_roll < 30 THEN
      v_item := v_missing[1 + (v_roll % array_length(v_missing, 1))];
      v_kind := 'accessory';
      UPDATE public.pets
         SET accessories = private.pet_accessories_sanitize(COALESCE(accessories, '[]'::jsonb) || to_jsonb(v_item)),
             equipped = private.pet_accessories_sanitize(COALESCE(equipped, '[]'::jsonb) || to_jsonb(v_item))
       WHERE id = pet.id;
      SELECT * INTO pet FROM public.pets WHERE id = pet.id;
    END IF;
  END IF;

  IF v_kind IS NULL THEN
    v_kind := 'points';
    v_amount := CASE WHEN v_roll < 60 THEN 2 WHEN v_roll < 90 THEN 3 ELSE 5 END;
    UPDATE public.profiles SET points = COALESCE(points, 0) + v_amount, updated_at = now() WHERE id = uid RETURNING * INTO rec;
    PERFORM private.town_coin_ledger_add(uid, v_amount, 'daily_surprise');
  END IF;

  v_payload := jsonb_build_object('kind', v_kind, 'amount', v_amount, 'item', v_item, 'day', v_today);
  UPDATE public.profiles SET daily_surprise_date = v_today, daily_surprise = v_payload, updated_at = now() WHERE id = uid RETURNING * INTO rec;

  RETURN jsonb_build_object(
    'ok', true, 'already', false, 'reward', v_payload,
    'points', COALESCE(rec.points, 0),
    'pet', CASE WHEN pet.user_id IS NULL THEN NULL ELSE private.pet_snapshot(pet) END,
    'pets', private.list_user_pet_snapshots(uid)
  );
END;
$function$;
