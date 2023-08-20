import React from 'react';
import { Route, Redirect, RouteProps } from 'react-router-dom';
import { useAuth } from '../AuthProvider';

interface ProtectedRouteProps extends RouteProps {
  children?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, ...rest }) => {
  const { user, initialising } = useAuth();

  return (
    <Route
      {...rest}
      render={({ location }) =>
        initialising ? (
          <div>Loading...</div>
        ) : user && (user.emailVerified || user.isAnonymous) ? (
          children
        ) : (
          <Redirect
            to={{
              pathname: "/login",
              state: { from: location }
            }}
          />
        )
      }
    />
  );
};

export default ProtectedRoute;