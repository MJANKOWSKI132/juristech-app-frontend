import React from 'react';
import { Redirect, RouteProps } from 'react-router-dom';
import { useAuth } from '../AuthProvider';

interface RegisteredUserRouteProps extends RouteProps {
  children?: React.ReactNode;
}

const RegisteredUserRoute: React.FC<RegisteredUserRouteProps> = ({ children, ...rest }) => {
    const { user } = useAuth();

    return user?.isAnonymous ? <Redirect to='/' /> : <>{children}</>;
};

export default RegisteredUserRoute;