-- ==============================================================================
-- Vulcan Club Enrollment 2026 — Database Schema & Row Level Security (RLS)
-- Target: Supabase (PostgreSQL 15+)
-- ==============================================================================

-- 1. Enable pgcrypto for UUID generation if not already active
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Create the Admins Allowlist Table
-- Stores authorized email addresses that have administrative clearance
CREATE TABLE IF NOT EXISTS public.admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('superadmin', 'admin', 'reviewer')),
    added_by TEXT DEFAULT 'system',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Index for instant allowlist lookups
CREATE INDEX IF NOT EXISTS idx_admins_email ON public.admins(lower(email));

-- 3. Create the Registrations Table
CREATE TABLE IF NOT EXISTS public.enrollment_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_id TEXT UNIQUE NOT NULL DEFAULT ('VLC-2026-' || upper(substring(md5(random()::text) from 1 for 4))),
    name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
    class_year TEXT NOT NULL CHECK (class_year IN ('2029', '2030')),
    domains TEXT[] NOT NULL CHECK (cardinality(domains) > 0),
    reason TEXT NOT NULL CHECK (char_length(trim(reason)) >= 20),
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'shortlisted', 'rejected', 'accepted')),
    admin_notes TEXT,
    client_meta JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Fast Query Indexes
CREATE INDEX IF NOT EXISTS idx_registrations_status ON public.enrollment_registrations(status);
CREATE INDEX IF NOT EXISTS idx_registrations_class_year ON public.enrollment_registrations(class_year);
CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON public.enrollment_registrations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_registrations_name_trgm ON public.enrollment_registrations(lower(name));

-- 5. Updated_at Trigger
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_registrations_updated_at ON public.enrollment_registrations;
CREATE TRIGGER set_registrations_updated_at
    BEFORE UPDATE ON public.enrollment_registrations
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on both tables
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollment_registrations ENABLE ROW LEVEL SECURITY;

-- Helper security function: Check if current authenticated user is an allowlisted admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM public.admins
        WHERE lower(admins.email) = lower(auth.jwt() ->> 'email')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ------------------------------------------------------------------------------
-- POLICIES FOR `admins` TABLE
-- ------------------------------------------------------------------------------
-- Only allow authenticated admins to view the admin allowlist
DROP POLICY IF EXISTS "Admins can view admin list" ON public.admins;
CREATE POLICY "Admins can view admin list"
    ON public.admins
    FOR SELECT
    TO authenticated
    USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- POLICIES FOR `enrollment_registrations` TABLE
-- ------------------------------------------------------------------------------

-- 1. PUBLIC INSERT ONLY: Anyone (anon or authenticated) can submit an application
-- They CANNOT select, update, or delete existing records.
DROP POLICY IF EXISTS "Public can submit registration" ON public.enrollment_registrations;
CREATE POLICY "Public can submit registration"
    ON public.enrollment_registrations
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- 2. ADMIN SELECT ONLY: Only verified allowlisted admins can read candidate records
DROP POLICY IF EXISTS "Admins can view registrations" ON public.enrollment_registrations;
CREATE POLICY "Admins can view registrations"
    ON public.enrollment_registrations
    FOR SELECT
    TO authenticated
    USING (public.is_admin());

-- 3. ADMIN UPDATE ONLY: Only verified allowlisted admins can update status or notes
DROP POLICY IF EXISTS "Admins can update registrations" ON public.enrollment_registrations;
CREATE POLICY "Admins can update registrations"
    ON public.enrollment_registrations
    FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 4. NO PUBLIC READ/DELETE:
-- No SELECT policy for anon => default deny.
-- No DELETE policy for anon => default deny.
-- Admins can delete if required:
DROP POLICY IF EXISTS "Admins can delete registrations" ON public.enrollment_registrations;
CREATE POLICY "Admins can delete registrations"
    ON public.enrollment_registrations
    FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- Grants for roles
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT INSERT ON TABLE public.enrollment_registrations TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON TABLE public.enrollment_registrations TO authenticated;
GRANT SELECT ON TABLE public.admins TO authenticated;

-- ==============================================================================
-- REALTIME PUBLICATION
-- Enable Supabase Realtime publication for live dashboard updates
-- ==============================================================================
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND tablename = 'enrollment_registrations'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.enrollment_registrations;
    END IF;
END $$;

