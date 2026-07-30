import { Outlet } from 'react-router-dom';
import { AppNavbar } from './AppNavbar';

export function AppLayout() {
  return (
    <div className="tf-page">
      <AppNavbar />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
