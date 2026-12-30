-- t261: Mia 12-30 report fixes
-- 1) check-in town details: a pet named 团团 is still the user's own pet
do $m$
declare d text;
begin
  d := pg_get_functiondef('public.ci_get_town_details()'::regprocedure);
  d := replace(d, 'and p.name <> ''团团''', '');
  execute d;
end $m$;

-- 2) yard planting can use ordinary seeds earned in the farm/cafe (farm_profiles.seeds)
--    and leftover generic seed packs (town_inventory 'seeds').
create or replace function private.t261_extra_seeds(p_uid uuid)
returns integer
language sql
stable
security definer
set search_path to 'public', 'private', 'pg_temp'
as $$
  select coalesce((select greatest(seeds, 0) from public.farm_profiles where user_id = p_uid), 0)
       + coalesce((select greatest(qty, 0) from public.town_inventory where user_id = p_uid and item_key = 'seeds'), 0);
$$;
revoke all on function private.t261_extra_seeds(uuid) from public, anon, authenticated;

do $m$
declare d text;
begin
  d := pg_get_functiondef('public.town_yard_plant(integer,text)'::regprocedure);
  d := replace(d,
$a$  ELSE
    v_free := 0;
  END IF;$a$,
$b$  ELSIF EXISTS (SELECT 1 FROM public.farm_profiles WHERE user_id = v_uid AND seeds > 0) THEN
    -- t261: cafe / farm ordinary seeds can be planted in the yard
    UPDATE public.farm_profiles SET seeds = seeds - 1, updated_at = now() WHERE user_id = v_uid;
    v_price := 0;
    v_free := 0;
  ELSIF EXISTS (SELECT 1 FROM public.town_inventory WHERE user_id = v_uid AND item_key = 'seeds' AND qty > 0) THEN
    UPDATE public.town_inventory SET qty = qty - 1 WHERE user_id = v_uid AND item_key = 'seeds';
    v_price := 0;
    v_free := 0;
  ELSE
    v_free := 0;
  END IF;$b$);
  d := replace(d,
    '''free_seeds'', v_free,',
    '''free_seeds'', COALESCE(v_free, 0) + private.t261_extra_seeds(v_uid),');
  execute d;
end $m$;

do $m$
declare d text;
begin
  d := pg_get_functiondef('public.town_yard_signin_status()'::regprocedure);
  d := replace(d,
    '''free_seeds'', COALESCE((SELECT qty FROM private.town_yard_free_seeds WHERE user_id = v_uid), 0),',
    '''free_seeds'', COALESCE((SELECT qty FROM private.town_yard_free_seeds WHERE user_id = v_uid), 0) + private.t261_extra_seeds(v_uid),');
  execute d;
end $m$;

-- 3) daily free grant: first login of each Auckland day gives 1 free yard seed + 1 pet snack (checkin_feed)
create table if not exists private.t261_daily_free_grants (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table private.t261_daily_free_grants enable row level security;
revoke all on private.t261_daily_free_grants from public, anon, authenticated;

create or replace function private.t261_daily_free_grant(p_uid uuid)
returns void
language plpgsql
security definer
set search_path to 'public', 'private', 'pg_temp'
as $$
declare v_day date := private.auckland_today();
begin
  if p_uid is null then return; end if;
  insert into private.t261_daily_free_grants(user_id, day) values (p_uid, v_day) on conflict do nothing;
  if not found then return; end if;
  insert into private.town_yard_free_seeds(user_id, qty) values (p_uid, 1)
    on conflict (user_id) do update set qty = private.town_yard_free_seeds.qty + 1;
  insert into public.town_inventory(user_id, item_key, qty, vip_only) values (p_uid, 'checkin_feed', 1, false)
    on conflict (user_id, item_key) do update set qty = public.town_inventory.qty + 1;
exception when others then
  null; -- never block login
end;
$$;
revoke all on function private.t261_daily_free_grant(uuid) from public, anon, authenticated;

do $m$
declare d text;
begin
  d := pg_get_functiondef('public.resolve_daily_login(uuid)'::regprocedure);
  d := replace(d, '  SELECT * INTO rec FROM public.profiles WHERE id = uid FOR UPDATE;',
    '  PERFORM private.t261_daily_free_grant(uid);' || chr(10) || '  SELECT * INTO rec FROM public.profiles WHERE id = uid FOR UPDATE;');
  execute d;
end $m$;
