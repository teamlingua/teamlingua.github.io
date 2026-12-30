-- 元气圈 (yq_*) tables, RLS, indexes, RPCs, and storage bucket

CREATE TABLE IF NOT EXISTS public.yq_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL DEFAULT '' CHECK (char_length(content) <= 500),
  images text[] NOT NULL DEFAULT '{}' CHECK (coalesce(array_length(images, 1), 0) <= 9),
  room_id uuid REFERENCES public.ci_rooms(id) ON DELETE SET NULL,
  room_name text,
  category text,
  streak integer CHECK (streak IS NULL OR streak >= 0),
  like_count integer NOT NULL DEFAULT 0 CHECK (like_count >= 0),
  comment_count integer NOT NULL DEFAULT 0 CHECK (comment_count >= 0),
  report_count integer NOT NULL DEFAULT 0 CHECK (report_count >= 0),
  hidden boolean NOT NULL DEFAULT false,
  is_seed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.yq_likes (
  post_id uuid NOT NULL REFERENCES public.yq_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.yq_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.yq_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL CHECK (char_length(btrim(content)) BETWEEN 1 AND 200),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.yq_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.yq_posts(id) ON DELETE CASCADE,
  reporter_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason text NOT NULL DEFAULT '' CHECK (char_length(reason) <= 200),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (post_id, reporter_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_yq_posts_visible_created
  ON public.yq_posts (created_at DESC, id DESC) WHERE hidden = false;
CREATE INDEX IF NOT EXISTS idx_yq_posts_room_created
  ON public.yq_posts (room_id, created_at DESC) WHERE hidden = false AND room_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_yq_posts_user_created
  ON public.yq_posts (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_yq_likes_user_post
  ON public.yq_likes (user_id, post_id);
CREATE INDEX IF NOT EXISTS idx_yq_comments_post_created
  ON public.yq_comments (post_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_yq_comments_user_created
  ON public.yq_comments (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_yq_reports_post
  ON public.yq_reports (post_id);

-- RLS
ALTER TABLE public.yq_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.yq_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.yq_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.yq_reports ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.yq_posts, public.yq_likes, public.yq_comments, public.yq_reports FROM PUBLIC, anon;
GRANT SELECT, DELETE ON public.yq_posts TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.yq_likes TO authenticated;
GRANT SELECT, DELETE ON public.yq_comments TO authenticated;
GRANT SELECT ON public.yq_reports TO authenticated;

DROP POLICY IF EXISTS yq_posts_select_auth ON public.yq_posts;
CREATE POLICY yq_posts_select_auth ON public.yq_posts
  FOR SELECT TO authenticated
  USING (hidden = false OR user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS yq_posts_delete_own ON public.yq_posts;
CREATE POLICY yq_posts_delete_own ON public.yq_posts
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS yq_likes_select_own ON public.yq_likes;
CREATE POLICY yq_likes_select_own ON public.yq_likes
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS yq_likes_insert_own ON public.yq_likes;
CREATE POLICY yq_likes_insert_own ON public.yq_likes
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS yq_likes_delete_own ON public.yq_likes;
CREATE POLICY yq_likes_delete_own ON public.yq_likes
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS yq_comments_select_auth ON public.yq_comments;
CREATE POLICY yq_comments_select_auth ON public.yq_comments
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.yq_posts p
    WHERE p.id = post_id AND (p.hidden = false OR p.user_id = (SELECT auth.uid()))
  ));

DROP POLICY IF EXISTS yq_comments_delete_own ON public.yq_comments;
CREATE POLICY yq_comments_delete_own ON public.yq_comments
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS yq_reports_select_own ON public.yq_reports;
CREATE POLICY yq_reports_select_own ON public.yq_reports
  FOR SELECT TO authenticated
  USING (reporter_id = (SELECT auth.uid()));

-- Count maintenance triggers
CREATE OR REPLACE FUNCTION private.yq_sync_like_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.yq_posts SET like_count = like_count + 1 WHERE id = NEW.post_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.yq_posts SET like_count = GREATEST(0, like_count - 1) WHERE id = OLD.post_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_yq_likes_count ON public.yq_likes;
CREATE TRIGGER trg_yq_likes_count
  AFTER INSERT OR DELETE ON public.yq_likes
  FOR EACH ROW EXECUTE FUNCTION private.yq_sync_like_count();

CREATE OR REPLACE FUNCTION private.yq_sync_comment_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.yq_posts SET comment_count = comment_count + 1 WHERE id = NEW.post_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.yq_posts SET comment_count = GREATEST(0, comment_count - 1) WHERE id = OLD.post_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_yq_comments_count ON public.yq_comments;
CREATE TRIGGER trg_yq_comments_count
  AFTER INSERT OR DELETE ON public.yq_comments
  FOR EACH ROW EXECUTE FUNCTION private.yq_sync_comment_count();

-- Server-side content safety check (blocks links, obvious ads, and abuse words)
CREATE OR REPLACE FUNCTION private.yq_check_content(p_text text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO ''
AS $$
DECLARE
  t text := lower(coalesce(p_text, ''));
BEGIN
  IF t ~ '(https?://|www\.|t\.me/|bit\.ly/|[a-z0-9-]+\.(com|cn|net|org|io|app|me|co|xyz|top|vip|cc|tv|tk)\y)' THEN
    RETURN '内容不能包含网址或链接';
  END IF;
  IF t ~ '(加微信|加v\y|微信号|vx号|加q\y|代刷|刷单|兼职日结|博彩|赌博|色情|裸聊|办证|高仿|傻逼|操你|妈的|滚蛋|去死|菲教|菲律宾老师)' THEN
    RETURN '内容包含不允许的广告或敏感词，请修改后再发布';
  END IF;
  RETURN NULL;
END;
$$;

-- RPC: List posts (newest first, cursor pagination, scope: all | my_rooms)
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
    SELECT p.id, p.user_id, p.content, p.images, p.room_id, p.room_name, p.category, p.streak,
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

-- RPC: Create post (rate limit 10/day, content safety, image URL check)
CREATE OR REPLACE FUNCTION public.yq_create_post(
  p_content text DEFAULT '',
  p_images text[] DEFAULT '{}',
  p_room_id uuid DEFAULT NULL,
  p_category text DEFAULT NULL,
  p_room_name text DEFAULT NULL,
  p_streak integer DEFAULT NULL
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

  IF char_length(v_content) > 500 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'too_long', 'message', '正文最多 500 字');
  END IF;

  IF coalesce(array_length(v_images, 1), 0) > 9 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'too_many_images', 'message', '最多上传 9 张图片');
  END IF;

  IF v_content = '' AND coalesce(array_length(v_images, 1), 0) = 0 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'empty', 'message', '请写点内容或上传图片');
  END IF;

  v_err := private.yq_check_content(v_content);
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

  INSERT INTO public.yq_posts (user_id, content, images, room_id, room_name, category, streak)
  VALUES (v_uid, v_content, v_images, p_room_id, v_room_title, left(v_cat, 20), CASE WHEN p_streak IS NOT NULL AND p_streak >= 0 THEN p_streak ELSE NULL END)
  RETURNING id, created_at INTO v_id, v_created;

  RETURN jsonb_build_object('ok', true, 'id', v_id, 'createdAt', v_created, 'message', '已发布到元气圈');
END;
$$;

-- RPC: Toggle like
CREATE OR REPLACE FUNCTION public.yq_toggle_like(p_post_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_liked boolean;
  v_count integer;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated', 'message', '请先登录');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.yq_posts WHERE id = p_post_id AND hidden = false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found', 'message', '动态不存在或已隐藏');
  END IF;

  DELETE FROM public.yq_likes WHERE post_id = p_post_id AND user_id = v_uid;
  IF FOUND THEN
    v_liked := false;
  ELSE
    INSERT INTO public.yq_likes (post_id, user_id) VALUES (p_post_id, v_uid) ON CONFLICT DO NOTHING;
    v_liked := true;
  END IF;

  SELECT like_count INTO v_count FROM public.yq_posts WHERE id = p_post_id;
  RETURN jsonb_build_object('ok', true, 'liked', v_liked, 'likeCount', COALESCE(v_count, 0));
END;
$$;

-- RPC: List comments
CREATE OR REPLACE FUNCTION public.yq_list_comments(p_post_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_rows jsonb := '[]'::jsonb;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated', 'comments', '[]'::jsonb);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.yq_posts WHERE id = p_post_id AND (hidden = false OR user_id = v_uid)) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found', 'comments', '[]'::jsonb);
  END IF;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', c.id,
    'userId', c.user_id,
    'authorName', COALESCE(NULLIF(pf.display_name, ''), pf.username, '学习伙伴'),
    'content', c.content,
    'isMine', (c.user_id = v_uid),
    'createdAt', c.created_at
  ) ORDER BY c.created_at ASC), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT id, user_id, content, created_at
    FROM public.yq_comments
    WHERE post_id = p_post_id
    ORDER BY created_at ASC
    LIMIT 50
  ) c
  LEFT JOIN public.profiles pf ON pf.id = c.user_id;

  RETURN jsonb_build_object('ok', true, 'comments', v_rows);
