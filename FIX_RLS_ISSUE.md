# Fix Company Registration RLS Issue

The error `"new row violates row-level security policy for table \"company_profile\""` occurs because Supabase has Row Level Security (RLS) enabled on your tables but the policies are either missing or too restrictive.

## Quick Fix (Recommended)

### Step 1: Access Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to the **SQL Editor** (in the left sidebar)

### Step 2: Run the Quick Fix SQL
Copy and paste the following SQL into the SQL Editor and run it:

```sql
-- Quick fix for company registration RLS issue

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
```

### Step 3: Verify the Fix
Run this verification query to check if the policies are set up correctly:

```sql
-- Verify the policies
SELECT policyname, cmd, permissive, roles, qual, with_check
FROM pg_policies 
WHERE schemaname = 'public' AND tablename = 'company_profile';
```

You should see three policies:
- `Allow authenticated users to insert company profiles` (INSERT)
- `Users can view company profiles` (SELECT)
- `Users can update company profiles` (UPDATE)

### Step 4: Test Company Registration
1. Go back to your app
2. Try registering a company again
3. The registration should now work successfully

## Alternative: Temporarily Disable RLS (Not Recommended for Production)

If you want to temporarily disable RLS to test (only for development), you can run:

```sql
-- TEMPORARY: Disable RLS (NOT recommended for production)
ALTER TABLE public.company_profile DISABLE ROW LEVEL SECURITY;
```

**⚠️ Warning**: Only use this for testing. Always re-enable RLS with proper policies for production.

## For Other Tables

If you encounter similar issues with other tables (`candidates`, `jobs`, etc.), you can apply similar policies:

### For Candidates Table:
```sql
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to manage candidate profiles" 
ON public.candidates FOR ALL 
TO authenticated 
USING (email = auth.jwt()::json->>'email')
WITH CHECK (email = auth.jwt()::json->>'email');

GRANT SELECT, INSERT, UPDATE, DELETE ON public.candidates TO authenticated;
```

### For Jobs Table:
```sql
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Allow anyone to view active jobs
CREATE POLICY "Anyone can view active jobs" 
ON public.jobs FOR SELECT 
TO public 
USING (is_active = true);

-- Allow companies to insert/update/delete their jobs
CREATE POLICY "Companies can manage their jobs" 
ON public.jobs FOR ALL 
TO authenticated 
USING (company_id::text = auth.jwt()::json->>'company_id')
WITH CHECK (company_id::text = auth.jwt()::json->>'company_id');

GRANT SELECT, INSERT, UPDATE, DELETE ON public.jobs TO authenticated;
GRANT SELECT ON public.jobs TO anon;
```

## Troubleshooting

### If you still get RLS errors:

1. **Check user authentication**:
   ```sql
   -- Run this in SQL Editor to see current user
   SELECT auth.jwt()::json;
   ```

2. **Check table permissions**:
   ```sql
   SELECT table_name, grantee, privilege_type 
   FROM information_schema.role_table_grants 
   WHERE table_schema = 'public' 
   AND table_name = 'company_profile'
   AND grantee = 'authenticated';
   ```

3. **Check RLS status**:
   ```sql
   SELECT tablename, rowsecurity 
   FROM pg_tables 
   WHERE schemaname = 'public' AND tablename = 'company_profile';
   ```

### If the problem persists:

1. Check the browser console for detailed error messages
2. Verify that the user is properly authenticated before trying to register
3. Make sure your Supabase environment variables are correctly set in `.env.local`

## Next Steps

Once company registration works, you should:

1. Test the complete flow: registration → login → company registration → job posting
2. Verify that role-based access control is working correctly
3. Set up proper RLS policies for production (see `supabase-policies.sql` for comprehensive policies)

## Need Help?

If you're still having issues, check:
- Browser console for JavaScript errors
- Supabase dashboard → Authentication → Users (to verify user creation)
- Supabase dashboard → Table Editor → company_profile (to verify data insertion)
