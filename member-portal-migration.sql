-- JUFRA Manyama Member Portal: safe member quiz-result listing
-- Run in Supabase SQL Editor after the formation quiz tables exist.
-- Returns only the signed-in member's own results for quizzes whose show_results flag is enabled.

CREATE OR REPLACE FUNCTION public.jufra_get_member_quiz_results()
RETURNS TABLE (
    attempt_id uuid,
    quiz_id uuid,
    quiz_title text,
    attempt_number integer,
    score numeric,
    total_points numeric,
    status text,
    submitted_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_member_id uuid;
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid()
          AND p.active = true
          AND p.role = 'member'
    ) THEN
        RAISE EXCEPTION 'Active member account required';
    END IF;

    SELECT m.id INTO v_member_id
    FROM public.members m
    WHERE m.profile_id = auth.uid()
      AND m.membership_status = 'Active'
    LIMIT 1;

    IF v_member_id IS NULL THEN
        RAISE EXCEPTION 'Active member record not linked';
    END IF;

    RETURN QUERY
    SELECT a.id, a.quiz_id, q.title, a.attempt_number,
           CASE WHEN a.status = 'graded' AND q.show_results = true THEN a.score ELSE NULL END,
           CASE WHEN a.status = 'graded' AND q.show_results = true THEN a.total_points ELSE NULL END,
           a.status, a.submitted_at
    FROM public.formation_quiz_attempts a
    JOIN public.formation_quizzes q ON q.id = a.quiz_id
    WHERE a.member_id = v_member_id
      AND q.show_results = true
      AND a.status IN ('submitted','graded')
    ORDER BY a.submitted_at DESC NULLS LAST;
END;
$$;

REVOKE ALL ON FUNCTION public.jufra_get_member_quiz_results() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.jufra_get_member_quiz_results() FROM anon;
GRANT EXECUTE ON FUNCTION public.jufra_get_member_quiz_results() TO authenticated;

-- Member read access for their own formation records and stage-appropriate published content.
-- Existing teacher/Minister management policies remain in place.

DROP POLICY IF EXISTS "Members can view their own formation attendance" ON public.formation_attendance;
CREATE POLICY "Members can view their own formation attendance"
ON public.formation_attendance FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.members m
        JOIN public.profiles p ON p.id = m.profile_id
        WHERE m.id = formation_attendance.member_id
          AND m.profile_id = auth.uid()
          AND m.membership_status = 'Active'
          AND p.active = true AND p.role = 'member'
    )
);

DROP POLICY IF EXISTS "Members can view sessions they attended" ON public.formation_sessions;
CREATE POLICY "Members can view sessions they attended"
ON public.formation_sessions FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.formation_attendance a
        JOIN public.members m ON m.id = a.member_id
        JOIN public.profiles p ON p.id = m.profile_id
        WHERE a.session_id = formation_sessions.id
          AND m.profile_id = auth.uid()
          AND m.membership_status = 'Active'
          AND p.active = true AND p.role = 'member'
    )
);

DROP POLICY IF EXISTS "Members can view their own formation progress" ON public.member_formation_progress;
CREATE POLICY "Members can view their own formation progress"
ON public.member_formation_progress FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.members m
        JOIN public.profiles p ON p.id = m.profile_id
        WHERE m.id = member_formation_progress.member_id
          AND m.profile_id = auth.uid()
          AND m.membership_status = 'Active'
          AND p.active = true AND p.role = 'member'
    )
);

DROP POLICY IF EXISTS "Members can view published formation lessons for their stage" ON public.formation_lessons;
CREATE POLICY "Members can view published formation lessons for their stage"
ON public.formation_lessons FOR SELECT TO authenticated
USING (
    status = 'published'
    AND EXISTS (
        SELECT 1 FROM public.members m
        JOIN public.profiles p ON p.id = m.profile_id
        WHERE m.profile_id = auth.uid()
          AND m.membership_status = 'Active'
          AND p.active = true AND p.role = 'member'
          AND (formation_lessons.formation_stage IS NULL OR formation_lessons.formation_stage = m.formation_stage)
    )
);

DROP POLICY IF EXISTS "Members can view published learning resources for their stage" ON public.formation_resources;
CREATE POLICY "Members can view published learning resources for their stage"
ON public.formation_resources FOR SELECT TO authenticated
USING (
    published = true
    AND EXISTS (
        SELECT 1 FROM public.members m
        JOIN public.profiles p ON p.id = m.profile_id
        WHERE m.profile_id = auth.uid()
          AND m.membership_status = 'Active'
          AND p.active = true AND p.role = 'member'
          AND (formation_resources.formation_stage IS NULL OR formation_resources.formation_stage = m.formation_stage)
    )
);
