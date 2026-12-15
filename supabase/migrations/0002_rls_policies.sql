-- EduPath Migration 0002: Row Level Security (RLS) Policies

-- Helper functions (SECURITY DEFINER to avoid recursive RLS checks)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  );
$$;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('editor', 'admin', 'super_admin')
  );
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_tag_relations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- PROFILES: user reads/updates own profile; admin/super_admin can read all
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- USER ROLES: user reads own roles; only super_admin can manage roles
CREATE POLICY "user_roles_select_own"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "user_roles_manage_super_admin"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin'));

-- CATEGORIES: public reads active non-archived; staff manages all
CREATE POLICY "categories_select_public"
  ON public.categories FOR SELECT
  USING ((is_active = true AND archived_at IS NULL) OR public.is_staff(auth.uid()));

CREATE POLICY "categories_manage_staff"
  ON public.categories FOR ALL
  USING (public.is_staff(auth.uid()))
  WITH CHECK (public.is_staff(auth.uid()));

-- COURSES: public reads published; staff manages all
CREATE POLICY "courses_select_public"
  ON public.courses FOR SELECT
  USING (status = 'published' OR public.is_staff(auth.uid()));

CREATE POLICY "courses_manage_staff"
  ON public.courses FOR ALL
  USING (public.is_staff(auth.uid()))
  WITH CHECK (public.is_staff(auth.uid()));

-- COURSE TAGS & RELATIONS
CREATE POLICY "course_tags_select_all"
  ON public.course_tags FOR SELECT
  USING (true);

CREATE POLICY "course_tags_manage_staff"
  ON public.course_tags FOR ALL
  USING (public.is_staff(auth.uid()))
  WITH CHECK (public.is_staff(auth.uid()));

CREATE POLICY "course_tag_relations_select_all"
  ON public.course_tag_relations FOR SELECT
  USING (true);

CREATE POLICY "course_tag_relations_manage_staff"
  ON public.course_tag_relations FOR ALL
  USING (public.is_staff(auth.uid()))
  WITH CHECK (public.is_staff(auth.uid()));

-- COURSE LEVELS & CHAPTERS: readable when parent course is published or user is staff
CREATE POLICY "course_levels_select_public"
  ON public.course_levels FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_id AND c.status = 'published'
    )
    OR public.is_staff(auth.uid())
  );

CREATE POLICY "course_levels_manage_staff"
  ON public.course_levels FOR ALL
  USING (public.is_staff(auth.uid()))
  WITH CHECK (public.is_staff(auth.uid()));

CREATE POLICY "chapters_select_public"
  ON public.chapters FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.course_levels cl
      JOIN public.courses c ON c.id = cl.course_id
      WHERE cl.id = level_id AND c.status = 'published'
    )
    OR public.is_staff(auth.uid())
  );

CREATE POLICY "chapters_manage_staff"
  ON public.chapters FOR ALL
  USING (public.is_staff(auth.uid()))
  WITH CHECK (public.is_staff(auth.uid()));

-- LESSONS: public reads published free lessons; staff manages all (premium gating enforced in Fase 8)
CREATE POLICY "lessons_select_public"
  ON public.lessons FOR SELECT
  USING (status = 'published' OR public.is_staff(auth.uid()));

CREATE POLICY "lessons_manage_staff"
  ON public.lessons FOR ALL
  USING (public.is_staff(auth.uid()))
  WITH CHECK (public.is_staff(auth.uid()));

-- ADMIN AUDIT LOGS: only admin and super_admin can view
CREATE POLICY "admin_audit_logs_select_admin"
  ON public.admin_audit_logs FOR SELECT
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));