END;
$$;

-- RPC: Add comment (rate limit 50/day, content safety)
CREATE OR REPLACE FUNCTION public.yq_add_comment(p_post_id uuid, p_content text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_today date := private.auckland_today();
  v_content text := btrim(COALESCE(p_content, ''));
  v_err text;
  v_count integer;
  v_id uuid;
  v_created timestamptz;
  v_name text;
  v_total integer;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated', 'message', '请先登录');
  END IF;

  IF v_content = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'empty', 'message', '请输入评论内容');
  END IF;

  IF char_length(v_content) > 200 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'too_long', 'message', '评论最多 200 字');
  END IF;

  v_err := private.yq_check_content(v_content);
  IF v_err IS NOT NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'blocked_content', 'message', v_err);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.yq_posts WHERE id = p_post_id AND hidden = false) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found', 'message', '动态不存在或已隐藏');
  END IF;

  SELECT count(*)::int INTO v_count
  FROM public.yq_comments
  WHERE user_id = v_uid
    AND (created_at AT TIME ZONE 'Pacific/Auckland')::date = v_today;

  IF v_count >= 50 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'rate_limit', 'message', '今天已评论 50 次，明天再来互动吧');
  END IF;

  INSERT INTO public.yq_comments (post_id, user_id, content)
  VALUES (p_post_id, v_uid, v_content)
  RETURNING id, created_at INTO v_id, v_created;

  SELECT COALESCE(NULLIF(display_name, ''), username, '学习伙伴') INTO v_name FROM public.profiles WHERE id = v_uid;
  SELECT comment_count INTO v_total FROM public.yq_posts WHERE id = p_post_id;

  RETURN jsonb_build_object(
    'ok', true,
    'message', '已发表评论',
    'commentCount', COALESCE(v_total, 1),
    'comment', jsonb_build_object(
      'id', v_id,
      'userId', v_uid,
      'authorName', COALESCE(v_name, '学习伙伴'),
      'content', v_content,
      'isMine', true,
      'createdAt', v_created
    )
  );
