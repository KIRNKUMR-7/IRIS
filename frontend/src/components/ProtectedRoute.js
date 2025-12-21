import React from 'react';
import { Navigate } from 'react-router-dom';
import { isAuthenticated, getUserRole } from '@/utils/auth';

export const ProtectedRoute = ({ children, requiredRole }) => {
  const authenticated = isAuthenticated();
  const userRole = getUserRole();

  if (!authenticated) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && userRole !== requiredRole) {
    const roleRoutes = {
      'ADMIN': '/admin',
      'ORG_ADMIN': '/org',
      'MEMBER': '/member'
    };
    return <Navigate to={roleRoutes[userRole] || '/login'} />;
  }

  return children;
};

export default ProtectedRoute;