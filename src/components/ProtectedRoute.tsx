import React, { useEffect, useState } from 'react';
import { Route, Redirect, RouteProps, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthProvider';
import { User } from 'firebase/auth';
import { reload } from 'firebase/auth';
import { Box, LinearProgress } from '@material-ui/core';
interface ProtectedRouteProps extends RouteProps {
  children?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, ...rest }) => {
  const { user, initialising } = useAuth();

  const location = useLocation();

  return (
    <Route
      {...rest}
    >
      {
        initialising ? (
          <Box width="100%" height="100vh" display="flex" justifyContent="center" alignItems="center">
            <Box display="flex" flexDirection="column" alignItems="center">
                <LinearProgress style={{ width: '100%', minWidth: '200px' }} />
            </Box>
          </Box>
        ) : user ? (
          children
        ) : (
          <Redirect to={{ pathname: `${'/login'}`, search: location.search }} />
        )
      }
    </Route>
  );
};

export default ProtectedRoute;