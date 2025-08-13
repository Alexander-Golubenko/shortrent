import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function RequireRole({ roles, children }) {
  const { user } = useAuth();
  const requiredRoles = Array.isArray(roles) ? roles : [roles];

  if (!user) {
    // Неавторизованный пользователь = guest
    if (requiredRoles.includes('guest')) {
      return children;
    }
    return <Navigate to="/login" replace />;
  }
  // Админ — всегда доступ
  if (user.role === 'admin') {
    return children;
  }
  // Есть ли требуемая роль
  if (requiredRoles.includes(user.role)) {
    return children;
  }
  return <Navigate to="/" replace />;
}