END;
$$;

-- RPC: Delete own post
CREATE OR REPLACE FUNCTION public.yq_delete_post(p_post_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated', 'message', '请先登录');
  END IF;
  DELETE FROM public.yq_posts WHERE id = p_post_id AND user_id = v_uid;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found', 'message', '动态不存在或无权删除');
  END IF;
  RETURN jsonb_build_object('ok', true, 'message', '已删除动态');
END;
$$;

-- RPC: Report post (auto-hide after 3 reports)
CREATE OR REPLACE FUNCTION public.yq_report_post(p_post_id uuid, p_reason text DEFAULT '')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_owner uuid;
  v_hidden boolean;
  v_reports integer;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated', 'message', '请先登录');
  END IF;

  SELECT user_id, hidden INTO v_owner, v_hidden FROM public.yq_posts WHERE id = p_post_id FOR UPDATE;
  IF v_owner IS NULL OR v_hidden THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found', 'message', '动态不存在或已隐藏');
  END IF;
  IF v_owner = v_uid THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'own_post', 'message', '不能举报自己的动态');
  END IF;

  INSERT INTO public.yq_reports (post_id, reporter_id, reason)
  VALUES (p_post_id, v_uid, left(btrim(COALESCE(p_reason, '')), 200))
  ON CONFLICT (post_id, reporter_id) DO NOTHING;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'already_reported', 'message', '你已经举报过这条动态了');
  END IF;

  UPDATE public.yq_posts
  SET report_count = report_count + 1,
      hidden = (report_count + 1 >= 3)
  WHERE id = p_post_id
  RETURNING report_count, hidden INTO v_reports, v_hidden;

  RETURN jsonb_build_object(
    'ok', true,
    'reportCount', v_reports,
    'hidden', v_hidden,
    'message', CASE WHEN v_hidden THEN '已收到举报，该动态因多次举报已自动隐藏' ELSE '已收到举报，感谢维护社区环境' END
  );
END;
$$;

REVOKE ALL ON FUNCTION public.yq_list_posts(text, timestamptz, integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.yq_create_post(text, text[], uuid, text, text, integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.yq_toggle_like(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.yq_list_comments(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.yq_add_comment(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.yq_delete_post(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.yq_report_post(uuid, text) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.yq_list_posts(text, timestamptz, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.yq_create_post(text, text[], uuid, text, text, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.yq_toggle_like(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.yq_list_comments(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.yq_add_comment(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.yq_delete_post(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.yq_report_post(uuid, text) TO authenticated;

-- Storage bucket: yq-images (public read, per-user folder write/delete)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('yq-images', 'yq-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS yq_images_public_read ON storage.objects;
CREATE POLICY yq_images_public_read ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'yq-images');

DROP POLICY IF EXISTS yq_images_auth_insert ON storage.objects;
CREATE POLICY yq_images_auth_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'yq-images' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

DROP POLICY IF EXISTS yq_images_auth_update ON storage.objects;
CREATE POLICY yq_images_auth_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'yq-images' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text)
  WITH CHECK (bucket_id = 'yq-images' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

DROP POLICY IF EXISTS yq_images_auth_delete ON storage.objects;
CREATE POLICY yq_images_auth_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'yq-images' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

NOTIFY pgrst, 'reload schema';
