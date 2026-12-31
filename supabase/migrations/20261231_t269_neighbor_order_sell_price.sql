-- T-269 F9: neighbor orders use the crop harvest sell price, same as the seed page.
-- Bonus multiplier and daily bonus cap are unchanged. Purchase prices are unchanged.
DO $m$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('public.town_neighbor_order_fulfil(integer)'::regprocedure);
  IF position('private.town_yard_catalog_price(''crop'', v_order.seed_key)' in d) > 0 THEN
    d := replace(d, 'private.town_yard_catalog_price(''crop'', v_order.seed_key)',
      '(select s.sell from private.town_yard_seed_spec(v_order.seed_key) s)');
    EXECUTE d;
  ELSIF position('private.town_yard_seed_spec(v_order.seed_key) s' in d) = 0 THEN
    RAISE EXCEPTION 'Unexpected town_neighbor_order_fulfil definition';
  END IF;

  d := pg_get_functiondef('public.town_neighbor_orders()'::regprocedure);
  IF position('''sellPrice'', private.town_yard_catalog_price(''crop'', o.seed_key),' in d) > 0
     AND position('''base'', o.qty * private.town_yard_catalog_price(''crop'', o.seed_key),' in d) > 0 THEN
    d := replace(d, '''sellPrice'', private.town_yard_catalog_price(''crop'', o.seed_key),',
      '''sellPrice'', (select s.sell from private.town_yard_seed_spec(o.seed_key) s),');
    d := replace(d, '''base'', o.qty * private.town_yard_catalog_price(''crop'', o.seed_key),',
      '''base'', CASE WHEN o.fulfilled_at IS NOT NULL AND o.base_coins IS NOT NULL THEN o.base_coins ELSE o.qty * (select s.sell from private.town_yard_seed_spec(o.seed_key) s) END,');
    EXECUTE d;
  ELSIF position('private.town_yard_seed_spec(o.seed_key) s' in d) = 0 THEN
    RAISE EXCEPTION 'Unexpected town_neighbor_orders definition';
  END IF;
END
$m$;
