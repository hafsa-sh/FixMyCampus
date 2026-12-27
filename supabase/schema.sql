-- 1. DATABASE TABLES

CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL DEFAULT 'student'
        CHECK (role IN ('student', 'admin')),
    roll_no TEXT UNIQUE,
    department TEXT,
    semester INTEGER CHECK (semester BETWEEN 1 AND 8),
    status TEXT NOT NULL DEFAULT 'Active'
        CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_no BIGINT GENERATED ALWAYS AS IDENTITY UNIQUE,
    student_id UUID NOT NULL REFERENCES public.profiles(id),
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (
        category IN (
            'Electrical',
            'Water Supply',
            'Cleanliness',
            'Classroom Equipment',
            'Internet',
            'Other'
        )
    ),
    building TEXT NOT NULL,
    location TEXT NOT NULL,
    description TEXT NOT NULL,
    photo_path TEXT,
    status TEXT NOT NULL DEFAULT 'Pending'
        CHECK (status IN ('Pending', 'In Progress', 'Resolved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL UNIQUE
        REFERENCES public.complaints(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id),
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comments TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.similar_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL
        REFERENCES public.complaints(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (complaint_id, student_id)
);

CREATE TABLE public.status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL
        REFERENCES public.complaints(id) ON DELETE CASCADE,
    updated_by UUID NOT NULL REFERENCES public.profiles(id),
    old_status TEXT NOT NULL
        CHECK (old_status IN ('Pending', 'In Progress', 'Resolved')),
    new_status TEXT NOT NULL
        CHECK (new_status IN ('In Progress', 'Resolved')),
    staff_name TEXT NOT NULL CHECK (TRIM(staff_name) <> ''),
    remarks TEXT NOT NULL CHECK (TRIM(remarks) <> ''),
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (old_status <> new_status),
    CHECK (old_status <> 'Resolved'),
    CHECK (new_status <> 'Resolved' OR verified = TRUE)
);


-- 2. DATABASE INDEXES

CREATE INDEX complaints_student_id_idx
ON public.complaints(student_id);

CREATE INDEX complaints_status_idx
ON public.complaints(status);

CREATE INDEX feedback_student_id_idx
ON public.feedback(student_id);

CREATE INDEX similar_reports_student_id_idx
ON public.similar_reports(student_id);

CREATE INDEX status_history_complaint_id_idx
ON public.status_history(complaint_id);


-- 3. ENABLE ROW LEVEL SECURITY

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.similar_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.status_history ENABLE ROW LEVEL SECURITY;


-- 4. SECURITY HELPER FUNCTIONS

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
          AND role = 'admin'
          AND status = 'Active'
    );
$$;

CREATE OR REPLACE FUNCTION public.is_student()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
          AND role = 'student'
          AND status = 'Active'
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.is_student()
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.is_admin()
TO authenticated;

GRANT EXECUTE ON FUNCTION public.is_student()
TO authenticated;


-- 5. DATABASE PERMISSIONS

REVOKE ALL ON TABLE public.profiles
FROM anon, authenticated;

REVOKE ALL ON TABLE public.complaints
FROM anon, authenticated;

REVOKE ALL ON TABLE public.feedback
FROM anon, authenticated;

REVOKE ALL ON TABLE public.similar_reports
FROM anon, authenticated;

REVOKE ALL ON TABLE public.status_history
FROM anon, authenticated;


GRANT SELECT ON public.profiles TO authenticated;

GRANT UPDATE (
    name,
    roll_no,
    department,
    semester,
    status
)
ON public.profiles TO authenticated;


GRANT SELECT ON public.complaints TO authenticated;

GRANT INSERT (
    student_id,
    title,
    category,
    building,
    location,
    description,
    photo_path
)
ON public.complaints TO authenticated;


GRANT SELECT ON public.feedback TO authenticated;

GRANT INSERT (
    complaint_id,
    student_id,
    rating,
    comments
)
ON public.feedback TO authenticated;


GRANT SELECT ON public.similar_reports TO authenticated;

GRANT INSERT (
    complaint_id,
    student_id
)
ON public.similar_reports TO authenticated;


GRANT SELECT ON public.status_history TO authenticated;


-- 6. PROFILES RLS POLICIES

CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (
    id = auth.uid()
);

CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (
    public.is_admin()
);

CREATE POLICY "Admins can update student profiles"
ON public.profiles
FOR UPDATE
TO authenticated
USING (
    public.is_admin()
    AND role = 'student'
)
WITH CHECK (
    public.is_admin()
    AND role = 'student'
);


-- 7. COMPLAINTS RLS POLICIES

CREATE POLICY "Active users can view complaints"
ON public.complaints
FOR SELECT
TO authenticated
USING (
    public.is_admin()
    OR public.is_student()
);

