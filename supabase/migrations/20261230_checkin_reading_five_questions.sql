-- Graded reading: one article, five questions and a 1–2 sentence reflection.
DO $migration$
DECLARE def text;
BEGIN
 def := pg_get_functiondef('public.ci_submit_checkin(uuid,text,integer,boolean)'::regprocedure);
 IF position('WHERE user_id = v_uid AND day = v_today AND passed = true' in def)=0 THEN
   RAISE EXCEPTION 'reading check-in query not found';
 END IF;
 def := replace(def,
   'WHERE user_id = v_uid AND day = v_today AND passed = true',
   'WHERE user_id = v_uid AND day = v_today AND passed = true AND correct_count >= 4 AND ai_score >= 60 AND jsonb_array_length(answers) = 5');
 EXECUTE def;

 def := pg_get_functiondef('public.ci_create_room(text,text,text,jsonb,integer,integer,boolean,text,text,text,text,text)'::regprocedure);
 IF position('v_label text := left(btrim(COALESCE(p_goal_label, '''')), 60);' in def)=0 THEN
   RAISE EXCEPTION 'create room label not found';
 END IF;
 def := replace(def,
   'v_label text := left(btrim(COALESCE(p_goal_label, '''')), 60);',
   'v_label text := CASE WHEN p_goal_type = ''reading'' THEN ''每天读一篇分级短文 + 5 道理解题（约 10–15 分钟）'' ELSE left(btrim(COALESCE(p_goal_label, '''')), 60) END;');
 EXECUTE def;

 def := pg_get_functiondef('public.ci_get_lobby_state()'::regprocedure);
 IF position('每天分级阅读（' in def)=0 THEN RAISE EXCEPTION 'lobby reading label not found'; END IF;
 def := replace(def, '''每天分级阅读（'' || COALESCE(r.goal_config->>''level'', ''A2'') || ''）''', '''每天读一篇分级短文 + 5 道理解题（约 10–15 分钟）''');
 EXECUTE def;

 def := pg_get_functiondef('public.ci_my_progress_today()'::regprocedure);
 def := replace(def,
   'WHERE user_id = v_uid AND day = v_today AND passed = true',
   'WHERE user_id = v_uid AND day = v_today AND passed = true AND correct_count >= 4 AND ai_score >= 60 AND jsonb_array_length(answers) = 5');
 EXECUTE def;

 def := pg_get_functiondef('public.ci_get_lobby_state()'::regprocedure);
 def := replace(def,
   'WHERE user_id = v_uid AND day = v_today AND passed = true',
   'WHERE user_id = v_uid AND day = v_today AND passed = true AND correct_count >= 4 AND ai_score >= 60 AND jsonb_array_length(answers) = 5');
 EXECUTE def;
END $migration$;

UPDATE public.ci_rooms
SET goal_label='每天读一篇分级短文 + 5 道理解题（约 10–15 分钟）',
    description=CASE
      WHEN description ~ '每天阅读[[:space:]]*[0-9]+[[:space:]]*分钟'
      THEN regexp_replace(description,'每天阅读[[:space:]]*[0-9]+[[:space:]]*分钟','每天读一篇分级短文 + 5 道理解题（约 10–15 分钟）','g')
      ELSE description END
WHERE goal_type='reading';
