-- Resolve a room invitation without exposing private invite codes.
CREATE OR REPLACE FUNCTION public.ci_resolve_room_invite(p_code text)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
declare
 u uuid:=(select auth.uid());
 c text:=btrim(coalesce(p_code,''));
 r public.ci_rooms;
 t date:=private.auckland_today();
 mem boolean;
 n integer;
 days integer;
begin
 if c='' or length(c)>100 then return jsonb_build_object('ok',false,'reason','room_not_found'); end if;
 if c ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
   select * into r from public.ci_rooms x where x.id=c::uuid
    and (x.is_public or (u is not null and exists(select 1 from public.ci_room_members m where m.room_id=x.id and m.user_id=u)));
 else
   select * into r from public.ci_rooms x where x.invite_code=upper(c);
 end if;
 if r.id is null then return jsonb_build_object('ok',false,'reason','room_not_found'); end if;
 if r.status<>'active' or r.end_date<t then return jsonb_build_object('ok',false,'reason','room_ended'); end if;
 mem:=u is not null and exists(select 1 from public.ci_room_members m where m.room_id=r.id and m.user_id=u);
 select count(*)::int into n from public.ci_room_members m where m.room_id=r.id;
 days:=greatest(1,(t-r.start_date)+1);
 return jsonb_build_object('ok',true,'authenticated',u is not null,'room',jsonb_build_object(
  'uuid',r.id,'name',r.title,
  'templateKey',case r.goal_type when 'practice' then 'quiz' when 'early_rise' then 'early' else r.goal_type end,
  'goalLabel',case when coalesce(r.goal_label,'')<>'' then r.goal_label
    when r.goal_type='reading' then '每天读一篇分级短文 + 5 道理解题（约 10–15 分钟）'
    when r.goal_type='vocab' then '每天背 ' || coalesce(r.goal_config->>'target_words','10') || ' 个单词'
    when r.goal_type='practice' then '每天刷 ' || coalesce(r.goal_config->>'target_count','5') || ' 道题或 1 局擂台'
    when r.goal_type='early_rise' then '每天 ' || coalesce(r.goal_config->>'target_time','06:30') || ' 前后 30 分钟早起'
    else r.title end,
  'goalConfig',coalesce(r.goal_config,'{}'::jsonb),
  'memberCount',n,'capacity',r.max_members,
  'deposit',r.deposit_coins,'effectiveDeposit',r.deposit_coins,
  'joined',mem,'mine',u is not null and r.creator_id=u,
  'hostName',coalesce((select coalesce(nullif(p.display_name,''),p.username,'学习伙伴') from public.profiles p where p.id=r.creator_id),'学习伙伴'),
  'doneToday',u is not null and exists(select 1 from public.ci_checkins ch where ch.room_id=r.id and ch.user_id=u and ch.day=t),
  'timeSlot',r.time_slot,'city','新西兰 / 线上',
  'status',case when r.is_public then 'open' else 'private' end,
  'inviteCode',case when not r.is_public and mem then r.invite_code else null end,
  'ageDays',days,'seasonDay',days,'intensity','标准',
  'joinPolicy',r.join_policy,
  'locked',((r.join_policy='locked' and days>1) or (r.join_policy='mid' and r.room_mode='season' and r.duration_days=21 and days>=15)),
  'teammates','[]'::jsonb
 ));
end;
$function$;
REVOKE ALL ON FUNCTION public.ci_resolve_room_invite(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ci_resolve_room_invite(text) TO anon, authenticated;
