-- Adjust yard crop growth times only. Existing plots retain their stored ready_at.
CREATE OR REPLACE FUNCTION private.town_yard_seed_spec(p_seed_key text, OUT price integer, OUT sell integer, OUT yield_qty integer, OUT grow_sec integer)
 RETURNS record
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
BEGIN
  CASE p_seed_key
    WHEN 'strawberry' THEN price := 8;  sell := 6;  yield_qty := 3; grow_sec := 60;
    WHEN 'tomato'     THEN price := 10; sell := 8;  yield_qty := 3; grow_sec := 300;
    WHEN 'carrot'     THEN price := 7;  sell := 5;  yield_qty := 4; grow_sec := 180;
    WHEN 'blueberry'  THEN price := 14; sell := 11; yield_qty := 3; grow_sec := 1800;
    WHEN 'sunflower'  THEN price := 12; sell := 12; yield_qty := 2; grow_sec := 900;
    WHEN 'pumpkin'    THEN price := 16; sell := 16; yield_qty := 2; grow_sec := 3600;
    WHEN 'nightpea'   THEN price := 20; sell := 35; yield_qty := 1; grow_sec := 14400;
    WHEN 'moonmelon'  THEN price := 30; sell := 45; yield_qty := 1; grow_sec := 28800;
    ELSE price := NULL; sell := NULL; yield_qty := NULL; grow_sec := NULL;
  END CASE;
END;
$function$;
