-- Hide invite codes for public rooms; block creation of unavailable room types.
do $m$
declare
 x record;
 d text;
begin
 for x in select * from (values
  ('public.ci_get_lobby_state()',
   'WHEN v_uid IS NOT NULL AND (r.creator_id = v_uid OR EXISTS',
   'WHEN v_uid IS NOT NULL AND r.is_public = false AND (r.creator_id = v_uid OR EXISTS'),
  ('public.ci_get_room_detail(uuid)',
   '''invite_code'', CASE WHEN v_is_member OR v_room.creator_id = v_uid THEN',
   '''invite_code'', CASE WHEN v_room.is_public = false AND (v_is_member OR v_room.creator_id = v_uid) THEN'),
  ('public.ci_list_rooms(text,text,text,integer,integer)',
   '''invite_code'', CASE WHEN p.joined OR p.creator_id = v_uid THEN',
   '''invite_code'', CASE WHEN private.ci_room_is_public(p.id) = false AND (p.joined OR p.creator_id = v_uid) THEN'),
  ('public.ci_create_room(text,text,text,jsonb,integer,integer,boolean,text,text,text,text,text)',
   'RETURN jsonb_build_object(''ok'', true, ''room'', to_jsonb(v_room));',
   'RETURN jsonb_build_object(''ok'', true, ''room'', CASE WHEN v_room.is_public THEN to_jsonb(v_room) || jsonb_build_object(''invite_code'', NULL) ELSE to_jsonb(v_room) END);'),
  ('public.ci_create_room(text,text,text,jsonb,integer,integer,boolean,text,text,text,text,text)',
   '  v_is_member := public.is_member();',
   E'  IF p_goal_type IN (''listening'', ''exercise'') THEN\n    RETURN jsonb_build_object(''ok'', false, ''reason'', ''coming_soon'');\n  END IF;\n\n  v_is_member := public.is_member();')
 ) as t(fn,old_text,new_text)
 loop
   d:=pg_get_functiondef(x.fn::regprocedure);
   if position(x.new_text in d)>0 then continue; end if;
   if position(x.old_text in d)=0 then raise exception 'Unexpected definition: %',x.fn; end if;
   execute replace(d,x.old_text,x.new_text);
 end loop;
end $m$;
