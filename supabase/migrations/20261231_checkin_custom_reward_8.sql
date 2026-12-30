DO $migration$
DECLARE
  def text;
  old_part text := E'    WHEN v_room.goal_type = ''practice'' THEN 8\n';
BEGIN
  def := pg_get_functiondef('public.ci_submit_checkin(uuid,text,integer,boolean)'::regprocedure);
  IF position('WHEN v_room.goal_type = ''exercise'' THEN 8' in def) > 0 THEN
    RETURN;
  END IF;
  IF position(old_part in def) = 0 THEN
    RAISE EXCEPTION 'Expected check-in reward definition not found';
  END IF;
  def := replace(def, old_part, E'    WHEN v_room.goal_type IN (''practice'', ''exercise'') THEN 8\n');
  EXECUTE def;
END
$migration$;
