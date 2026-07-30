import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, Card, Container, Form } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
  archiveProject,
  clearCurrentProject,
  fetchProjectById,
  fetchProjectMembers,
  transferProjectOwnership,
  updateProject,
} from './projectsSlice';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ErrorState } from '../../components/ui/ErrorState';
import { InlineSpinner, PageLoader } from '../../components/ui/Loaders';

export function ProjectSettingsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const currentUser = useAppSelector((state) => state.auth.user);
  const {
    current: project,
    currentStatus,
    currentError,
    members,
    updateStatus,
    updateError,
    archiveStatus,
    archiveError,
    transferStatus,
    transferError,
  } = useAppSelector((state) => state.projects);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [savedProfile, setSavedProfile] = useState(false);

  const [newOwnerId, setNewOwnerId] = useState('');
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false);
  const [showTransferConfirm, setShowTransferConfirm] = useState(false);

  useEffect(() => {
    if (!projectId) return;
    dispatch(fetchProjectById(projectId));
    dispatch(fetchProjectMembers(projectId));
    return () => {
      dispatch(clearCurrentProject());
    };
  }, [projectId, dispatch]);

  useEffect(() => {
    if (project) {
      setName(project.name);
      setDescription(project.description || '');
    }
  }, [project]);

  const myMembership = members.find((m) => m.userId === currentUser?.id);
  const isOwner = currentUser?.globalRole === 'ADMIN' || myMembership?.role === 'OWNER';
  const otherMembers = members.filter((m) => m.userId !== project?.ownerId);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!projectId) return;
    setSavedProfile(false);
    const result = await dispatch(
      updateProject({ projectId, name: name.trim(), description: description.trim() || undefined })
    );
    if (updateProject.fulfilled.match(result)) {
      setSavedProfile(true);
    }
  };

  const handleArchive = async () => {
    if (!projectId) return;
    const result = await dispatch(archiveProject(projectId));
    if (archiveProject.fulfilled.match(result)) {
      setShowArchiveConfirm(false);
      navigate('/projects');
    }
  };

  const handleTransfer = async () => {
    if (!projectId || !newOwnerId) return;
    const result = await dispatch(transferProjectOwnership({ projectId, newOwnerId }));
    if (transferProjectOwnership.fulfilled.match(result)) {
      setShowTransferConfirm(false);
      setNewOwnerId('');
      dispatch(fetchProjectMembers(projectId));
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

  const selectedNewOwner = otherMembers.find((m) => m.userId === newOwnerId);

  return (
    <Container fluid className="px-3 px-md-4 py-4" style={{ maxWidth: 700 }}>
      <div className="mb-1">
        {projectId && (
          <Link to={`/projects/${projectId}`} className="small text-decoration-none">
            ← Back to {project?.name ?? 'project'}
          </Link>
        )}
      </div>

      <div className="mb-4">
        <h1 className="h4 fw-bold mb-1">Project settings</h1>
        <p className="text-muted small mb-0">
          {project?.status === 'ARCHIVED' ? 'This project is archived.' : 'Manage details, ownership, and archiving.'}
        </p>
      </div>

      {!isOwner ? (
        <ErrorState
          title="Owner access required"
          message="Only the project owner (or a global admin) can change these settings."
        />
      ) : (
        <>
          <Card className="tf-card mb-4">
            <Card.Body>
              <h2 className="h6 fw-bold mb-3">Details</h2>
              <Form onSubmit={handleSave} noValidate>
                {updateError && <ErrorState message={updateError} />}
                {savedProfile && updateStatus === 'succeeded' && (
                  <div className="text-success small mb-3">Saved.</div>
                )}

                <Form.Group className="mb-3" controlId="settingsName">
                  <Form.Label className="small fw-semibold">Project name</Form.Label>
                  <Form.Control
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSavedProfile(false);
                    }}
                    required
                    disabled={project?.status === 'ARCHIVED'}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="settingsDescription">
                  <Form.Label className="small fw-semibold">
                    Description <span className="text-muted fw-normal">(optional)</span>
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      setSavedProfile(false);
                    }}
                    disabled={project?.status === 'ARCHIVED'}
                  />
                </Form.Group>

                <Button type="submit" variant="primary" disabled={updateStatus === 'loading' || project?.status === 'ARCHIVED'}>
                  {updateStatus === 'loading' ? (
                    <>
                      <InlineSpinner /> Saving…
                    </>
                  ) : (
                    'Save changes'
                  )}
                </Button>
              </Form>
            </Card.Body>
          </Card>

          <Card className="tf-card mb-4">
            <Card.Body>
              <h2 className="h6 fw-bold mb-2">Transfer ownership</h2>
              <p className="text-muted small mb-3">
                Hand this project's ownership to another member. You'll become a manager on the project instead.
              </p>
              {transferError && <ErrorState message={transferError} />}

              {otherMembers.length === 0 ? (
                <p className="text-muted small mb-0">Add another member to the project before transferring ownership.</p>
              ) : (
                <div className="d-flex flex-column flex-sm-row gap-2" style={{ maxWidth: 480 }}>
                  <Form.Select value={newOwnerId} onChange={(e) => setNewOwnerId(e.target.value)}>
                    <option value="">Select a member…</option>
                    {otherMembers.map((m) => (
                      <option key={m.id} value={m.userId}>
                        {m.user.fullName} ({m.user.email})
                      </option>
                    ))}
                  </Form.Select>
                  <Button
                    variant="outline-primary"
                    disabled={!newOwnerId || transferStatus === 'loading' || project?.status === 'ARCHIVED'}
                    onClick={() => setShowTransferConfirm(true)}
                    className="flex-shrink-0"
                  >
                    Transfer
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>

          <Card className="tf-card border-danger-subtle">
            <Card.Body>
              <h2 className="h6 fw-bold mb-2 text-danger">Danger zone</h2>
              {archiveError && <ErrorState message={archiveError} />}
              {project?.status === 'ARCHIVED' ? (
                <p className="text-muted small mb-0">This project is already archived.</p>
              ) : (
                <>
                  <p className="text-muted small mb-3">
                    Archiving hides this project from active lists. This can't be undone from here.
                  </p>
                  <Button variant="outline-danger" size="sm" onClick={() => setShowArchiveConfirm(true)}>
                    Archive project
                  </Button>
                </>
              )}
            </Card.Body>
          </Card>
        </>
      )}

      <ConfirmModal
        show={showArchiveConfirm}
        title="Archive project"
        message={`Archive "${project?.name ?? 'this project'}"? It will be removed from your active projects list.`}
        confirmLabel="Archive"
        confirmVariant="danger"
        isProcessing={archiveStatus === 'loading'}
        onConfirm={handleArchive}
        onCancel={() => setShowArchiveConfirm(false)}
      />

      <ConfirmModal
        show={showTransferConfirm}
        title="Transfer ownership"
        message={`Make ${selectedNewOwner?.user.fullName ?? 'this member'} the owner of "${project?.name ?? 'this project'}"? You will become a manager instead.`}
        confirmLabel="Transfer ownership"
        confirmVariant="danger"
        isProcessing={transferStatus === 'loading'}
        onConfirm={handleTransfer}
        onCancel={() => setShowTransferConfirm(false)}
      />
    </Container>
  );
}