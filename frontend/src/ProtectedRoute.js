import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from './AuthContext';

function ProtectedRoute({ component: Component, roles }) {
  const { user } = useContext(AuthContext);

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/login" />;
  }

  return <Component />;
}

export default ProtectedRoute;