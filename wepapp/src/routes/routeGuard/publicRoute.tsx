import { ReactElement } from 'react';
import { Navigate } from 'react-router-dom';

interface PublicRouteProps {
  children: ReactElement;
}

const PublicRoute = ({ children }: PublicRouteProps): ReactElement => {
  const isAuthenticated = sessionStorage.getItem("AUTHDATA") !== null;
  return isAuthenticated ? <Navigate to="/dashboard" /> : children;
};

export default PublicRoute;
