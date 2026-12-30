-- Coins-only check-in deposits. Finishers receive exactly their own stake; forfeits are burned.
alter table public.ci_rooms add column deposit_coins integer not null default 0
  check (deposit_coins in (0,20,50,100));

create table public.ci_deposit_pools (
  room_id uuid primary key references public.ci_rooms(id) on delete restrict,
  stake integer not null check (stake in (20,50,100)),
  status text not null default 'held' check (status in ('held','settled')),
  total_staked integer not null default 0,
  total_refunded integer not null default 0,
  total_burned integer not null default 0,
  settled_at timestamptz
);
create table public.ci_deposits (
  room_id uuid not null references public.ci_deposit_pools(room_id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  amount integer not null check (amount in (20,50,100)),
  start_day date not null,
  allowed_misses_per_week integer not null check (allowed_misses_per_week in (1,3)),
  quit_at timestamptz,
  status text not null default 'held' check (status in ('held','refunded','burned')),
  refund_amount integer not null default 0,
  burned_amount integer not null default 0,
  created_at timestamptz not null default now(),
  settled_at timestamptz,
  primary key (room_id,user_id)
);
create index ci_deposits_user_idx on public.ci_deposits(user_id);

alter table public.ci_deposit_pools enable row level security;
alter table public.ci_deposits enable row level security;
revoke all on public.ci_deposit_pools, public.ci_deposits from public, anon, authenticated;
grant select on public.ci_deposits to authenticated;
create policy ci_deposits_select_self on public.ci_deposits for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function private.ci_take_deposit(p_room uuid, p_user uuid)
returns jsonb language plpgsql security definer set search_path to ''
as $$
declare
  r public.ci_rooms;
  before_pts integer;
  after_pts integer;
begin
  select * into r from public.ci_rooms where id=p_room for update;
  if r.deposit_coins = 0 then return jsonb_build_object('ok',true); end if;
  if private.is_points_blocked(p_user) then
    return jsonb_build_object('ok',false,'reason','points_blocked');
  end if;
  if exists(select 1 from public.ci_deposits where room_id=p_room and user_id=p_user) then
    return jsonb_build_object('ok',false,'reason','deposit_already_used');
  end if;
  select coalesce(points,0) into before_pts from public.profiles where id=p_user for update;
  if before_pts is null or before_pts < r.deposit_coins then
    return jsonb_build_object('ok',false,'reason','insufficient_coins','required',r.deposit_coins);
  end if;
  update public.profiles set points=coalesce(points,0)-r.deposit_coins, updated_at=now()
    where id=p_user returning points into after_pts;
  if after_pts is distinct from before_pts-r.deposit_coins then
    raise exception 'ci_deposit_debit_blocked';
  end if;
  perform private.town_coin_ledger_add(p_user,-r.deposit_coins,'checkin_deposit_debit');
  insert into public.ci_deposits(room_id,user_id,amount,start_day,allowed_misses_per_week)
  values(p_room,p_user,r.deposit_coins,private.auckland_today(),
         case when public.is_member() then 3 else 1 end);
  update public.ci_deposit_pools set total_staked=total_staked+r.deposit_coins where room_id=p_room;
  return jsonb_build_object('ok',true,'debited',r.deposit_coins);
end;
$$;

create or replace function public.ci_create_deposit_room(
 p_title text,
 p_description text default '',
 p_goal_type text default 'vocab',
 p_goal_config jsonb default '{}'::jsonb,
 p_duration_days integer default 21,
 p_max_members integer default 6,
 p_is_public boolean default true,
 p_template_id text default 'vocab',
 p_room_mode text default 'season',
 p_goal_label text default '',
 p_time_slot text default '晚上',
 p_join_policy text default 'mid',
 p_deposit integer default 0
) returns jsonb language plpgsql security definer set search_path to ''
as $$
declare
 v_uid uuid := (select auth.uid());
 v_res jsonb;
 v_debit jsonb;
 v_room uuid;
 v_reason text;
begin
 if v_uid is null then return jsonb_build_object('ok',false,'reason','not_authenticated'); end if;
 if p_deposit is null or p_deposit not in (0,20,50,100) then
   return jsonb_build_object('ok',false,'reason','invalid_deposit');
 end if;
 if p_deposit > 0 then
   if coalesce(p_duration_days,0) <> 21 or coalesce(p_join_policy,'mid')='anytime' then
     return jsonb_build_object('ok',false,'reason','deposit_season_only');
   end if;
   if p_goal_type in ('listening','exercise') then
     return jsonb_build_object('ok',false,'reason','coming_soon');
   end if;
 end if;
 begin
   v_res := public.ci_create_room(
     p_title=>p_title,p_description=>p_description,p_goal_type=>p_goal_type,
     p_goal_config=>p_goal_config,p_duration_days=>p_duration_days,p_max_members=>p_max_members,
     p_is_public=>p_is_public,p_template_id=>p_template_id,p_room_mode=>p_room_mode,
     p_goal_label=>p_goal_label,p_time_slot=>p_time_slot,p_join_policy=>p_join_policy);
   if coalesce((v_res->>'ok')::boolean,false) and p_deposit>0 then
     v_room := (v_res->'room'->>'id')::uuid;
     perform set_config('tl.ci_deposit_create',v_room::text,true);
     update public.ci_rooms set deposit_coins=p_deposit where id=v_room;
     perform set_config('tl.ci_deposit_create','',true);
     insert into public.ci_deposit_pools(room_id,stake) values(v_room,p_deposit);
     v_debit := private.ci_take_deposit(v_room,v_uid);
     if not coalesce((v_debit->>'ok')::boolean,false) then
       v_reason := v_debit->>'reason';
       raise exception 'ci_create_deposit_failed';
     end if;
     v_res := jsonb_set(v_res,'{room,deposit_coins}',to_jsonb(p_deposit));
   end if;
 exception when others then
   if sqlerrm='ci_create_deposit_failed' then
     return jsonb_build_object('ok',false,'reason',v_reason,'required',p_deposit);
   elsif sqlerrm='ci_deposit_debit_blocked' then
     return jsonb_build_object('ok',false,'reason','points_blocked');
   else
     raise;
   end if;
 end;
 return v_res;
end;
$$;

-- Protect deposit rooms against direct client changes to settlement rules or deletion.
create or replace function private.ci_guard_deposit_room()
returns trigger language plpgsql security definer set search_path to ''
as $$
begin
 if tg_op='DELETE' then
   if exists(select 1 from public.ci_deposit_pools where room_id=old.id) then
     raise exception 'deposit room must be retained';
   end if;
   return old;
 end if;
 if old.deposit_coins > 0 or new.deposit_coins <> old.deposit_coins then
   if (new.deposit_coins,new.creator_id,new.goal_type,new.goal_config,new.duration_days,
       new.start_date,new.end_date,new.room_mode,new.join_policy,new.status)
      is distinct from
      (old.deposit_coins,old.creator_id,old.goal_type,old.goal_config,old.duration_days,
       old.start_date,old.end_date,old.room_mode,old.join_policy,old.status) then
     if old.deposit_coins=0 and new.deposit_coins>0
        and coalesce(current_setting('tl.ci_deposit_create',true),'') = old.id::text then
       return new;
     end if;
     raise exception 'deposit room rules cannot be changed';
   end if;
 end if;
 return new;
end;
$$;

create trigger ci_guard_deposit_room before update or delete on public.ci_rooms
for each row execute function private.ci_guard_deposit_room();

-- Mark direct membership deletions as quitting, as well as the explicit leave RPC.
create or replace function private.ci_deposit_member_left()
returns trigger language plpgsql security definer set search_path to ''
as $$
declare r public.ci_rooms;
begin
 select * into r from public.ci_rooms where id=old.room_id;
 if r.deposit_coins > 0 then
   perform 1 from public.ci_rooms where id=old.room_id for update;
   -- Deleting the membership after the season ended cannot change the completed season.
   if private.auckland_today() <= r.end_date then
     update public.ci_deposits set quit_at=coalesce(quit_at,now())
      where room_id=old.room_id and user_id=old.user_id and status='held';
   end if;
 end if;
 return old;
end;
$$;
create trigger ci_deposit_member_left before delete on public.ci_room_members
for each row execute function private.ci_deposit_member_left();

create or replace function private.ci_deposit_failed(p_room uuid,p_user uuid,p_through date)
returns boolean language plpgsql stable security definer set search_path to ''
as $$
declare d public.ci_deposits; r public.ci_rooms; w date; e date; missed integer;
begin
 select * into d from public.ci_deposits where room_id=p_room and user_id=p_user;
 if not found then return true; end if;
 if d.quit_at is not null then return true; end if;
 select * into r from public.ci_rooms where id=p_room;
 w := d.start_day;
 while w <= least(p_through,r.end_date) loop
   e := least(w+6,p_through,r.end_date);
   select count(*)::int into missed
     from generate_series(w::timestamp,e::timestamp,interval '1 day') g(day)
    where not exists (
      select 1 from public.ci_checkins c
       where c.room_id=p_room and c.user_id=p_user and c.day=g.day::date
    );
   if missed > d.allowed_misses_per_week then return true; end if;
   w := w+7;
 end loop;
 return false;
end;
$$;

create or replace function private.ci_settle_deposit_room(p_room uuid)
returns jsonb language plpgsql security definer set search_path to ''
as $$
declare
 r public.ci_rooms;
 pool public.ci_deposit_pools;
 d public.ci_deposits;
 before_pts integer;
 after_pts integer;
 refunded integer := 0;
 prev_exempt text;
 burned integer := 0;
begin
 select * into r from public.ci_rooms where id=p_room for update;
 if not found then return jsonb_build_object('ok',false,'reason','room_not_found'); end if;
 select * into pool from public.ci_deposit_pools where room_id=p_room for update;
 if not found then return jsonb_build_object('ok',false,'reason','no_deposit'); end if;
 if pool.status='settled' then
   return jsonb_build_object('ok',true,'already',true,'refunded',pool.total_refunded,'burned',pool.total_burned);
 end if;
 if private.auckland_today() <= r.end_date then
   return jsonb_build_object('ok',false,'reason','season_not_ended');
 end if;

 -- Lock balances in a stable order.
 perform 1 from public.profiles p
  where p.id in (select x.user_id from public.ci_deposits x where x.room_id=p_room)
  order by p.id for update;

 for d in select * from public.ci_deposits where room_id=p_room order by user_id for update loop
   if d.status <> 'held' then raise exception 'inconsistent deposit state'; end if;
   if private.ci_deposit_failed(p_room,d.user_id,r.end_date)
      or not exists(select 1 from public.ci_room_members m where m.room_id=p_room and m.user_id=d.user_id) then
     -- Stake was already debited. Record destruction without debiting the wallet twice.
     select coalesce(points,0) into after_pts from public.profiles where id=d.user_id;
     insert into private.town_coin_ledger(user_id,amount,source,balance_after)
       values(d.user_id,0,'checkin_deposit_burned:'||d.amount,after_pts);
     insert into private.points_award_log(target_id,amount,source,awarded)
       values(d.user_id,-d.amount,'checkin_deposit_burned',0);
     update public.ci_deposits set status='burned',burned_amount=d.amount,settled_at=now()
       where room_id=p_room and user_id=d.user_id;
     burned := burned+d.amount;
   else
     select coalesce(points,0) into before_pts from public.profiles where id=d.user_id;
     prev_exempt := coalesce(current_setting('tl.points_actor_exempt',true),'');
     perform set_config('tl.points_actor_exempt','on',true);
     update public.profiles set points=coalesce(points,0)+d.amount,updated_at=now()
       where id=d.user_id returning points into after_pts;
     perform set_config('tl.points_actor_exempt',prev_exempt,true);
     if after_pts is distinct from before_pts+d.amount then
       raise exception 'ci_deposit_refund_blocked';
     end if;
     perform private.town_coin_ledger_add(d.user_id,d.amount,'checkin_deposit_refund');
     update public.ci_deposits set status='refunded',refund_amount=d.amount,settled_at=now()
       where room_id=p_room and user_id=d.user_id;
     refunded := refunded+d.amount;
   end if;
 end loop;

 if refunded+burned <> pool.total_staked then raise exception 'deposit settlement mismatch'; end if;
 update public.ci_deposit_pools set status='settled',total_refunded=refunded,
   total_burned=burned,settled_at=now() where room_id=p_room;
 return jsonb_build_object('ok',true,'already',false,'refunded',refunded,'burned',burned);
end;
$$;

create or replace function private.ci_settle_due_deposits()
returns integer language plpgsql security definer set search_path to ''
as $$
declare r record; n integer:=0;
begin
 for r in
   select p.room_id from public.ci_deposit_pools p
   join public.ci_rooms cr on cr.id=p.room_id
   where p.status='held' and cr.end_date < private.auckland_today()
   order by p.room_id
 loop
   begin
     perform private.ci_settle_deposit_room(r.room_id);
     n:=n+1;
   exception when others then
     raise warning 'check-in deposit settlement failed for room %: %',r.room_id,sqlerrm;
   end;
 end loop;
 return n;
end;
$$;

create or replace function public.ci_get_deposit_room(p_room_id uuid)
returns jsonb language plpgsql volatile security definer set search_path to ''
as $$
declare
 v_uid uuid := (select auth.uid());
 r public.ci_rooms;
 pool public.ci_deposit_pools;
 mine public.ci_deposits;
begin
 select * into r from public.ci_rooms where id=p_room_id;
 if not found then return jsonb_build_object('ok',false,'reason','room_not_found'); end if;
 if not r.is_public and not exists(
   select 1 from public.ci_deposits d where d.room_id=r.id and d.user_id=v_uid
 ) and not exists(
   select 1 from public.ci_room_members m where m.room_id=r.id and m.user_id=v_uid
 ) and r.creator_id is distinct from v_uid then
   return jsonb_build_object('ok',false,'reason','room_not_found');
 end if;
 select * into pool from public.ci_deposit_pools where room_id=r.id;
 if pool.room_id is not null and pool.status='held' and private.auckland_today()>r.end_date then
   begin
     perform private.ci_settle_deposit_room(r.id);
   exception when others then
     -- Scheduled settlement retries if the current user's coin guard prevents a payout.
     null;
   end;
   select * into pool from public.ci_deposit_pools where room_id=r.id;
 end if;
 select * into mine from public.ci_deposits where room_id=r.id and user_id=v_uid;
 return jsonb_build_object(
   'ok',true,'stake',r.deposit_coins,
   'pool',case when pool.status='held' then pool.total_staked else 0 end,
   'totalStaked',coalesce(pool.total_staked,0),
   'status',coalesce(pool.status,'none'),
   'endDate',r.end_date,
   'totalRefunded',coalesce(pool.total_refunded,0),
   'totalBurned',coalesce(pool.total_burned,0),
   'myStatus',mine.status,
   'myRefund',mine.refund_amount,
   'myFailed',case when mine.user_id is not null then
       case when mine.status='burned' then true when mine.status='refunded' then false
       else private.ci_deposit_failed(r.id,v_uid,private.auckland_today()-1) end
     else null end,
   'myAllowedMisses',mine.allowed_misses_per_week
 );
end;
$$;

create or replace function public.ci_deposit_overview()
returns jsonb language plpgsql stable security definer set search_path to ''
as $$
declare v_uid uuid := (select auth.uid());
begin
 return jsonb_build_object(
  'rooms',coalesce((
    select jsonb_object_agg(r.id::text,jsonb_build_object(
      'stake',r.deposit_coins,
      'pool',case when p.status='held' then p.total_staked else 0 end))
    from public.ci_rooms r join public.ci_deposit_pools p on p.room_id=r.id
    where r.is_public or r.creator_id=v_uid
       or exists(select 1 from public.ci_room_members m where m.room_id=r.id and m.user_id=v_uid)
  ),'{}'::jsonb),
  'history',coalesce((
    select jsonb_agg(jsonb_build_object(
      'roomId',r.id,'title',r.title,'endDate',r.end_date,'amount',d.amount,
      'status',d.status,'refund',d.refund_amount,'burned',d.burned_amount,
      'quit',d.quit_at is not null
    ) order by d.created_at desc)
    from public.ci_deposits d join public.ci_rooms r on r.id=d.room_id
    where v_uid is not null and d.user_id=v_uid
  ),'[]'::jsonb)
 );
end;
$$;

create or replace function public.ci_deposit_by_code(p_code text)
returns jsonb language sql stable security definer set search_path to ''
as $$
 select case when (select auth.uid()) is null then jsonb_build_object('ok',false)
 else coalesce((
   select jsonb_build_object('ok',true,'title',r.title,'stake',r.deposit_coins,'roomId',r.id,
     'joined',exists(select 1 from public.ci_room_members m where m.room_id=r.id and m.user_id=(select auth.uid())))
   from public.ci_rooms r where r.invite_code=upper(btrim(coalesce(p_code,'')))
 ),jsonb_build_object('ok',false)) end;
$$;

create or replace function public.ci_leave_deposit_room(p_room_id uuid)
returns jsonb language plpgsql security definer set search_path to ''
as $$
declare v_uid uuid := (select auth.uid()); r public.ci_rooms;
begin
 if v_uid is null then return jsonb_build_object('ok',false,'reason','not_authenticated'); end if;
 select * into r from public.ci_rooms where id=p_room_id for update;
 if not found or r.deposit_coins=0 then return jsonb_build_object('ok',false,'reason','room_not_found'); end if;
 if private.auckland_today()>r.end_date then
   return jsonb_build_object('ok',false,'reason','room_ended');
 end if;
 delete from public.ci_room_members where room_id=p_room_id and user_id=v_uid;
 if not found then return jsonb_build_object('ok',false,'reason','not_a_member'); end if;
 return jsonb_build_object('ok',true);
end;
$$;

CREATE OR REPLACE FUNCTION public.ci_join_room(p_room_id uuid DEFAULT NULL::uuid, p_invite_code text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_today date := private.auckland_today();
  v_room public.ci_rooms;
  v_cnt integer;
  v_elapsed integer;
  v_code text := upper(btrim(COALESCE(p_invite_code, '')));
  v_debit jsonb;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated');
  END IF;

  IF v_code <> '' THEN
    SELECT * INTO v_room FROM public.ci_rooms WHERE invite_code = v_code LIMIT 1;
  ELSIF p_room_id IS NOT NULL THEN
    SELECT * INTO v_room FROM public.ci_rooms WHERE id = p_room_id AND is_public = true LIMIT 1;
  END IF;

  IF v_room.id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  SELECT * INTO v_room FROM public.ci_rooms WHERE id = v_room.id FOR UPDATE;

  IF v_room.status <> 'active' OR v_room.end_date < v_today THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_ended');
  END IF;

  IF EXISTS (SELECT 1 FROM public.ci_room_members WHERE room_id = v_room.id AND user_id = v_uid) THEN
    RETURN jsonb_build_object('ok', true, 'already_member', true, 'room_id', v_room.id);
  END IF;

  -- Mia's 21-day season rule: Days 1-14 joinable, Day 15+ locked
  v_elapsed := GREATEST(1, (v_today - v_room.start_date) + 1);
  IF v_room.room_mode = 'season' AND v_room.duration_days = 21 AND v_elapsed >= 15 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'season_locked', 'elapsed_days', v_elapsed);
  END IF;

  SELECT count(*) INTO v_cnt FROM public.ci_room_members WHERE room_id = v_room.id;
  IF v_cnt >= v_room.max_members THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_full');
  END IF;

  IF v_room.deposit_coins > 0 THEN
    BEGIN
      v_debit := private.ci_take_deposit(v_room.id, v_uid);
      IF NOT COALESCE((v_debit->>'ok')::boolean, false) THEN RETURN v_debit; END IF;
      INSERT INTO public.ci_room_members (room_id, user_id) VALUES (v_room.id, v_uid);
    EXCEPTION WHEN others THEN
      IF SQLERRM = 'ci_deposit_debit_blocked' THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'points_blocked');
      END IF;
      RAISE;
    END;
  ELSE
    INSERT INTO public.ci_room_members (room_id, user_id)
    VALUES (v_room.id, v_uid)
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN jsonb_build_object('ok', true, 'already_member', false, 'room_id', v_room.id);
END;
$function$
;

