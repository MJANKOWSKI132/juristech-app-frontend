import React, { useEffect, useState } from 'react';
import { Route, Redirect, RouteProps } from 'react-router-dom';
import { useAuth } from '../AuthProvider';
import { User } from 'firebase/auth';
import { reload } from 'firebase/auth';
interface ProtectedRouteProps extends RouteProps {
  children?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, ...rest }) => {
  const { user, initialising } = useAuth();

  return (
    <Route
      {...rest}
    >
      {
        initialising ? (
          <div>Loading...</div>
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