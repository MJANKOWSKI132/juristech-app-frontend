import React, { useEffect, useState } from 'react';
import { Route, Redirect, RouteProps } from 'react-router-dom';
import { useAuth } from '../AuthProvider';
import { User } from 'firebase/auth';
import { reload } from 'firebase/auth';
interface ProtectedRouteProps extends RouteProps {
  children?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, ...rest }) => {
  const { user, initialising, auth } = useAuth();

  return (
    <Route
      {...rest}
    >
      {
        initialising || (user && !user.displayName) ? (
          <div>{user ? JSON.stringify(user) : 'Loading...1'}</div>
        ) : user ? (
          children
        ) : (
          <div>Loading...</div>
        )
      }
    </Route>
  );
};

export default ProtectedRoute;