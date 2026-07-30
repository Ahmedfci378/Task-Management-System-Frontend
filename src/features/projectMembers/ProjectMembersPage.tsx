import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button, Container, Form, Table } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchProjectById, fetchProjectMembers, clearCurrentProject } from '../projects/projectsSlice';
import { removeProjectMember, updateProjectMemberRole } from './projectMembersSlice';
import { AddMemberModal } from './components/AddMemberModal';
import { ProjectRoleBadge } from './components/ProjectRoleBadge';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageLoader } from '../../components/ui/Loaders';
import { EmptyState } from '../../components/ui/EmptyState';
import { ProjectMember, ProjectRole } from '../../types';

type InvitableRole = Exclude<ProjectRole, 'OWNER'>;
const ASSIGNABLE_ROLES: InvitableRole[] = ['MANAGER', 'MEMBER', 'VIEWER'];

export function ProjectMembersPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const dispatch = useAppDispatch();

  const { user: currentUser } = useAppSelector((state) => state.auth);
  const { current: project, currentStatus, currentError, members, membersStatus } = useAppSelector(
    (state) => state.projects
  );

  const [showAddModal, setShowAddModal] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<ProjectMember | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  useEffect(() => {
    if (!projectId) return;
    dispatch(fetchProjectById(projectId));
    dispatch(fetchProjectMembers(projectId));
    return () => {
      dispatch(clearCurrentProject());
    };
  }, [projectId, dispatch]);

  const reloadMembers = () => {
    if (projectId) dispatch(fetchProjectMembers(projectId));
  };

  // Global ADMIN users act as an implicit OWNER on every project (see
  // requireProjectMembership on the backend), so the UI grants the same
  // controls even when they don't have their own project_members row.
  const myMembership = members.find((m) => m.userId === currentUser?.id);
  const myEffectiveRole: ProjectRole | undefined =
    currentUser?.globalRole === 'ADMIN' ? 'OWNER' : myMembership?.role;

  const canManageMembers = myEffectiveRole === 'OWNER' || myEffectiveRole === 'MANAGER';
  const canChangeRoles = myEffectiveRole === 'OWNER';

  const handleRoleChange = (member: ProjectMember, newRole: InvitableRole) => {
    if (!projectId || newRole === member.role) return;
    dispatch(updateProjectMemberRole({ projectId, memberId: member.id, role: newRole }));
  };

  const confirmRemove = async () => {
    if (!projectId || !memberToRemove) return;
    setIsRemoving(true);
    setRemoveError(null);
    const result = await dispatch(removeProjectMember({ projectId, memberId: memberToRemove.id }));
    setIsRemoving(false);
    if (removeProjectMember.fulfilled.match(result)) {
      setMemberToRemove(null);
    } else {
      setRemoveError(result.payload ?? 'Could not remove this member.');
    }
  };

  if (currentStatus === 'loading' && !project) {
    return <PageLoader label="Loading project…" />;
  }

  if (currentStatus === 'failed') {
    return (
      <Container className="py-4">
        <ErrorState
          title="Couldn't load this project"
          message={currentError || 'Something went wrong.'}
          onRetry={() => projectId && dispatch(fetchProjectById(projectId))}
        />
        <Link to="/projects" className="small">
          ← Back to all projects
        </Link>
      </Container>
    );
  }

  return (
    <Container fluid className="px-3 px-md-4 py-4" style={{ maxWidth: 1000 }}>
      <div className="mb-1 d-flex align-items-center justify-content-between">
        {projectId && (
          <Link to={`/projects/${projectId}`} className="small text-decoration-none">
            ← Back to {project?.name ?? 'project'}
          </Link>
        )}
        {projectId && canManageMembers && (
          <Link to={`/projects/${projectId}/settings`} className="small text-decoration-none">
            Settings
          </Link>
        )}
      </div>

      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Members</h1>
          <p className="text-muted small mb-0">Who has access to {project?.name} and what they can do.</p>
        </div>
        {canManageMembers && (
          <Button variant="primary" onClick={() => setShowAddModal(true)}>
            + Add member
          </Button>
        )}
      </div>

      {removeError && <ErrorState message={removeError} onDismiss={() => setRemoveError(null)} />}

      {membersStatus === 'loading' && members.length === 0 && <PageLoader label="Loading members…" />}

      {membersStatus === 'succeeded' && members.length === 0 && (
        <EmptyState icon="◇" title="No members yet" description="This project doesn't have any members yet." />
      )}

      {members.length > 0 && (
        <Table responsive hover className="align-middle bg-white">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              {canChangeRoles && <th>Change role</th>}
              {canManageMembers && <th className="text-end">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {members.map((member) => {
              const isMe = member.userId === currentUser?.id;
              const isOwnerRow = member.role === 'OWNER';

              return (
                <tr key={member.id}>
                  <td>
                    {member.user.fullName}
                    {isMe && <span className="text-muted small ms-1">(you)</span>}
                  </td>
                  <td className="text-muted small">{member.user.email}</td>
                  <td>
                    <ProjectRoleBadge role={member.role} />
                  </td>
                  {canChangeRoles && (
                    <td style={{ maxWidth: 220 }}>
                      {isOwnerRow ? (
                        <span className="text-muted small">—</span>
                      ) : (
                        <Form.Select
                          size="sm"
                          value={member.role}
                          onChange={(e) => handleRoleChange(member, e.target.value as InvitableRole)}
                        >
                          {ASSIGNABLE_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </Form.Select>
                      )}
                    </td>
                  )}
                  {canManageMembers && (
                    <td className="text-end">
                      {!isOwnerRow && (
                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={() => setMemberToRemove(member)}
                        >
                          Remove
                        </Button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}

      {!canManageMembers && members.length > 0 && (
        <p className="text-muted small mt-2">
          Only the project owner or a manager can add members, change roles, or remove people.
        </p>
      )}

      {projectId && (
        <AddMemberModal
          show={showAddModal}
          projectId={projectId}
          onClose={() => setShowAddModal(false)}
          onAdded={() => {
            setShowAddModal(false);
            reloadMembers();
          }}
        />
      )}

      <ConfirmModal
        show={Boolean(memberToRemove)}
        title="Remove member"
        message={`Remove ${memberToRemove?.user.fullName ?? 'this member'} from ${project?.name ?? 'this project'}? They will lose access immediately.`}
        confirmLabel="Remove"
        confirmVariant="danger"
        isProcessing={isRemoving}
        onConfirm={confirmRemove}
        onCancel={() => setMemberToRemove(null)}
      />
    </Container>
  );
}
