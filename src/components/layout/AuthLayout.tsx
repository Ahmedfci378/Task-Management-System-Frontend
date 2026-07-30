import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="tf-auth-shell">
      <Outlet />
    </div>
  );
}