CREATE POLICY "Students can submit their own complaints"
ON public.complaints
FOR INSERT
TO authenticated
WITH CHECK (
    public.is_student()
    AND student_id = auth.uid()
    AND status = 'Pending'
    AND (
        photo_path IS NULL
        OR (
            (storage.foldername(photo_path))[1] = auth.uid()::text
            AND EXISTS (
                SELECT 1
                FROM storage.objects AS s
                WHERE s.bucket_id = 'complaint-photos'
                  AND s.name = complaints.photo_path
            )
        )
    )
);


-- 8. FEEDBACK RLS POLICIES

CREATE POLICY "Students can view their own feedback"
ON public.feedback
FOR SELECT
TO authenticated
USING (
    public.is_student()
    AND student_id = auth.uid()
);

CREATE POLICY "Admins can view all feedback"
ON public.feedback
FOR SELECT
TO authenticated
USING (
    public.is_admin()
);

CREATE POLICY "Students can submit feedback on resolved complaints"
ON public.feedback
FOR INSERT
TO authenticated
WITH CHECK (
    public.is_student()
    AND student_id = auth.uid()
    AND EXISTS (
        SELECT 1
        FROM public.complaints
        WHERE complaints.id = feedback.complaint_id
          AND complaints.student_id = auth.uid()
          AND complaints.status = 'Resolved'
    )
);


-- 9. SIMILAR REPORTS RLS POLICIES

CREATE POLICY "Students can view their own similar reports"
ON public.similar_reports
FOR SELECT
TO authenticated
USING (
    public.is_student()
    AND student_id = auth.uid()
);

CREATE POLICY "Admins can view all similar reports"
ON public.similar_reports
FOR SELECT
TO authenticated
USING (
    public.is_admin()
);

CREATE POLICY "Students can report similar unresolved issues"
ON public.similar_reports
FOR INSERT
TO authenticated
WITH CHECK (
    public.is_student()
    AND student_id = auth.uid()
    AND EXISTS (
        SELECT 1
        FROM public.complaints
        WHERE complaints.id = similar_reports.complaint_id
          AND complaints.student_id <> auth.uid()
          AND complaints.status <> 'Resolved'
    )
);


-- 10. STATUS HISTORY RLS POLICIES

CREATE POLICY "Admins can view all status history"
ON public.status_history
FOR SELECT
TO authenticated
USING (
    public.is_admin()
);

CREATE POLICY "Students can view their own complaint history"
ON public.status_history
FOR SELECT
TO authenticated
USING (
    public.is_student()
    AND EXISTS (
        SELECT 1
        FROM public.complaints
        WHERE complaints.id = status_history.complaint_id
          AND complaints.student_id = auth.uid()
    )
);


-- 11. COMPLAINT STATUS UPDATE FUNCTION

CREATE OR REPLACE FUNCTION public.update_complaint_status(
    p_complaint_id UUID,
    p_new_status TEXT,
    p_staff_name TEXT,
    p_remarks TEXT,
    p_verified BOOLEAN DEFAULT FALSE
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_old_status TEXT;
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Unauthorized access';
    END IF;

    SELECT status
    INTO v_old_status
    FROM public.complaints
    WHERE id = p_complaint_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Complaint not found';
    END IF;

    IF v_old_status = 'Resolved' THEN
        RAISE EXCEPTION 'Complaint is already resolved';
    END IF;

    IF p_new_status IS NULL
       OR p_new_status NOT IN ('In Progress', 'Resolved') THEN
        RAISE EXCEPTION 'Invalid status';
    END IF;

    IF v_old_status = p_new_status THEN
        RAISE EXCEPTION 'Status is already the same';
    END IF;

    IF p_staff_name IS NULL
       OR TRIM(p_staff_name) = '' THEN
        RAISE EXCEPTION 'Staff name is required';
    END IF;

    IF p_remarks IS NULL
       OR TRIM(p_remarks) = '' THEN
        RAISE EXCEPTION 'Remarks are required';
    END IF;

    -- Backend maximum length validation

    IF CHAR_LENGTH(TRIM(p_staff_name)) > 100 THEN
        RAISE EXCEPTION 'Staff name cannot exceed 100 characters';
    END IF;

    IF CHAR_LENGTH(TRIM(p_remarks)) > 1000 THEN
        RAISE EXCEPTION 'Remarks cannot exceed 1000 characters';
    END IF;

    IF p_new_status = 'Resolved'
       AND p_verified IS NOT TRUE THEN
        RAISE EXCEPTION 'Maintenance verification is required';
    END IF;

    UPDATE public.complaints
    SET status = p_new_status,
        updated_at = NOW()
    WHERE id = p_complaint_id;

    INSERT INTO public.status_history (
        complaint_id,
        updated_by,
        old_status,
        new_status,
        staff_name,
        remarks,
        verified
    )
    VALUES (
        p_complaint_id,
        auth.uid(),
        v_old_status,
        p_new_status,
        TRIM(p_staff_name),
        TRIM(p_remarks),
        COALESCE(p_verified, FALSE)
    );
END;
$$;

REVOKE ALL ON FUNCTION public.update_complaint_status(
    UUID, TEXT, TEXT, TEXT, BOOLEAN
)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.update_complaint_status(
    UUID, TEXT, TEXT, TEXT, BOOLEAN
)
TO authenticated;

-- 12. REALTIME CONFIGURATION

DO $$
DECLARE
    table_name TEXT;
BEGIN
    FOREACH table_name IN ARRAY ARRAY[
        'profiles',
        'complaints',
        'feedback',
        'similar_reports',
        'status_history'
    ]
    LOOP
        IF NOT EXISTS (
            SELECT 1
            FROM pg_publication_tables
            WHERE pubname = 'supabase_realtime'
              AND schemaname = 'public'
              AND tablename = table_name
        ) THEN
            EXECUTE format(
                'ALTER PUBLICATION supabase_realtime ADD TABLE public.%I',
                table_name
            );
        END IF;
    END LOOP;
END $$;


-- 13. Complaint photo storage

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'complaint-photos',
    'complaint-photos',
    false,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
);

