import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { AuthLayout } from '../components/layout/AuthLayout';
import { ProtectedRoute, PublicOnlyRoute, RequireGlobalRole } from './ProtectedRoute';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { ProjectListPage } from '../features/projects/ProjectListPage';
import { ProjectSettingsPage } from '../features/projects/ProjectSettingsPage';
import { TaskBoardPage } from '../features/tasks/TaskBoardPage';
import { MyTasksPage } from '../features/tasks/MyTasksPage';
import { ProjectMembersPage } from '../features/projectMembers/ProjectMembersPage';
import { ProfilePage } from '../features/profile/ProfilePage';
import { AdminUsersPage } from '../features/admin/AdminUsersPage';
import { AdminUserDetailPage } from '../features/admin/AdminUserDetailPage';
import { NotFoundPage } from './NotFoundPage';
import { UnauthorizedPage } from './UnauthorizedPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/projects" element={<ProjectListPage />} />
          <Route path="/projects/:projectId" element={<TaskBoardPage />} />
          <Route path="/projects/:projectId/members" element={<ProjectMembersPage />} />
          <Route path="/projects/:projectId/settings" element={<ProjectSettingsPage />} />
          <Route path="/tasks/my" element={<MyTasksPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          {/* Admin-only area - global ADMIN role required, everyone else gets /unauthorized */}
          <Route element={<RequireGlobalRole allow={['ADMIN']} />}>
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/users/:id" element={<AdminUserDetailPage />} />
          </Route>

          <Route path="/unauthorized" element={<UnauthorizedPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/projects" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
