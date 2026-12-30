-- Town shop bundles grant usable yard seeds and cottage furniture.
-- Existing generic public.town_inventory records are left unchanged.
begin;

create table if not exists private.town_yard_seeds (
  user_id uuid not null references auth.users(id) on delete cascade,
  seed_key text not null check (seed_key in ('strawberry','carrot','tomato')),
  qty integer not null default 0 check (qty >= 0),
  primary key (user_id, seed_key)
);
alter table private.town_yard_seeds enable row level security;
revoke all on private.town_yard_seeds from public, anon, authenticated;

create or replace function public.town_buy(p_item text)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'private', 'pg_temp'
as $function$
declare
  v_uid uuid := (select auth.uid());
  v_price integer;
  v_points integer;
  v_furniture text;
  v_colour text;
  v_name text;
  v_instance uuid;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'login_required');
  end if;
  if private.is_points_blocked(v_uid) then
    return jsonb_build_object('ok', false, 'error', 'points_blocked');
  end if;

  v_price := case p_item
    WHEN 'voucher' THEN 200
    WHEN 'seeds' THEN 18
    WHEN 'furniture' THEN 90
    ELSE NULL
  end;
  if v_price is null then
    return jsonb_build_object('ok', false, 'error', 'unknown_item');
  end if;

  select points into v_points from public.profiles where id = v_uid for update;
  if coalesce(v_points, 0) < v_price then
    return jsonb_build_object('ok', false, 'error', 'not_enough_points');
  end if;

  update public.profiles set points = points - v_price where id = v_uid;

  if p_item = 'voucher' then
    insert into public.town_wallets (user_id) values (v_uid) on conflict (user_id) do nothing;
    update public.town_wallets set relocation_vouchers = relocation_vouchers + 1, updated_at = now() where user_id = v_uid;
  elsif p_item = 'seeds' then
    insert into private.town_yard_seeds(user_id, seed_key, qty)
    select v_uid, k, 1 from unnest(array['strawberry','carrot','tomato']) k
    on conflict (user_id, seed_key) do update set qty = private.town_yard_seeds.qty + 1;
  elsif p_item = 'furniture' then
    v_furniture := (array['plant','chair','rug','bookshelf'])[1 + floor(random() * 4)::integer];
    select it.name_zh, v.colour into v_name, v_colour
      from public.tl86_items it
      join public.tl86_variants v on v.item_key = it.key
     where it.key = v_furniture and it.active
     order by v.sort, v.colour
     limit 1;
    if v_colour is null then
      raise exception 'Furniture bundle item unavailable: %', v_furniture;
    end if;
    insert into public.tl86_instances(owner_id, item_key, colour, source)
    values (v_uid, v_furniture, v_colour, 'shop')
    returning id into v_instance;
  end if;

  return jsonb_build_object(
    'ok', true, 'points', v_points - v_price, 'price', v_price, 'item', p_item,
    'granted', case p_item
      when 'seeds' then jsonb_build_object('strawberry',1,'carrot',1,'tomato',1)
      when 'furniture' then jsonb_build_object('id',v_instance,'key',v_furniture,'colour',v_colour,'name',v_name)
      else null end
  );
end;
$function$;

do $m$
declare d text;
begin
 d := pg_get_functiondef('public.town_shop_prices()'::regprocedure);
 if position('bundle_contents' in d)=0 then
   if position(E'  ''feed'',private.platform_pet_food_price' in d)=0 then raise exception 'Unexpected town_shop_prices definition'; end if;
   d := replace(d, E'  ''feed'',private.platform_pet_food_price',
     E'  ''bundle_contents'', jsonb_build_object(''seeds'',''草莓+胡萝卜+番茄各1'',''furniture'',''随机1件：盆栽/椅子/地毯/书架''),
  ''feed'',private.platform_pet_food_price');
   execute d;
 end if;

 d := pg_get_functiondef('public.town_yard_signin_status()'::regprocedure);
 if position('seed_inventory' in d)=0 then
   if position('''free_seeds'', COALESCE' in d)=0 then raise exception 'Unexpected town_yard_signin_status definition'; end if;
   d := replace(d, '''free_seeds'', COALESCE',
     '''seed_inventory'', COALESCE((SELECT jsonb_object_agg(seed_key, qty) FROM private.town_yard_seeds WHERE user_id = v_uid AND qty > 0), ''{}''::jsonb),
    ''free_seeds'', COALESCE');
   execute d;
 end if;

 d := pg_get_functiondef('public.town_yard_plant(integer,text)'::regprocedure);
 if position('town_yard_seeds' in d)=0 then
   if position('v_free integer := 0;' in d)=0
      or position('-- Use one streak seed-pack credit for the next planting.' in d)=0
      or position('ELSE' in d)=0
      or position('''free_seeds'', v_free,' in d)=0 then
     raise exception 'Unexpected town_yard_plant definition';
   end if;
   d := replace(d, 'v_free integer := 0;', 'v_free integer := 0;
  v_owned integer := 0;
  v_used_seed boolean := false;');
   d := replace(d,
'  -- Use one streak seed-pack credit for the next planting.
  SELECT qty INTO v_free FROM private.town_yard_free_seeds WHERE user_id = v_uid FOR UPDATE;
  IF COALESCE(v_free, 0) > 0 THEN',
'  -- Use one matching bundle seed, otherwise one streak seed-pack credit.
  SELECT qty INTO v_free FROM private.town_yard_free_seeds WHERE user_id = v_uid FOR UPDATE;
  UPDATE private.town_yard_seeds SET qty = qty - 1
    WHERE user_id = v_uid AND seed_key = p_seed_key AND qty > 0
    RETURNING qty INTO v_owned;
  IF FOUND THEN
    v_used_seed := true;
    v_price := 0;
    v_free := COALESCE(v_free, 0);
  ELSIF COALESCE(v_free, 0) > 0 THEN');
   if position('v_used_seed := true' in d)=0 then raise exception 'Unexpected planting logic'; end if;
   d := replace(d, '''free_seeds'', v_free,',
    '''seed_inventory'', COALESCE((SELECT jsonb_object_agg(seed_key, qty) FROM private.town_yard_seeds WHERE user_id = v_uid AND qty > 0), ''{}''::jsonb), ''used_seed_inventory'', v_used_seed, ''free_seeds'', v_free,');
   execute d;
 end if;
end $m$;

commit;
