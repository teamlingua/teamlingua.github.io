ALTER TABLE public.yq_posts ADD COLUMN IF NOT EXISTS title text;
ALTER TABLE public.yq_posts DROP CONSTRAINT IF EXISTS yq_posts_title_len;
ALTER TABLE public.yq_posts ADD CONSTRAINT yq_posts_title_len CHECK (title IS NULL OR char_length(title) <= 20);

DROP FUNCTION IF EXISTS public.yq_create_post(text, text[], uuid, text, text, integer);

CREATE OR REPLACE FUNCTION public.yq_create_post(
  p_content text DEFAULT '',
  p_images text[] DEFAULT '{}',
  p_room_id uuid DEFAULT NULL,
  p_category text DEFAULT NULL,
  p_room_name text DEFAULT NULL,
  p_streak integer DEFAULT NULL,
  p_title text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_today date := private.auckland_today();
  v_content text := btrim(COALESCE(p_content, ''));
  v_title text := NULLIF(btrim(COALESCE(p_title, '')), '');
  v_images text[] := COALESCE(p_images, '{}'::text[]);
  v_err text;
  v_count integer;
  v_img text;
  v_prefix text;
  v_room_title text := NULLIF(btrim(COALESCE(p_room_name, '')), '');
  v_cat text := NULLIF(btrim(COALESCE(p_category, '')), '');
  v_id uuid;
  v_created timestamptz;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated', 'message', '请先登录 TeamLingua 账号');
  END IF;

  IF v_title IS NOT NULL AND char_length(v_title) > 20 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'title_too_long', 'message', '标题最多 20 字');
  END IF;

  IF char_length(v_content) > 500 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'too_long', 'message', '正文最多 500 字');
  END IF;

  IF coalesce(array_length(v_images, 1), 0) > 9 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'too_many_images', 'message', '最多上传 9 张图片');
  END IF;

  IF v_content = '' AND v_title IS NULL AND coalesce(array_length(v_images, 1), 0) = 0 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'empty', 'message', '请写点内容或上传图片');
  END IF;

  v_err := private.yq_check_content(v_content);
  IF v_err IS NULL AND v_title IS NOT NULL THEN
    v_err := private.yq_check_content(v_title);
  END IF;
  IF v_err IS NOT NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'blocked_content', 'message', v_err);
  END IF;

  v_prefix := 'https://abcwiryhsqenehhrvojs.supabase.co/storage/v1/object/public/yq-images/' || v_uid::text || '/';
  FOREACH v_img IN ARRAY v_images LOOP
    IF left(v_img, char_length(v_prefix)) <> v_prefix OR position('..' in v_img) > 0 THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'invalid_image', 'message', '图片地址无效，请重新上传');
    END IF;
  END LOOP;

  SELECT count(*)::int INTO v_count
  FROM public.yq_posts
  WHERE user_id = v_uid
    AND (created_at AT TIME ZONE 'Pacific/Auckland')::date = v_today;

  IF v_count >= 10 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'rate_limit', 'message', '今天已发布 10 条动态，明天再来发吧');
  END IF;

  IF p_room_id IS NOT NULL THEN
    SELECT title INTO v_room_title FROM public.ci_rooms WHERE id = p_room_id;
    IF v_room_title IS NULL THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found', 'message', '关联的打卡房间不存在');
    END IF;
  END IF;

  INSERT INTO public.yq_posts (user_id, content, images, room_id, room_name, category, streak, title)
  VALUES (v_uid, v_content, v_images, p_room_id, v_room_title, left(v_cat, 20), CASE WHEN p_streak IS NOT NULL AND p_streak >= 0 THEN p_streak ELSE NULL END, v_title)
  RETURNING id, created_at INTO v_id, v_created;

  RETURN jsonb_build_object('ok', true, 'id', v_id, 'createdAt', v_created, 'message', '已发布到元气圈');
END;
$$;

REVOKE ALL ON FUNCTION public.yq_create_post(text, text[], uuid, text, text, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.yq_create_post(text, text[], uuid, text, text, integer, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.yq_list_posts(
  p_scope text DEFAULT 'all',
  p_before timestamptz DEFAULT NULL,
  p_limit integer DEFAULT 12
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_lim integer := LEAST(GREATEST(COALESCE(p_limit, 12), 1), 20);
  v_rows jsonb := '[]'::jsonb;
  v_has_more boolean := false;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated', 'posts', '[]'::jsonb, 'hasMore', false);
  END IF;

  WITH base AS (
    SELECT p.id, p.user_id, p.title, p.content, p.images, p.room_id, p.room_name, p.category, p.streak,
           p.like_count, p.comment_count, p.created_at,
           COALESCE(NULLIF(pf.display_name, ''), pf.username, '学习伙伴') AS author_name,
           EXISTS (SELECT 1 FROM public.yq_likes l WHERE l.post_id = p.id AND l.user_id = v_uid) AS liked_by_me,
           EXISTS (SELECT 1 FROM public.yq_reports r WHERE r.post_id = p.id AND r.reporter_id = v_uid) AS reported_by_me
    FROM public.yq_posts p
    LEFT JOIN public.profiles pf ON pf.id = p.user_id
    WHERE p.hidden = false
      AND (p_before IS NULL OR p.created_at < p_before)
      AND (
        COALESCE(p_scope, 'all') <> 'my_rooms'
        OR p.room_id IN (SELECT m.room_id FROM public.ci_room_members m WHERE m.user_id = v_uid)
      )
    ORDER BY p.created_at DESC, p.id DESC
    LIMIT v_lim + 1
  ),
  trimmed AS (
    SELECT * FROM base LIMIT v_lim
  )
  SELECT
    COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', t.id,
        'userId', t.user_id,
        'authorName', t.author_name,
        'title', t.title,
        'content', t.content,
        'images', to_jsonb(t.images),
        'roomId', t.room_id,
        'roomName', t.room_name,
        'category', t.category,
        'streak', t.streak,
        'likeCount', t.like_count,
        'commentCount', t.comment_count,
        'likedByMe', t.liked_by_me,
        'reportedByMe', t.reported_by_me,
        'isMine', (t.user_id = v_uid),
        'createdAt', t.created_at
      ) ORDER BY t.created_at DESC, t.id DESC)
      FROM trimmed t
    ), '[]'::jsonb),
    ((SELECT count(*) FROM base) > v_lim)
  INTO v_rows, v_has_more;

  RETURN jsonb_build_object('ok', true, 'posts', v_rows, 'hasMore', v_has_more);
END;
$$;

NOTIFY pgrst, 'reload schema';
