import { Navigate, useLocation } from 'react-router-dom';

function loginPathForRoles(roles) {
  if (roles.length === 1) {
    return roles[0] === 'admin' ? '/admin/login' : '/user/login';
  }
  return '/login';
}

function ProtectedRoute({ children, role, roles, token, user }) {
  const location = useLocation();
  const allowedRoles = roles ?? (role ? [role] : []);

  if (!token || !user?.role) {
    return (
      <Navigate
        to={loginPathForRoles(allowedRoles)}
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (!allowedRoles.includes(user.role)) {
    const loginPath = user.role === 'admin' ? '/admin/login' : '/user/login';
    return (
      <Navigate
        to={loginPath}
        replace
        state={{ wrongRole: true, from: location.pathname }}
      />
    );
  }

  return children;
}

export default ProtectedRoute;
