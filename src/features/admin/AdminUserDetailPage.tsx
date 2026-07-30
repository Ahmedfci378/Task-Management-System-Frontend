import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge, Button, Card, Container, Form } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { clearCurrentUser, deactivateUser, fetchUserById, updateUserRole } from '../users/usersSlice';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageLoader } from '../../components/ui/Loaders';
import { GlobalRole } from '../../types';

const ROLES: GlobalRole[] = ['USER', 'ADMIN'];

export function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const currentUser = useAppSelector((state) => state.auth.user);
  const { current: user, currentStatus, currentError, updateRoleStatus, deactivateStatus } = useAppSelector(
    (state) => state.users
  );

  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (!id) return;
    dispatch(fetchUserById(id));
    return () => {
      dispatch(clearCurrentUser());
    };
  }, [id, dispatch]);

  const isMe = user?.id === currentUser?.id;

  const handleRoleChange = (role: GlobalRole) => {
    if (!user || role === user.globalRole) return;
    dispatch(updateUserRole({ id: user.id, globalRole: role }));
  };

  const confirmDeactivate = async () => {
    if (!user) return;
    const result = await dispatch(deactivateUser(user.id));
    if (deactivateUser.fulfilled.match(result)) {
      setShowConfirm(false);
      navigate('/admin/users');
    }
  };

  if (currentStatus === 'loading' && !user) {
    return <PageLoader label="Loading user…" />;
  }

  if (currentStatus === 'failed') {
    return (
      <Container className="py-4">
        <ErrorState
          title="Couldn't load this user"
          message={currentError || 'Something went wrong.'}
          onRetry={() => id && dispatch(fetchUserById(id))}
        />
        <Link to="/admin/users" className="small">
          ← Back to users
        </Link>
      </Container>
    );
  }

  if (!user) return null;

  return (
    <Container fluid className="px-3 px-md-4 py-4" style={{ maxWidth: 700 }}>
      <div className="mb-3">
        <Link to="/admin/users" className="small text-decoration-none">
          ← Back to users
        </Link>
      </div>

      <Card className="tf-card">
        <Card.Body>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div>
              <h1 className="h5 fw-bold mb-1">
                {user.fullName} {isMe && <span className="text-muted small">(you)</span>}
              </h1>
              <p className="text-muted small mb-0">{user.email}</p>
            </div>
            {user.isActive !== false ? (
              <Badge bg="success">Active</Badge>
            ) : (
              <Badge bg="secondary">Deactivated</Badge>
            )}
          </div>

          <Form.Group className="mb-3" style={{ maxWidth: 260 }}>
            <Form.Label className="small fw-semibold">Global role</Form.Label>
            <Form.Select
              value={user.globalRole}
              disabled={isMe || updateRoleStatus === 'loading'}
              onChange={(e) => handleRoleChange(e.target.value as GlobalRole)}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Form.Select>
            {isMe && <Form.Text className="text-muted">You can't change your own role.</Form.Text>}
          </Form.Group>

          {user.createdAt && (
            <div className="small text-muted mb-3">
              Joined {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
          )}

          {user.isActive !== false && !isMe && (
            <Button variant="outline-danger" size="sm" onClick={() => setShowConfirm(true)}>
              Deactivate this user
            </Button>
          )}
        </Card.Body>
      </Card>

      <ConfirmModal
        show={showConfirm}
        title="Deactivate user"
        message={`Deactivate ${user.fullName}? They will no longer be able to log in.`}
        confirmLabel="Deactivate"
        confirmVariant="danger"
        isProcessing={deactivateStatus === 'loading'}
        onConfirm={confirmDeactivate}
        onCancel={() => setShowConfirm(false)}
      />
    </Container>
  );
}