-- =============================================
-- Supabase Row Level Security (RLS) Policies
-- =============================================

-- First, let's disable RLS temporarily to see current state
-- Run these commands in your Supabase SQL Editor

-- 1. Check current RLS status
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('company_profile', 'candidates', 'jobs', 'job_applications');

-- 2. Enable RLS on all tables (if not already enabled)
ALTER TABLE public.company_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Create job_applications table if it doesn't exist and enable RLS
CREATE TABLE IF NOT EXISTS public.job_applications (
    id BIGSERIAL PRIMARY KEY,
    candidate_id BIGINT REFERENCES public.candidates(id) ON DELETE CASCADE,
    job_id BIGINT REFERENCES public.jobs(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;

-- =============================================
-- COMPANY_PROFILE TABLE POLICIES
-- =============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can insert their own company profile" ON public.company_profile;
DROP POLICY IF EXISTS "Users can view their own company profile" ON public.company_profile;
DROP POLICY IF EXISTS "Users can update their own company profile" ON public.company_profile;
DROP POLICY IF EXISTS "Users can delete their own company profile" ON public.company_profile;

-- Allow authenticated users to insert company profiles
CREATE POLICY "Users can insert company profiles" 
ON public.company_profile FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- Allow users to view their own company profile
CREATE POLICY "Users can view their own company profile" 
ON public.company_profile FOR SELECT 
TO authenticated 
USING (
    id::text = auth.jwt()->>'company_id' OR
    auth.jwt()->>'role' = 'admin'
);

-- Allow users to update their own company profile
CREATE POLICY "Users can update their own company profile" 
ON public.company_profile FOR UPDATE 
TO authenticated 
USING (
    id::text = auth.jwt()->>'company_id' OR
    auth.jwt()->>'role' = 'admin'
)
WITH CHECK (
    id::text = auth.jwt()->>'company_id' OR
    auth.jwt()->>'role' = 'admin'
);

-- Allow users to delete their own company profile
CREATE POLICY "Users can delete their own company profile" 
ON public.company_profile FOR DELETE 
TO authenticated 
USING (
    id::text = auth.jwt()->>'company_id' OR
    auth.jwt()->>'role' = 'admin'
);

-- =============================================
-- CANDIDATES TABLE POLICIES
-- =============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can insert their own candidate profile" ON public.candidates;
DROP POLICY IF EXISTS "Users can view their own candidate profile" ON public.candidates;
DROP POLICY IF EXISTS "Users can update their own candidate profile" ON public.candidates;
DROP POLICY IF EXISTS "Users can delete their own candidate profile" ON public.candidates;

-- Allow authenticated users to insert candidate profiles
CREATE POLICY "Users can insert candidate profiles" 
ON public.candidates FOR INSERT 
TO authenticated 
WITH CHECK (email = auth.jwt()->>'email');

-- Allow users to view their own candidate profile
CREATE POLICY "Users can view their own candidate profile" 
ON public.candidates FOR SELECT 
TO authenticated 
USING (
    email = auth.jwt()->>'email' OR
    auth.jwt()->>'role' = 'admin'
);

-- Allow users to update their own candidate profile
CREATE POLICY "Users can update their own candidate profile" 
ON public.candidates FOR UPDATE 
TO authenticated 
USING (email = auth.jwt()->>'email')
WITH CHECK (email = auth.jwt()->>'email');

-- Allow users to delete their own candidate profile
CREATE POLICY "Users can delete their own candidate profile" 
ON public.candidates FOR DELETE 
TO authenticated 
USING (email = auth.jwt()->>'email');

-- =============================================
-- JOBS TABLE POLICIES
-- =============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view jobs" ON public.jobs;
DROP POLICY IF EXISTS "Companies can insert jobs" ON public.jobs;
DROP POLICY IF EXISTS "Companies can update their own jobs" ON public.jobs;
DROP POLICY IF EXISTS "Companies can delete their own jobs" ON public.jobs;

-- Allow anyone (including anonymous users) to view jobs
CREATE POLICY "Anyone can view jobs" 
ON public.jobs FOR SELECT 
TO public 
USING (is_active = true);

-- Allow authenticated users with company_id to insert jobs
CREATE POLICY "Companies can insert jobs" 
ON public.jobs FOR INSERT 
TO authenticated 
WITH CHECK (
    auth.jwt()->>'company_id' IS NOT NULL AND
    company_id::text = auth.jwt()->>'company_id'
);

-- Allow companies to update their own jobs
CREATE POLICY "Companies can update their own jobs" 
ON public.jobs FOR UPDATE 
TO authenticated 
USING (
    company_id::text = auth.jwt()->>'company_id' OR
    auth.jwt()->>'role' = 'admin'
)
WITH CHECK (
    company_id::text = auth.jwt()->>'company_id' OR
    auth.jwt()->>'role' = 'admin'
);

-- Allow companies to delete their own jobs
CREATE POLICY "Companies can delete their own jobs" 
ON public.jobs FOR DELETE 
TO authenticated 
USING (
    company_id::text = auth.jwt()->>'company_id' OR
    auth.jwt()->>'role' = 'admin'
);

-- =============================================
-- JOB_APPLICATIONS TABLE POLICIES
-- =============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Candidates can insert job applications" ON public.job_applications;
DROP POLICY IF EXISTS "Users can view their own job applications" ON public.job_applications;
DROP POLICY IF EXISTS "Companies can view applications for their jobs" ON public.job_applications;
DROP POLICY IF EXISTS "Candidates can update their own applications" ON public.job_applications;

-- Allow candidates to insert job applications
CREATE POLICY "Candidates can insert job applications" 
ON public.job_applications FOR INSERT 
TO authenticated 
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.candidates 
        WHERE id = candidate_id 
        AND email = auth.jwt()->>'email'
    )
);

