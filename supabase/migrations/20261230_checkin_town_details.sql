
create or replace function private.platform_pet_food_price(p_item text)
returns integer language sql immutable set search_path to ''
as $$
  select case p_item when 'snack' then 5 when 'meal' then 15 else null end;
$$;
revoke all on function private.platform_pet_food_price(text) from public, anon, authenticated;

do $do$
declare d text;
begin
  d := pg_get_functiondef('public.buy_pet_food(text,uuid)'::regprocedure);
  if position('private.platform_pet_food_price' in d) = 0 then
    if position('v_cost := 5;' in d) = 0 or position('v_cost := 15;' in d) = 0 then
      raise exception 'unexpected buy_pet_food definition';
    end if;
    d := replace(d, 'v_cost := 5;', 'v_cost := private.platform_pet_food_price(''snack'');');
    d := replace(d, 'v_cost := 15;', 'v_cost := private.platform_pet_food_price(''meal'');');
    execute d;
  end if;
end $do$;

create or replace function public.ci_get_town_details()
returns jsonb language plpgsql stable security definer set search_path to ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_today date := private.auckland_today();
  v_pet jsonb := null;
  v_prices jsonb := '{}'::jsonb;
  v_min integer;
  v_max integer;
  v_makeup_room uuid;
  v_makeup_streak integer := 0;
  v_makeups integer := 0;
  v_limit integer := 1;
  v_expires text := null;
  r record;
  n integer;
begin
  select min((s).price), max((s).price) into v_min, v_max
  from (
    select private.town_yard_seed_spec(k) as s
    from unnest(array['strawberry','tomato','carrot','blueberry','sunflower','pumpkin','nightpea','moonmelon']) k
  ) q;
  v_prices := jsonb_build_object(
    'seed', v_min,
    'seedMax', v_max,
    'feed', private.platform_pet_food_price('snack')
  );

  if v_uid is not null then
    select case when p.adopted and coalesce(p.name,'') <> '' and p.name <> '团团'
      then jsonb_build_object('name', p.name) else null end
    into v_pet
    from jsonb_to_record(public.town_owner_pet(v_uid)) as p(adopted boolean, name text);

    select (max(m.expires_at) at time zone 'Pacific/Auckland')::date::text
      into v_expires
      from public.memberships m
     where m.user_id = v_uid and m.starts_at <= now() and m.expires_at > now();

    v_limit := case when public.is_member() then 3 else 1 end;
    select count(*)::int into v_makeups
      from public.ci_checkins c
     where c.user_id = v_uid and c.is_makeup = true
       and (c.created_at at time zone 'Pacific/Auckland')::date >= v_today - 6;

    if v_makeups < v_limit then
      for r in
        select rm.room_id
          from public.ci_room_members rm
          join public.ci_rooms cr on cr.id = rm.room_id
         where rm.user_id = v_uid
           and cr.status = 'active'
           and cr.end_date >= v_today
           and cr.start_date <= v_today - 2
           and cr.goal_type not in ('listening','exercise')
           and exists (select 1 from public.ci_checkins c where c.room_id = rm.room_id and c.user_id = v_uid and c.day = v_today - 2)
           and not exists (select 1 from public.ci_checkins c where c.room_id = rm.room_id and c.user_id = v_uid and c.day in (v_today - 1, v_today))
         order by rm.joined_at
      loop
        -- Count only the uninterrupted run immediately before yesterday.
        select coalesce(min(x.pos), 0)::int into n
        from (
          select d.pos, d.gap
          from (
            select (v_today - 2) - c.day as gap,
                   row_number() over (order by c.day desc) - 1 as pos
              from (select distinct ch.day from public.ci_checkins ch
                     where ch.room_id = r.room_id and ch.user_id = v_uid and ch.day <= v_today - 2) c
          ) d
          where d.gap <> d.pos
        ) x;
        if n = 0 then
          select count(distinct ch.day)::int into n from public.ci_checkins ch
           where ch.room_id = r.room_id and ch.user_id = v_uid and ch.day <= v_today - 2;
        end if;

        if n > v_makeup_streak then
          v_makeup_streak := n;
          v_makeup_room := r.room_id;
        end if;
      end loop;
    end if;
  end if;

  return jsonb_build_object(
    'petName', v_pet->>'name',
    'prices', v_prices,
    'membershipExpires', v_expires,
    'makeupRoomId', v_makeup_room,
    'makeupStreak', v_makeup_streak
  );
end;
$$;
revoke all on function public.ci_get_town_details() from public, anon, authenticated;
grant execute on function public.ci_get_town_details() to anon, authenticated, service_role;
notify pgrst, 'reload schema';
