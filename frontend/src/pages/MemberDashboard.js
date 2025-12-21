import React from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { User, Bell, Calendar, FileText } from 'lucide-react';
import { getAuth } from '@/utils/auth';

const MemberDashboard = () => {
  const { user } = getAuth();

  return (
    <DashboardLayout title="Member Dashboard">
      <div className="space-y-6" data-testid="member-dashboard">
        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 backdrop-blur-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white" style={{fontFamily: 'Manrope'}}>{user?.name}</h2>
              <p className="text-slate-400">{user?.email}</p>
              <span className="inline-block mt-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded text-xs font-mono uppercase tracking-wider">{user?.role}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 backdrop-blur-sm card-hover" data-testid="notifications-card">
            <Bell className="w-8 h-8 text-amber-400 mb-4" />
            <h3 className="text-lg font-bold text-white mb-2" style={{fontFamily: 'Manrope'}}>Notifications</h3>
            <p className="text-slate-400 text-sm">You have 0 new notifications</p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 backdrop-blur-sm card-hover" data-testid="schedule-card">
            <Calendar className="w-8 h-8 text-blue-400 mb-4" />
            <h3 className="text-lg font-bold text-white mb-2" style={{fontFamily: 'Manrope'}}>Schedule</h3>
            <p className="text-slate-400 text-sm">No upcoming events</p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 backdrop-blur-sm card-hover" data-testid="documents-card">
            <FileText className="w-8 h-8 text-green-400 mb-4" />
            <h3 className="text-lg font-bold text-white mb-2" style={{fontFamily: 'Manrope'}}>Documents</h3>
            <p className="text-slate-400 text-sm">0 documents available</p>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 backdrop-blur-sm" data-testid="welcome-message">
          <h3 className="text-xl font-bold text-white mb-3" style={{fontFamily: 'Manrope'}}>Welcome to IRIS</h3>
          <p className="text-slate-300 leading-relaxed">
            You have successfully logged into the Incident & Risk Intelligence System. 
            As a member, you can access your profile and receive notifications about important updates.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MemberDashboard;