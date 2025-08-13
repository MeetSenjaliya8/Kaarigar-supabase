'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { CompanyProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

interface CompanyStats {
  totalJobs: number;
  activeJobs: number;
  totalApplications: number;
  pendingApplications: number;
}

function CompanyDashboardContent() {
  const [companyData, setCompanyData] = useState<any>(null);
  const [stats, setStats] = useState<CompanyStats>({
    totalJobs: 0,
    activeJobs: 0,
    totalApplications: 0,
    pendingApplications: 0
  });
  const [recentJobs, setRecentJobs] = useState<any[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    const fetchDashboardData = async () => {
      const supabase = createClient();
      
      if (!user?.user_metadata?.company_id) return;

      // Fetch company data
      const { data: company } = await supabase
        .from('company_profile')
        .select('*')
        .eq('id', user.user_metadata.company_id)
        .single();

      if (company) {
        setCompanyData(company);
      }

      // Fetch jobs and stats
      const { data: jobs } = await supabase
        .from('jobs')
        .select('*, job_applications(*)')
        .eq('company_id', user.user_metadata.company_id);

      if (jobs) {
        setRecentJobs(jobs.slice(0, 5)); // Get recent 5 jobs
        
        const totalJobs = jobs.length;
        const activeJobs = jobs.filter(job => job.is_active).length;
        const allApplications = jobs.flatMap(job => job.job_applications || []);
        const totalApplications = allApplications.length;
        const pendingApplications = allApplications.filter(app => app.status === 'pending' || !app.status).length;

        setStats({
          totalJobs,
          activeJobs,
          totalApplications,
          pendingApplications
        });
      }
    };

    fetchDashboardData();
  }, [user]);

  if (!companyData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className="bx bx-briefcase text-2xl text-blue-600"></i>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{companyData.name}</h1>
                  <p className="text-gray-600">Company Dashboard</p>
                </div>
              </div>
              <div className="flex space-x-3">
                <Link href="/Post_Job" className="btn btn-primary">
                  <i className="bx bx-plus mr-2"></i>
                  Post New Job
                </Link>
                <Link href="/companyProfile" className="btn btn-outline-primary">
                  <i className="bx bx-user mr-2"></i>
                  View Profile
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="bx bx-briefcase text-xl text-blue-600"></i>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Jobs</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalJobs}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <i className="bx bx-check-circle text-xl text-green-600"></i>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Jobs</p>
                <p className="text-2xl font-bold text-gray-900">{stats.activeJobs}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <i className="bx bx-user text-xl text-purple-600"></i>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Applications</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalApplications}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <i className="bx bx-time text-xl text-yellow-600"></i>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingApplications}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions & Recent Jobs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link href="/Post_Job" className="flex items-center p-3 rounded-lg border hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <i className="bx bx-plus text-blue-600"></i>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Post a Job</p>
                    <p className="text-sm text-gray-600">Create a new job listing</p>
                  </div>
                </Link>

                <Link href="/companyProfile" className="flex items-center p-3 rounded-lg border hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <i className="bx bx-edit text-green-600"></i>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Edit Profile</p>
                    <p className="text-sm text-gray-600">Update company information</p>
                  </div>
                </Link>

                <div className="flex items-center p-3 rounded-lg border hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <i className="bx bx-user text-purple-600"></i>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Manage Applications</p>
                    <p className="text-sm text-gray-600">Review candidate applications</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Jobs */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Job Postings</h3>
                <Link href="/companyProfile" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                  View All
                </Link>
              </div>
              
              {recentJobs.length > 0 ? (
                <div className="space-y-4">
                  {recentJobs.map((job, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">{job.title}</h4>
                        <p className="text-sm text-gray-600">{job.location}</p>
                        <div className="flex items-center mt-1">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            job.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {job.is_active ? 'Active' : 'Inactive'}
                          </span>
                          <span className="ml-2 text-xs text-gray-500">
                            {job.job_applications?.length || 0} applications
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          View
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <i className="bx bx-briefcase text-4xl text-gray-400 mb-4"></i>
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No jobs posted yet</h4>
                  <p className="text-gray-600 mb-4">Start by posting your first job listing</p>
                  <Link href="/Post_Job" className="btn btn-primary">
                    Post Your First Job
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CompanyDashboard() {
  return (
    <CompanyProtectedRoute>
      <CompanyDashboardContent />
    </CompanyProtectedRoute>
  );
}
