import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Building2, Users, TrendingUp, AlertTriangle } from 'lucide-react';
import api from '@/utils/api';
import { toast } from 'sonner';

const OrgDashboard = () => {
  const [stats, setStats] = useState({ total_users: 0, members: 0 });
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

  const orgStats = [
    { icon: Building2, label: 'Organization', value: 'Main Org', color: 'blue' },
    { icon: Users, label: 'Team Members', value: stats.members, color: 'green' },
    { icon: TrendingUp, label: 'Activity', value: 'Normal', color: 'amber' },
    { icon: AlertTriangle, label: 'Incidents', value: '0', color: 'red' },
  ];

  return (
    <DashboardLayout title="Organization Dashboard">
      <div className="space-y-6" data-testid="org-dashboard">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {orgStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                data-testid={`org-stat-${stat.label.toLowerCase().replace(' ', '-')}`}
                className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 backdrop-blur-sm card-hover"
              >
                <div className="flex items-center justify-between mb-4">
                  <Icon className={`w-8 h-8 text-${stat.color}-400`} />
                  <span className={`text-xs uppercase tracking-wider font-medium text-${stat.color}-400/60`} style={{fontFamily: 'JetBrains Mono'}}>
                    {stat.label}
                  </span>
                </div>
                <div className="text-3xl font-bold text-white" style={{fontFamily: 'Manrope'}}>
                  {loading && typeof stat.value === 'number' ? '...' : stat.value}
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 backdrop-blur-sm" data-testid="org-overview-widget">
            <h3 className="text-xl font-bold text-white mb-4" style={{fontFamily: 'Manrope'}}>Organization Overview</h3>
            <div className="space-y-4">
              <div className="p-4 bg-slate-950/50 rounded-lg">
                <p className="text-sm text-slate-500 mb-1">Organization Name</p>
                <p className="text-white font-medium">Main Organization</p>
              </div>
              <div className="p-4 bg-slate-950/50 rounded-lg">
                <p className="text-sm text-slate-500 mb-1">Status</p>
                <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-1 rounded text-xs font-mono uppercase tracking-wider">Active</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-lg p-6 backdrop-blur-sm" data-testid="recent-activity-widget">
            <h3 className="text-xl font-bold text-white mb-4" style={{fontFamily: 'Manrope'}}>Recent Activity</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-slate-950/50 rounded-lg">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <div className="flex-1">
                  <p className="text-slate-300 text-sm">System initialized</p>
                  <p className="text-slate-600 text-xs" style={{fontFamily: 'JetBrains Mono'}}>Just now</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-950/50 rounded-lg">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <div className="flex-1">
                  <p className="text-slate-300 text-sm">Dashboard accessed</p>
                  <p className="text-slate-600 text-xs" style={{fontFamily: 'JetBrains Mono'}}>Just now</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default OrgDashboard;