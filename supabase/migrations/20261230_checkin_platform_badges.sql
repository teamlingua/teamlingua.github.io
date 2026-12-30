-- Count verified learning check-ins as a study day for the existing partner badge.
create or replace function private.partner_studied(p_user uuid, p_day date)
returns boolean language sql stable security definer
set search_path to 'public','private','pg_temp'
as $function$
  select exists (select 1 from public.daily_question_answers where user_id=p_user and day=p_day)
      or private.completed_daily_goal(p_user,p_day)
      or exists (
        select 1 from public.ci_checkins c
        where c.user_id=p_user and c.day=p_day and not coalesce(c.is_makeup,false)
          and c.goal_type in ('vocab','practice','reading')
      );
$function$;

create or replace function private.ci_checkin_platform_badges()
returns trigger language plpgsql security definer set search_path to ''
as $function$
declare
 r record;
 u uuid;
 other_u uuid;
begin
 -- Title badges use the existing permanent peak-points field.
 update public.profiles p
    set title_peak_points=greatest(coalesce(p.title_peak_points,0),coalesce(p.points,0))
  where p.id=new.user_id
    and coalesce(p.title_peak_points,0)<coalesce(p.points,0);

 if coalesce(new.is_makeup,false) or new.goal_type not in ('vocab','practice','reading') then
   return new;
 end if;

 -- Serialize partner badge checks so simultaneous check-ins by both partners are seen.
 for r in
   select pr.* from public.partner_relations pr
   where pr.ended_at is null and (pr.user_lo=new.user_id or pr.user_hi=new.user_id)
   order by pr.id
   for update
 loop
   if private.partner_streak(r.id)>=7 then
     foreach u in array array[r.user_lo,r.user_hi] loop
       other_u := case when u=r.user_lo then r.user_hi else r.user_lo end;
       insert into public.partner_badges(user_id,badge,relation_id,period,partner_name)
       values(u,'streak7',r.id,'streak7:'||r.id,private.partner_name(other_u))
       on conflict do nothing;
       if found then
         perform private.partner_notify(u,'badge',jsonb_build_object('badge','streak7','name',private.partner_name(other_u)));
       end if;
     end loop;
   end if;
 end loop;
 return new;
end;
$function$;
revoke all on function private.ci_checkin_platform_badges() from public,anon,authenticated;
drop trigger if exists ci_checkin_platform_badges on public.ci_checkins;
create trigger ci_checkin_platform_badges after insert on public.ci_checkins
for each row execute function private.ci_checkin_platform_badges();

create or replace function public.ci_get_badges()
returns jsonb language plpgsql stable security definer set search_path to ''
as $function$
declare
 v_uid uuid := (select auth.uid());
 v_score integer;
 v_king boolean := false;
 v_other_max integer;
 v_tie boolean;
 v_tier text;
begin
 if v_uid is null then
   return jsonb_build_object('ok',false,'reason','not_authenticated');
 end if;
 select greatest(coalesce(points,0),coalesce(title_peak_points,0)) into v_score
 from public.profiles where id=v_uid;
 v_score:=coalesce(v_score,0);

 if v_score>=4500 then
   select max(greatest(coalesce(p.points,0),coalesce(p.title_peak_points,0))) into v_other_max
   from public.profiles p
   join public.room_members m on m.user_id=p.id
   join public.rooms ro on ro.id=m.room_id
   where ro.slug='team-main' and p.id<>v_uid;
   v_king:=v_score>coalesce(v_other_max,0);
 end if;

 select t.period into v_tier from public.active_member_tiers() t where t.user_id=v_uid;
 if v_tier is null then
   if (public.my_membership_status()->>'is_member')::boolean then v_tier:='m'; end if;
 end if;

 return jsonb_build_object(
   'ok',true,'score',v_score,'king',v_king,'membership',v_tier,
   'partner',coalesce((select jsonb_agg(jsonb_build_object('badge',b.badge,'partner',b.partner_name) order by b.created_at desc)
       from public.partner_badges b where b.user_id=v_uid),'[]'::jsonb),
   'pk',coalesce((select jsonb_agg(distinct b.set_no) from public.pk_badges b
       join public.pk_players p on p.id=b.player where p.user_id=v_uid),'[]'::jsonb)
 );
end;
$function$;
revoke all on function public.ci_get_badges() from public,anon;
grant execute on function public.ci_get_badges() to authenticated;
