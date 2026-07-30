import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Container, Form, Pagination, Table } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { deactivateUser, fetchUsers, updateUserRole } from '../users/usersSlice';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageLoader } from '../../components/ui/Loaders';
import { EmptyState } from '../../components/ui/EmptyState';
import { GlobalRole, User } from '../../types';

const ROLES: GlobalRole[] = ['USER', 'ADMIN'];

export function AdminUsersPage() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((state) => state.auth.user);
  const { items, meta, listStatus, listError, updateRoleError, deactivateStatus, deactivateError } =
    useAppSelector((state) => state.users);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [userToDeactivate, setUserToDeactivate] = useState<User | null>(null);

  useEffect(() => {
    const handle = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(handle);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const loadUsers = () => {
    dispatch(fetchUsers({ page, limit: 20, search: debouncedSearch }));
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, page]);

  const handleRoleChange = (user: User, role: GlobalRole) => {
    if (role === user.globalRole) return;
    dispatch(updateUserRole({ id: user.id, globalRole: role }));
  };

  const confirmDeactivate = async () => {
    if (!userToDeactivate) return;
    const result = await dispatch(deactivateUser(userToDeactivate.id));
    if (deactivateUser.fulfilled.match(result)) {
      setUserToDeactivate(null);
    }
  };

  const isLoading = listStatus === 'loading';
  const isEmpty = listStatus === 'succeeded' && items.length === 0;

  return (
    <Container fluid className="px-3 px-md-4 py-4" style={{ maxWidth: 1100 }}>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h4 fw-bold mb-1">Manage users</h1>
          <p className="text-muted small mb-0">Search users, change their global role, or deactivate an account.</p>
        </div>
      </div>

      <div className="mb-3" style={{ maxWidth: 360 }}>
        <Form.Control
          type="search"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search users"
        />
      </div>

      {listStatus === 'failed' && <ErrorState message={listError || 'Could not load users.'} onRetry={loadUsers} />}
      {updateRoleError && <ErrorState title="Couldn't update role" message={updateRoleError} />}
      {deactivateStatus === 'failed' && deactivateError && (
        <ErrorState title="Couldn't deactivate user" message={deactivateError} />
      )}

      {isLoading && <PageLoader label="Loading users…" />}

      {isEmpty && (
        <EmptyState
          icon="◇"
          title={debouncedSearch ? 'No matching users' : 'No users found'}
          description={debouncedSearch ? 'Try a different search term.' : undefined}
        />
      )}

      {!isLoading && items.length > 0 && (
        <>
          <Table responsive hover className="align-middle bg-white">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Global role</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((user) => {
                const isMe = user.id === currentUser?.id;
                return (
                  <tr key={user.id}>
                    <td>
                      <Link to={`/admin/users/${user.id}`} className="text-decoration-none">
                        {user.fullName}
                      </Link>
                      {isMe && <span className="text-muted small ms-1">(you)</span>}
                    </td>
                    <td className="text-muted small">{user.email}</td>
                    <td>
                      {user.isActive !== false ? (
                        <Badge bg="success" className="fw-medium">
                          Active
                        </Badge>
                      ) : (
                        <Badge bg="secondary" className="fw-medium">
                          Deactivated
                        </Badge>
                      )}
                    </td>
                    <td style={{ maxWidth: 160 }}>
                      <Form.Select
                        size="sm"
                        value={user.globalRole}
                        disabled={isMe}
                        onChange={(e) => handleRoleChange(user, e.target.value as GlobalRole)}
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </Form.Select>
                    </td>
                    <td className="text-end">
                      {user.isActive !== false && !isMe && (
                        <Button size="sm" variant="outline-danger" onClick={() => setUserToDeactivate(user)}>
                          Deactivate
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>

          {meta && meta.totalPages > 1 && (
            <Pagination className="justify-content-center">
              <Pagination.Prev disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} />
              <Pagination.Item active>{page}</Pagination.Item>
              <Pagination.Next
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              />
            </Pagination>
          )}
        </>
      )}

      <ConfirmModal
        show={Boolean(userToDeactivate)}
        title="Deactivate user"
        message={`Deactivate ${userToDeactivate?.fullName ?? 'this user'}? They will no longer be able to log in.`}
        confirmLabel="Deactivate"
        confirmVariant="danger"
        isProcessing={deactivateStatus === 'loading'}
        onConfirm={confirmDeactivate}
        onCancel={() => setUserToDeactivate(null)}
      />
    </Container>
  );
}