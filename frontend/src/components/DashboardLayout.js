import React from 'react';
import Sidebar from '@/components/Sidebar';
import { getAuth } from '@/utils/auth';
import { UserCircle } from 'lucide-react';

export const DashboardLayout = ({ children, title }) => {
  const { user } = getAuth();

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 border-b border-slate-800 flex items-center px-6 justify-between bg-slate-950/80 backdrop-blur-sm z-20" data-testid="dashboard-header">
          <div>
            <h2 className="text-2xl font-bold text-white" style={{fontFamily: 'Manrope'}}>{title}</h2>
          </div>
          
          <div className="flex items-center gap-3 glassmorphism px-4 py-2 rounded-lg">
            <UserCircle className="w-5 h-5 text-slate-400" />
            <div className="text-sm">
              <p className="text-white font-medium">{user?.name}</p>
              <p className="text-slate-500 text-xs uppercase" style={{fontFamily: 'JetBrains Mono'}}>{user?.role}</p>
            </div>
          </div>
        </header>
        
        <div className="flex-1 overflow-auto p-6 scrollbar-thin">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;