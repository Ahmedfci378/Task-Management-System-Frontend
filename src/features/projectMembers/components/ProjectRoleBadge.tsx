import { Badge } from 'react-bootstrap';
import { ProjectRole } from '../../../types';

const ROLE_VARIANT: Record<ProjectRole, string> = {
  OWNER: 'dark',
  MANAGER: 'primary',
  MEMBER: 'secondary',
  VIEWER: 'light',
};

const ROLE_LABEL: Record<ProjectRole, string> = {
  OWNER: 'Owner',
  MANAGER: 'Manager',
  MEMBER: 'Member',
  VIEWER: 'Viewer',
};

export function ProjectRoleBadge({ role }: { role: ProjectRole }) {
  return (
    <Badge bg={ROLE_VARIANT[role]} className={role === 'VIEWER' ? 'text-dark border' : undefined}>
      {ROLE_LABEL[role]}
    </Badge>
  );
}
