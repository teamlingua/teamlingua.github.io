-- Add six yard crops between the existing growth-time tiers.
DO $migration$
DECLARE
  v_def text;
  v_name text;
  v_new text;
BEGIN
  FOREACH v_name IN ARRAY ARRAY[
    'private.town_yard_seed_spec(text)',
    'public.town_buy(text)',
    'public.ci_get_town_details()',
    'public.town_shop_prices()'
  ] LOOP
    v_def := pg_get_functiondef(v_name::regprocedure);
    IF position('starberry' in v_def) > 0 THEN
      CONTINUE;
    END IF;
    v_new := v_def;
    IF v_name = 'private.town_yard_seed_spec(text)' THEN
      v_new := replace(v_def, '    ELSE price := NULL;', $cases$    WHEN 'lettuce' THEN price := 7; sell := 6; yield_qty := 3; grow_sec := 120;
    WHEN 'corn' THEN price := 11; sell := 12; yield_qty := 2; grow_sec := 600;
    WHEN 'grape' THEN price := 15; sell := 11; yield_qty := 3; grow_sec := 2700;
    WHEN 'watermelon' THEN price := 18; sell := 17; yield_qty := 2; grow_sec := 7200;
    WHEN 'cherry' THEN price := 25; sell := 40; yield_qty := 1; grow_sec := 21600;
    WHEN 'starberry' THEN price := 40; sell := 58; yield_qty := 1; grow_sec := 43200;
    ELSE price := NULL;$cases$);
    ELSIF v_name = 'public.town_buy(text)' THEN
      v_new := replace(v_def,
        'array[''strawberry'',''tomato'',''carrot'',''blueberry'',''sunflower'',''pumpkin'',''nightpea'',''moonmelon''])[1 + floor(random() * 8)::integer]',
        $x$array['strawberry','tomato','carrot','blueberry','sunflower','pumpkin','nightpea','moonmelon','lettuce','corn','grape','watermelon','cherry','starberry'])[1 + floor(random() * 14)::integer]$x$);
    ELSIF v_name = 'public.ci_get_town_details()' THEN
      v_new := replace(v_def,
        'array[''strawberry'',''tomato'',''carrot'',''blueberry'',''sunflower'',''pumpkin'',''nightpea'',''moonmelon'']',
        $x$array['strawberry','tomato','carrot','blueberry','sunflower','pumpkin','nightpea','moonmelon','lettuce','corn','grape','watermelon','cherry','starberry']$x$);
    ELSIF v_name = 'public.town_shop_prices()' THEN
      v_new := replace(v_def, '["seed","moonmelon","月瓜"]',
        '["seed","moonmelon","月瓜"],["seed","lettuce","生菜"],["seed","corn","玉米"],["seed","grape","葡萄"],["seed","watermelon","西瓜"],["seed","cherry","樱桃"],["seed","starberry","星光莓"]');
    END IF;
    IF v_new = v_def THEN
      RAISE EXCEPTION 'Expected crop definition not found in %', v_name;
    END IF;
    EXECUTE v_new;
  END LOOP;
END;
$migration$;

ALTER TABLE private.town_yard_seeds DROP CONSTRAINT town_yard_seeds_seed_key_check;
ALTER TABLE private.town_yard_seeds ADD CONSTRAINT town_yard_seeds_seed_key_check
  CHECK (seed_key = ANY (ARRAY['strawberry','tomato','carrot','blueberry','sunflower','pumpkin','nightpea','moonmelon','lettuce','corn','grape','watermelon','cherry','starberry']));

-- Daily free seeds and cafe seeds are generic credits; planting any crop
-- recognized by private.town_yard_seed_spec can consume those credits.

-- Include the new crops in future neighbor orders, preserving existing crops.
DO $orders$
DECLARE v_def text;
BEGIN
  v_def := pg_get_functiondef('private.town_neighbor_orders_ensure(uuid,date)'::regprocedure);
  IF position('starberry' in v_def)=0 THEN
    IF position('v_seeds[1 + (v_h % 6)::int]' in v_def)=0 OR
       position('ARRAY[''strawberry'',''tomato'',''carrot'',''blueberry'',''sunflower'',''pumpkin'']' in v_def)=0 THEN
      RAISE EXCEPTION 'Expected neighbor order definition not found';
    END IF;
    v_def := replace(v_def,
      'ARRAY[''strawberry'',''tomato'',''carrot'',''blueberry'',''sunflower'',''pumpkin'']',
      'ARRAY[''strawberry'',''tomato'',''carrot'',''blueberry'',''sunflower'',''pumpkin'',''lettuce'',''corn'',''grape'',''watermelon'',''cherry'',''starberry'']');
    v_def := replace(v_def,'v_seeds[1 + (v_h % 6)::int]','v_seeds[1 + (v_h % array_length(v_seeds,1))::int]');
    EXECUTE v_def;
  END IF;
END;
$orders$;