-- Allow candidates to view their own applications
CREATE POLICY "Candidates can view their own applications" 
ON public.job_applications FOR SELECT 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM public.candidates 
        WHERE id = candidate_id 
        AND email = auth.jwt()->>'email'
    ) OR
    -- Allow companies to view applications for their jobs
    EXISTS (
        SELECT 1 FROM public.jobs j
        WHERE j.id = job_id 
        AND j.company_id::text = auth.jwt()->>'company_id'
    ) OR
    auth.jwt()->>'role' = 'admin'
);

-- Allow candidates to update their own applications
CREATE POLICY "Candidates can update their own applications" 
ON public.job_applications FOR UPDATE 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM public.candidates 
        WHERE id = candidate_id 
        AND email = auth.jwt()->>'email'
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.candidates 
        WHERE id = candidate_id 
        AND email = auth.jwt()->>'email'
    )
);

-- =============================================
-- GRANT NECESSARY PERMISSIONS
-- =============================================

-- Grant usage on sequences
GRANT USAGE ON SEQUENCE public.company_profile_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE public.candidates_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE public.jobs_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE public.job_applications_id_seq TO authenticated;

-- Grant table permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.company_profile TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.candidates TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jobs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_applications TO authenticated;

-- Allow public to read jobs (for job listings)
GRANT SELECT ON public.jobs TO anon;

-- =============================================
-- VERIFICATION QUERIES
-- =============================================

-- Run these to verify the policies are working:

-- 1. Check all policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE schemaname = 'public' 
AND tablename IN ('company_profile', 'candidates', 'jobs', 'job_applications')
ORDER BY tablename, policyname;

-- 2. Check RLS status
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('company_profile', 'candidates', 'jobs', 'job_applications');

-- 3. Check table permissions
SELECT table_name, grantee, privilege_type 
FROM information_schema.role_table_grants 
WHERE table_schema = 'public' 
AND table_name IN ('company_profile', 'candidates', 'jobs', 'job_applications')
AND grantee IN ('authenticated', 'anon')
ORDER BY table_name, grantee;
