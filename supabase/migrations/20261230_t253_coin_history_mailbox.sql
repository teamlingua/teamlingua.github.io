-- t253: read-only coin history and reward mailbox. No coin writes.
CREATE OR REPLACE FUNCTION public.town_coin_history()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_points integer := 0;
  v_rows jsonb;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid;

  WITH ev AS (
    SELECT l.created_at AS at, COALESCE(l.source, 'award') AS source, l.awarded AS amount
      FROM private.points_award_log l
     WHERE l.target_id = v_uid AND COALESCE(l.awarded, 0) <> 0
    UNION ALL
    SELECT s.created_at, 'spend_' || COALESCE(s.kind, 'shop'), -ABS(COALESCE(s.amount, 0))
      FROM public.tl86_spend_log s
     WHERE s.user_id = v_uid AND COALESCE(s.amount, 0) <> 0
    UNION ALL
    SELECT o.fulfilled_at, 'neighbor_order', COALESCE(o.paid_coins, 0)
      FROM private.town_neighbor_orders o
     WHERE o.user_id = v_uid AND o.fulfilled_at IS NOT NULL AND COALESCE(o.paid_coins, 0) <> 0
    UNION ALL
    SELECT i.created_at, 'yard_buy', -ABS(i.paid_price)
      FROM public.town_yard_items i
     WHERE i.user_id = v_uid AND COALESCE(i.paid_price, 0) > 0
  ),
  ranked AS (
    SELECT at, source, amount,
           v_points - COALESCE(SUM(amount) OVER (ORDER BY at DESC, source DESC ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0) AS balance
      FROM ev
  )
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'at', at, 'source', source, 'amount', amount, 'balance', balance
    ) ORDER BY at DESC), '[]'::jsonb)
    INTO v_rows
    FROM (SELECT * FROM ranked ORDER BY at DESC LIMIT 40) x;

  RETURN jsonb_build_object('ok', true, 'points', v_points, 'rows', v_rows);
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_reward_mailbox()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  -- points_award_log rows with awarded = 0 are refused awards from the same-device guard.
  -- They are not marked as still owed, and there is no claim path, so the mailbox stays empty.
  RETURN jsonb_build_object(
    'ok', true,
    'pending', '[]'::jsonb,
    'empty_text', '暂无待领奖励'
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.town_coin_history() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.town_reward_mailbox() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.town_coin_history() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.town_reward_mailbox() TO authenticated, service_role;
