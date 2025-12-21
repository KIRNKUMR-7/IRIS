import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from "../utils/api"; // adjust relative path
import { setAuth, isAuthenticated, getUserRole } from '@/utils/auth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated()) {
      const role = getUserRole();
      const roleRoutes = {
        'ADMIN': '/admin',
        'ORG_ADMIN': '/org',
        'MEMBER': '/member'
      };
      navigate(roleRoutes[role] || '/login');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, role, email: userEmail, name } = response.data;

      setAuth(token, { email: userEmail, name, role });
      toast.success('Login successful!');

      const roleRoutes = {
        'ADMIN': '/admin',
        'ORG_ADMIN': '/org',
        'MEMBER': '/member'
      };
      
      navigate(roleRoutes[role] || '/login');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 h-screen w-full overflow-hidden" data-testid="login-page">
      <div className="flex flex-col justify-center px-12 lg:px-24 bg-slate-950 relative z-10">
        <div className="max-w-md w-full mx-auto space-y-8 animate-in">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.4)]">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white" style={{fontFamily: 'Manrope'}}>IRIS</h1>
              <p className="text-slate-500 text-sm uppercase tracking-widest" style={{fontFamily: 'JetBrains Mono'}}>Intelligence System</p>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-white" style={{fontFamily: 'Manrope'}}>Welcome Back</h2>
            <p className="text-slate-400">Sign in to access your secure dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" data-testid="login-form">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-300">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@iris.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                data-testid="email-input"
                className="bg-slate-950 border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 text-slate-200 placeholder:text-slate-600 h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate-300">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                data-testid="password-input"
                className="bg-slate-950 border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 text-slate-200 placeholder:text-slate-600 h-12"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              data-testid="login-submit-button"
              className="w-full h-12 bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)] font-medium tracking-wide text-base"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Signing In...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

          <div className="pt-6 border-t border-slate-800 space-y-2">
            <p className="text-sm text-slate-500">Demo Credentials:</p>
            <div className="text-xs text-slate-600 space-y-1" style={{fontFamily: 'JetBrains Mono'}}>
              <p>Admin: admin@iris.com / admin123</p>
              <p>Org Admin: org@iris.com / org123</p>
              <p>Member: member@iris.com / member123</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative hidden lg:block bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 bg-slate-900/80 z-10"></div>
        <img
          src="https://images.unsplash.com/photo-1759661881353-5b9cc55e1cf4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGRpZ2l0YWwlMjBzZWN1cml0eSUyMG5ldHdvcmslMjBkYXJrJTIwYmx1ZSUyMGJhY2tncm91bmR8ZW58MHx8fHwxNzY1OTA5NjEwfDA&ixlib=rb-4.1.0&q=85"
          alt="Security Network"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="text-center space-y-6 px-12">
            <h3 className="text-5xl font-bold text-white" style={{fontFamily: 'Manrope'}}>Incident & Risk<br/>Intelligence</h3>
            <p className="text-xl text-slate-300 max-w-lg mx-auto">Secure access control and comprehensive monitoring for enterprise security operations</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;