import { User } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/client';

export type UserRole = 'candidate' | 'company' | 'admin';

export interface UserPermissions {
  canPostJobs: boolean;
  canViewCompanyData: boolean;
  canApplyToJobs: boolean;
  canEditCompanyProfile: boolean;
  canViewCandidateProfile: boolean;
}

export const getRolePermissions = (role: UserRole): UserPermissions => {
  switch (role) {
    case 'company':
      return {
        canPostJobs: true,
        canViewCompanyData: true,
        canApplyToJobs: false,
        canEditCompanyProfile: true,
        canViewCandidateProfile: false,
      };
    case 'candidate':
      return {
        canPostJobs: false,
        canViewCompanyData: false,
        canApplyToJobs: true,
        canEditCompanyProfile: false,
        canViewCandidateProfile: true,
      };
    case 'admin':
      return {
        canPostJobs: true,
        canViewCompanyData: true,
        canApplyToJobs: true,
        canEditCompanyProfile: true,
        canViewCandidateProfile: true,
      };
    default:
      return {
        canPostJobs: false,
        canViewCompanyData: false,
        canApplyToJobs: false,
        canEditCompanyProfile: false,
        canViewCandidateProfile: false,
      };
  }
};

export const getUserRole = async (user: User): Promise<UserRole | null> => {
  if (!user) return null;

  const supabase = createClient();
  
  // Check if user has company_id in metadata (is a company)
  if (user.user_metadata?.company_id) {
    // Verify the company actually exists
    const { data: company } = await supabase
      .from('company_profile')
      .select('id')
      .eq('id', user.user_metadata.company_id)
      .single();
    
    if (company) {
      return 'company';
    }
  }

  // Check if user exists in candidates table
  const { data: candidate } = await supabase
    .from('candidates')
    .select('id')
    .eq('email', user.email)
    .single();

  if (candidate) {
    return 'candidate';
  }

  // Default to candidate role for new users
  return 'candidate';
};

export const checkPermission = async (
  user: User | null,
  permission: keyof UserPermissions
): Promise<boolean> => {
  if (!user) return false;

  const role = await getUserRole(user);
  if (!role) return false;

  const permissions = getRolePermissions(role);
  return permissions[permission];
};

export const requirePermission = async (
  user: User | null,
  permission: keyof UserPermissions
): Promise<void> => {
  const hasPermission = await checkPermission(user, permission);
  if (!hasPermission) {
    throw new Error(`Access denied: Missing permission '${permission}'`);
  }
};
