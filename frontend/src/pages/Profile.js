import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { UserCircle, Mail, Shield, Calendar } from 'lucide-react';
import api from '@/utils/api';
import { toast } from 'sonner';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data);
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Profile">
        <div className="flex items-center justify-center h-64">
          <p className="text-slate-500">Loading profile...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Profile">
      <div className="space-y-6" data-testid="profile-page">
        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-8 backdrop-blur-sm">
          <div className="flex items-center gap-6 mb-6">
            <div className="w-24 h-24 rounded-full bg-blue-600 flex items-center justify-center">
              <UserCircle className="w-16 h-16 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white mb-2" style={{fontFamily: 'Manrope'}}>{user?.name}</h2>
              <span className={`inline-block px-3 py-1 rounded text-xs font-mono uppercase tracking-wider border ${
                user?.role === 'ADMIN' ? 'text-red-400 bg-red-500/10 border-red-500/20' :
                user?.role === 'ORG_ADMIN' ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' :
                'text-blue-400 bg-blue-500/10 border-blue-500/20'
              }`}>
                {user?.role}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-slate-950/50 rounded-lg" data-testid="profile-email">
              <div className="flex items-center gap-3 mb-2">
                <Mail className="w-5 h-5 text-slate-500" />
                <span className="text-sm text-slate-500 uppercase tracking-wider" style={{fontFamily: 'JetBrains Mono'}}>Email</span>
              </div>
              <p className="text-white font-medium">{user?.email}</p>
            </div>

            <div className="p-4 bg-slate-950/50 rounded-lg" data-testid="profile-role">
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-5 h-5 text-slate-500" />
                <span className="text-sm text-slate-500 uppercase tracking-wider" style={{fontFamily: 'JetBrains Mono'}}>Role</span>
              </div>
              <p className="text-white font-medium">{user?.role}</p>
            </div>

            <div className="p-4 bg-slate-950/50 rounded-lg" data-testid="profile-created">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-5 h-5 text-slate-500" />
                <span className="text-sm text-slate-500 uppercase tracking-wider" style={{fontFamily: 'JetBrains Mono'}}>Member Since</span>
              </div>
              <p className="text-white font-medium">{new Date(user?.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>

            <div className="p-4 bg-slate-950/50 rounded-lg" data-testid="profile-last-login">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-5 h-5 text-slate-500" />
                <span className="text-sm text-slate-500 uppercase tracking-wider" style={{fontFamily: 'JetBrains Mono'}}>Last Login</span>
              </div>
              <p className="text-white font-medium">
                {user?.last_login ? new Date(user.last_login).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'First time login'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 backdrop-blur-sm" data-testid="profile-info">
          <h3 className="text-xl font-bold text-white mb-3" style={{fontFamily: 'Manrope'}}>About Your Account</h3>
          <p className="text-slate-300 leading-relaxed">
            Your account is active and secured with JWT authentication. All your activities are monitored and logged for security purposes.
            {user?.role === 'ADMIN' && ' As an administrator, you have full access to manage users and system settings.'}
            {user?.role === 'ORG_ADMIN' && ' As an organization admin, you can manage your organization and view team activities.'}
            {user?.role === 'MEMBER' && ' As a member, you have access to basic features and can view your personal dashboard.'}
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;