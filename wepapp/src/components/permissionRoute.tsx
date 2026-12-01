import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { role } from '../actions/constants/common';

interface IRouteProps {
  children?: JSX.Element;
  roles: Array<typeof role[keyof typeof role]>;
  requiredPermission: string | Array<string>;
  excludedRoles?: string[];
}

interface AuthData {
  role: typeof role[keyof typeof role];
  access: string[];
}

export const PermissionRoute: React.FC<IRouteProps> = ({ roles, requiredPermission ,excludedRoles}) => {
  const { isLoggedIn, isLoading, authData } = useSelector((state: any) => state.authReducer);

  if (isLoading) {
    return <p>Checking authentication...</p>;
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: "location" }} />;
  }

  const isAllowed = hasAccess(authData, roles, requiredPermission,excludedRoles);

  if (!isAllowed) {
    return <Navigate to="/403" state={{ from: "location" }} />;
  }

  return <Outlet />;
};

export function hasAccess(
  authData: AuthData | null,
  roles: Array<typeof role[keyof typeof role]>,
  requiredPermission: string | Array<string>,
  excludedRoles: Array<typeof role[keyof typeof role]> = []
): boolean {
  if (!authData) return false;

  if (excludedRoles?.includes(authData.role)) return false;
  const hasRole = roles.length === 0 || roles.includes(authData.role);
  const hasPermission = !requiredPermission  ? true
  : Array.isArray(requiredPermission)
    ? requiredPermission.some(p => authData.access?.includes(p))
    : authData.access?.includes(requiredPermission);


  return hasRole && hasPermission;
}
