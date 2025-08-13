# Role-Based Access Control (RBAC) System

This application now implements a comprehensive role-based access control system to manage user permissions and restrict access to specific features based on user roles.

## User Roles

### 1. Candidate
- **Purpose**: Job seekers looking for employment opportunities
- **Permissions**:
  - ✅ Can apply to jobs
  - ✅ Can view and edit candidate profile
  - ✅ Can search and browse job listings
  - ❌ Cannot post jobs
  - ❌ Cannot access company data
  - ❌ Cannot edit company profiles

### 2. Company
- **Purpose**: Employers looking to hire candidates
- **Permissions**:
  - ✅ Can post jobs
  - ✅ Can view and edit company profile
  - ✅ Can view company data and posted jobs
  - ❌ Cannot apply to jobs
  - ❌ Cannot access candidate profiles

### 3. Admin (Future Enhancement)
- **Purpose**: System administrators
- **Permissions**:
  - ✅ Full access to all features
  - ✅ Can manage both company and candidate data

## Protected Routes

### Company-Only Routes
- `/Post_Job` - Job posting page
- `/companyProfile` - Company profile and dashboard

### Candidate-Only Routes
- `/findwork` - Job search and candidate profile

### Authentication Required
All protected routes require user authentication. Unauthenticated users are redirected to `/login`.

## Implementation Components

### 1. Role Detection (`utils/auth/roles.ts`)
- Determines user role based on user metadata and database records
- Companies: Users with `company_id` in metadata and valid company profile
- Candidates: Users without company role or with candidate profile

### 2. Authentication Hook (`hooks/useAuth.ts`)
- Provides authentication state and role information
- Includes permission checking methods
- Automatically updates on auth state changes

### 3. Protected Route Components (`components/ProtectedRoute.tsx`)
- `ProtectedRoute`: Generic route protection with role/permission requirements
- `CompanyProtectedRoute`: Wrapper for company-only routes
- `CandidateProtectedRoute`: Wrapper for candidate-only routes
- `PostJobProtectedRoute`: Wrapper for job posting permission

### 4. Middleware Protection (`middleware.ts`)
- Server-side route protection
- Redirects unauthorized users before page load
- Checks authentication and role requirements

### 5. Role-Based Navigation (`components/Navbar.tsx`)
- Shows different navigation options based on user role
- Hides inappropriate links (e.g., "Post Job" for candidates)
- Provides role-specific quick access

## Error Handling

### Access Denied Scenarios
1. **Unauthenticated Access**: Redirected to login page
2. **Insufficient Role**: Redirected to error page with explanation
3. **Missing Permissions**: Redirected to error page with suggestions

### Error Page (`app/error/page.tsx`)
- Displays appropriate error messages
- Provides helpful suggestions based on current role
- Offers quick links to registration or appropriate sections

## User Registration Flow

### Candidate Registration
1. User signs up through standard registration
2. Automatically assigned candidate role
3. Can access job search and candidate features
4. Option to register as company later

### Company Registration
1. User must be authenticated first
2. Complete company registration form (`/compnayRegister`)
3. System updates user metadata with `company_id` and role
4. User gains access to company features

## Security Features

### Client-Side Protection
- Route guards prevent unauthorized access
- UI elements hidden based on permissions
- Real-time permission checking

### Server-Side Protection
- Middleware validates requests before processing
- Database queries respect user permissions
- Session validation on protected routes

### Permission Validation
- Database-level verification of user roles
- Cross-reference user metadata with profile data
- Graceful handling of invalid or expired sessions

## Usage Examples

### Checking Permissions in Components
```typescript
import { useAuth } from '@/hooks/useAuth';

function MyComponent() {
  const { hasPermission, role } = useAuth();
  
  if (hasPermission('canPostJobs')) {
    // Show job posting features
  }
  
  if (role === 'company') {
    // Show company-specific content
  }
}
```

### Protecting a New Route
```typescript
import { PostJobProtectedRoute } from '@/components/ProtectedRoute';

export default function NewCompanyFeature() {
  return (
    <PostJobProtectedRoute>
      <YourComponent />
    </PostJobProtectedRoute>
  );
}
```

## Testing Access Control

### Test Scenarios
1. **Candidate attempting to post job**: Should be redirected to error page
2. **Company attempting to apply for job**: Should be blocked
3. **Unauthenticated access to protected routes**: Should redirect to login
4. **Navigation visibility**: Should show appropriate links for each role

### Verification Steps
1. Create candidate account and verify limited access
2. Register company and verify expanded permissions
3. Test direct URL access to protected routes
4. Verify middleware protection works

## Future Enhancements

### Planned Features
- Admin role implementation
- Granular permissions (e.g., company size-based limits)
- Role switching for users with multiple roles
- Audit logging for access control events
- Time-based permissions (e.g., trial periods)

### Database Considerations
- Consider adding explicit roles table
- User-role junction table for multiple roles
- Permission caching for performance
- Role hierarchy support

## Troubleshooting

### Common Issues
1. **User stuck in wrong role**: Clear user metadata and re-register
2. **Permission check failures**: Verify database connections and user session
3. **Route protection not working**: Check middleware configuration
4. **Navigation not updating**: Verify auth hook subscription

### Debug Information
- Check browser console for auth errors
- Verify user metadata in Supabase auth dashboard
- Test database queries in Supabase SQL editor
- Monitor middleware logs for route protection
