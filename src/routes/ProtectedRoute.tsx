import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import { PageLoader } from '../components/ui/Loaders';

export function ProtectedRoute() {
  const { isAuthenticated, bootstrapped } = useAppSelector((state) => state.auth);
  const location = useLocation();

  if (!bootstrapped) {
    return <PageLoader label="Checking your session…" />;
  }

  if (!isAuthenticated) {
    const redirectTo = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?redirectTo=${encodeURIComponent(redirectTo)}`} replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { isAuthenticated, bootstrapped } = useAppSelector((state) => state.auth);

  if (!bootstrapped) {
    return <PageLoader label="Loading…" />;
  }

  if (isAuthenticated) {
    return <Navigate to="/projects" replace />;
  }

  return <Outlet />;
}

/**
 * Gates a subtree behind the current user's GLOBAL role (ADMIN vs USER) -
 * distinct from per-project roles, which each project page enforces itself
 * using that project's member list. Meant to be nested inside
 * <ProtectedRoute /> so authentication has already been confirmed.
 */
export function RequireGlobalRole({ allow }: { allow: Array<'ADMIN' | 'USER'> }) {
  const user = useAppSelector((state) => state.auth.user);

  if (!user || !allow.includes(user.globalRole)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
