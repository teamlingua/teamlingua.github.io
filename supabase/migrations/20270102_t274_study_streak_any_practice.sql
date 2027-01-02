
CREATE OR REPLACE FUNCTION private.r51_study_streak_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
declare v_today date := (timezone('Pacific/Auckland', now()))::date;
begin
  if not (current_user in ('postgres', 'supabase_admin')
          and (NEW.study_streak is distinct from OLD.study_streak or NEW.last_study_date is distinct from OLD.last_study_date)) then
    NEW.study_streak := OLD.study_streak;
    NEW.last_study_date := OLD.last_study_date;
  end if;
  if (NEW.last_checkin_date = v_today
      or (NEW.today_date = v_today and coalesce(NEW.today_minutes, 0) > 0)
      or (NEW.questions_done > coalesce(OLD.questions_done, 0))
      or exists (select 1 from public.daily_question_answers a where a.user_id = NEW.id and a.day = v_today)
      or exists (select 1 from public.daily_task_progress d where d.user_id = NEW.id and d.day = v_today and d.main_done_at is not null))
     and NEW.last_study_date is distinct from v_today then
    if NEW.last_study_date = v_today - 1 then
      NEW.study_streak := coalesce(NEW.study_streak, 0) + 1;
    else
      NEW.study_streak := 1;
    end if;
    NEW.last_study_date := v_today;
  end if;
  return NEW;
end
$function$;
