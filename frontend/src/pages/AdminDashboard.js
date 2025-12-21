import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Users, Shield, AlertCircle, Activity } from 'lucide-react';
import api from '@/utils/api';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ total_users: 0, admins: 0, org_admins: 0, members: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/stats');
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { icon: Users, label: 'Total Users', value: stats.total_users, color: 'blue' },
    { icon: Shield, label: 'Admins', value: stats.admins, color: 'purple' },
    { icon: AlertCircle, label: 'Org Admins', value: stats.org_admins, color: 'amber' },
    { icon: Activity, label: 'Members', value: stats.members, color: 'green' },
  ];

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="space-y-6" data-testid="admin-dashboard">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                data-testid={`stat-card-${stat.label.toLowerCase().replace(' ', '-')}`}
                className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 backdrop-blur-sm card-hover"
              >
                <div className="flex items-center justify-between mb-4">
                  <Icon className={`w-8 h-8 text-${stat.color}-400`} />
                  <span className={`text-xs uppercase tracking-wider font-medium text-${stat.color}-400/60`} style={{fontFamily: 'JetBrains Mono'}}>
                    {stat.label}
                  </span>
                </div>
                <div className="text-3xl font-bold text-white" style={{fontFamily: 'Manrope'}}>
                  {loading ? '...' : stat.value}
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 backdrop-blur-sm" data-testid="system-status-widget">
            <h3 className="text-xl font-bold text-white mb-4" style={{fontFamily: 'Manrope'}}>System Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-950/50 rounded-lg">
                <span className="text-slate-300">Authentication Service</span>
                <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-3 py-1 rounded text-xs font-mono uppercase tracking-wider">Operational</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-950/50 rounded-lg">
                <span className="text-slate-300">Database Connection</span>
                <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-3 py-1 rounded text-xs font-mono uppercase tracking-wider">Operational</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-950/50 rounded-lg">
                <span className="text-slate-300">API Gateway</span>
                <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-3 py-1 rounded text-xs font-mono uppercase tracking-wider">Operational</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 backdrop-blur-sm" data-testid="quick-actions-widget">
            <h3 className="text-xl font-bold text-white mb-4" style={{fontFamily: 'Manrope'}}>Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => window.location.href = '/users'}
                className="w-full p-3 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/20 rounded-lg text-left text-slate-200 transition-all duration-200"
              >
                Manage Users
              </button>
              <button
                onClick={() => window.location.href = '/profile'}
                className="w-full p-3 bg-slate-950/50 hover:bg-slate-800/50 border border-slate-700 rounded-lg text-left text-slate-200 transition-all duration-200"
              >
                View Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;