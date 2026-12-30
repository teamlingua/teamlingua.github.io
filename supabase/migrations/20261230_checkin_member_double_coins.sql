do $mig$
declare d text; old text;
begin
 d:=pg_get_functiondef('public.ci_submit_checkin(uuid,text,integer,boolean)'::regprocedure);

 old:=$a$  IF COALESCE(p_is_makeup, false) THEN
    v_base_coins := floor(v_base_coins / 2.0)::int;$a$;
 if position(old in d)=0 then raise exception 'missing base coin block'; end if;
 d:=replace(d,old,$a$  v_is_member := COALESCE(public.is_member(), false);
  IF v_is_member THEN
    v_base_coins := v_base_coins * 2;
  END IF;
  IF COALESCE(p_is_makeup, false) THEN
    v_base_coins := floor(v_base_coins / 2.0)::int;$a$);

 if position('v_cap_left := GREATEST(0, 30 - v_coins_today);' in d)=0 then raise exception 'missing cap'; end if;
 d:=replace(d,'v_cap_left := GREATEST(0, 30 - v_coins_today);','v_cap_left := GREATEST(0, (CASE WHEN v_is_member THEN 60 ELSE 30 END) - v_coins_today);');
 if position($a$'daily_coin_cap', 30,$a$ in d)=0 then raise exception 'missing output cap'; end if;
 d:=replace(d,$a$'daily_coin_cap', 30,$a$,$a$'daily_coin_cap', CASE WHEN v_is_member THEN 60 ELSE 30 END,$a$);
 d:=replace(d,$a$'coins_earned_today', v_coins_today + v_actual_awarded,$a$,$a$'base_coins_requested', v_base_coins,
    'is_member', v_is_member,
    'coins_earned_today', v_coins_today + v_actual_awarded,$a$);
 execute d;

 d:=pg_get_functiondef('public.ci_get_lobby_state'::regproc);
 if position($a$'dailyCoinCap', 30,$a$ in d)=0 then raise exception 'missing lobby cap'; end if;
 execute replace(d,$a$'dailyCoinCap', 30,$a$,$a$'dailyCoinCap', CASE WHEN v_is_member THEN 60 ELSE 30 END,$a$);

 d:=pg_get_functiondef('public.ci_my_progress_today'::regproc);
 if position($a$'daily_coin_cap', 30,$a$ in d)=0 then raise exception 'missing progress cap'; end if;
 execute replace(d,$a$'daily_coin_cap', 30,$a$,$a$'daily_coin_cap', CASE WHEN v_is_member THEN 60 ELSE 30 END,$a$);
end $mig$;