CREATE POLICY "Active students can upload their own complaint photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'complaint-photos'
    AND public.is_student()
    AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Active users can view complaint photos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'complaint-photos'
    AND (
        public.is_student()
        OR public.is_admin()
    )
    AND (
        (storage.foldername(name))[1] = auth.uid()::text
        OR EXISTS (
            SELECT 1
            FROM public.complaints AS c
            WHERE c.photo_path = storage.objects.name
        )
    )
);

CREATE POLICY "Active students can delete their unused complaint photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'complaint-photos'
    AND public.is_student()
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND NOT EXISTS (
        SELECT 1
        FROM public.complaints AS c
        WHERE c.photo_path = storage.objects.name
    )
);

-- Service role permissions for secure student registration
GRANT SELECT, INSERT
ON public.profiles
TO service_role;

-- Restrict unnecessary service role permissions
REVOKE REFERENCES, TRIGGER, TRUNCATE
ON TABLE
    public.profiles,
    public.complaints,
    public.feedback,
    public.similar_reports,
    public.status_history
FROM service_role;

-- 14. Profile picture management

-- 14.1. Optional profile picture path

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS avatar_path TEXT;


-- 14.2. Private profile picture storage

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'profile-pictures',
    'profile-pictures',
    false,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;


-- 14.3. Profile picture storage policies

CREATE POLICY "Users can upload own profile picture"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'profile-pictures'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
    AND (
        public.is_student()
        OR public.is_admin()
    )
);

CREATE POLICY "Users can read own profile pictures"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'profile-pictures'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
    AND (
        public.is_student()
        OR public.is_admin()
    )
);

-- Profile picture deletion is restricted to controlled
-- administrative maintenance.
-- Client-side deletion is disabled to prevent race
-- conditions between image assignment and deletion.

DROP POLICY IF EXISTS
    "Users can delete own unlinked profile pictures"
ON storage.objects;


-- 14.4. Secure profile picture update function

CREATE OR REPLACE FUNCTION public.update_profile_avatar(
    p_avatar_path TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_old_path TEXT;
BEGIN
    -- Verify authentication
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    -- Verify active account and lock profile
    SELECT avatar_path
    INTO v_old_path
    FROM public.profiles
    WHERE id = v_user_id
      AND status = 'Active'
      AND role IN ('student', 'admin')
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Unauthorized account';
    END IF;

    -- Validate new picture if provided
    IF p_avatar_path IS NOT NULL THEN

        IF length(p_avatar_path) > 500
           OR btrim(p_avatar_path) = '' THEN
            RAISE EXCEPTION 'Invalid profile picture path';
        END IF;

        -- User must own the folder
        IF (storage.foldername(p_avatar_path))[1]
           IS DISTINCT FROM v_user_id::TEXT THEN
            RAISE EXCEPTION 'Invalid picture ownership';
        END IF;

        -- Picture must exist in correct bucket
        IF NOT EXISTS (
            SELECT 1
            FROM storage.objects
            WHERE bucket_id = 'profile-pictures'
              AND name = p_avatar_path
        ) THEN
            RAISE EXCEPTION 'Profile picture does not exist';
        END IF;

    END IF;

    -- Update only the current user's picture
    UPDATE public.profiles
    SET avatar_path = p_avatar_path
    WHERE id = v_user_id;

    -- Return previous path for cleanup
    RETURN v_old_path;
END;
$$;


-- 14.5. Restrict function execution permissions

REVOKE ALL
ON FUNCTION public.update_profile_avatar(TEXT)
FROM PUBLIC, anon;

GRANT EXECUTE
ON FUNCTION public.update_profile_avatar(TEXT)
TO authenticated;