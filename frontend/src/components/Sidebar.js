import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, UserCircle, LogOut, Shield } from 'lucide-react';
import { clearAuth, getAuth } from '@/utils/auth';
import { toast } from 'sonner';

export const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = getAuth();

  const handleLogout = () => {
    clearAuth();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: `/${user?.role?.toLowerCase().replace('_', '')}`, roles: ['ADMIN', 'ORG_ADMIN', 'MEMBER'] },
    { icon: Users, label: 'User Management', path: '/users', roles: ['ADMIN'] },
    { icon: UserCircle, label: 'Profile', path: '/profile', roles: ['ADMIN', 'ORG_ADMIN', 'MEMBER'] },
  ];

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(user?.role));

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-950/50 hidden md:flex flex-col" data-testid="sidebar">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white" style={{fontFamily: 'Manrope'}}>IRIS</h1>
            <p className="text-xs text-slate-500 uppercase tracking-wider" style={{fontFamily: 'JetBrains Mono'}}>Intelligence</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {filteredMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'border-l-2 border-l-blue-500 bg-slate-800/50 text-white' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/30'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={handleLogout}
          data-testid="logout-button"
          className="flex items-center gap-3 px-4 py-3 rounded-lg w-full text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;