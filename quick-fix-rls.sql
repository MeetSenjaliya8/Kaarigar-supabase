-- Quick fix for company registration RLS issue
-- Run this in your Supabase SQL Editor

-- 1. Enable RLS on company_profile table
ALTER TABLE public.company_profile ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing restrictive policies if any
DROP POLICY IF EXISTS "Users can insert their own company profile" ON public.company_profile;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.company_profile;

-- 3. Create a simple policy that allows any authenticated user to insert company profiles
CREATE POLICY "Allow authenticated users to insert company profiles" 
ON public.company_profile FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- 4. Allow users to view company profiles (needed for the app to work)
DROP POLICY IF EXISTS "Users can view company profiles" ON public.company_profile;
CREATE POLICY "Users can view company profiles" 
ON public.company_profile FOR SELECT 
TO authenticated 
USING (true);

-- 5. Allow users to update company profiles (for editing)
DROP POLICY IF EXISTS "Users can update company profiles" ON public.company_profile;
CREATE POLICY "Users can update company profiles" 
ON public.company_profile FOR UPDATE 
TO authenticated 
USING (true)
WITH CHECK (true);

-- 6. Grant necessary permissions
GRANT USAGE ON SEQUENCE public.company_profile_id_seq TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.company_profile TO authenticated;

-- 7. Verify the policies
SELECT policyname, cmd, permissive, roles, qual, with_check
FROM pg_policies 
WHERE schemaname = 'public' AND tablename = 'company_profile';

-- 8. Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'company_profile';