-- Serialize check-in insertion with deposit settlement.
create or replace function private.ci_lock_deposit_checkin()
returns trigger language plpgsql security definer set search_path to ''
as $$
begin
 if exists(select 1 from public.ci_deposit_pools where room_id=new.room_id) then
   perform 1 from public.ci_deposit_pools where room_id=new.room_id for share;
   if exists(select 1 from public.ci_deposit_pools where room_id=new.room_id and status='settled') then
     raise exception 'deposit already settled';
   end if;
 end if;
 return new;
end;
$$;
create trigger ci_lock_deposit_checkin before insert on public.ci_checkins
for each row execute function private.ci_lock_deposit_checkin();

revoke all on function private.ci_take_deposit(uuid,uuid),
 private.ci_guard_deposit_room(), private.ci_deposit_member_left(),
 private.ci_deposit_failed(uuid,uuid,date), private.ci_settle_deposit_room(uuid),
 private.ci_settle_due_deposits(), private.ci_lock_deposit_checkin()
 from public,anon,authenticated;

revoke all on function public.ci_create_deposit_room(text,text,text,jsonb,integer,integer,boolean,text,text,text,text,text,integer),
 public.ci_join_room(uuid,text), public.ci_get_deposit_room(uuid),
 public.ci_deposit_overview(), public.ci_deposit_by_code(text),
 public.ci_leave_deposit_room(uuid) from public,anon,authenticated;

grant execute on function public.ci_create_deposit_room(text,text,text,jsonb,integer,integer,boolean,text,text,text,text,text,integer),
 public.ci_join_room(uuid,text), public.ci_get_deposit_room(uuid),
 public.ci_deposit_overview(), public.ci_deposit_by_code(text),
 public.ci_leave_deposit_room(uuid) to authenticated,service_role;
grant execute on function public.ci_get_deposit_room(uuid), public.ci_deposit_overview() to anon;

select cron.schedule('settle-checkin-deposits','*/10 * * * *','select private.ci_settle_due_deposits();');
notify pgrst,'reload schema';
