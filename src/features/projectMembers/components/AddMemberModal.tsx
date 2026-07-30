import { FormEvent, useEffect, useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { addProjectMember, clearAddError } from '../projectMembersSlice';
import { ErrorState } from '../../../components/ui/ErrorState';
import { InlineSpinner } from '../../../components/ui/Loaders';
import { ProjectRole } from '../../../types';

interface AddMemberModalProps {
  show: boolean;
  projectId: string;
  onClose: () => void;
  onAdded: () => void;
}

type InvitableRole = Exclude<ProjectRole, 'OWNER'>;

export function AddMemberModal({ show, projectId, onClose, onAdded }: AddMemberModalProps) {
  const dispatch = useAppDispatch();
  const { addStatus, addError } = useAppSelector((state) => state.projectMembers);

  const [email, setEmail] = useState('');
  const [role, setRole] = useState<InvitableRole>('MEMBER');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!show) {
      setEmail('');
      setRole('MEMBER');
      setLocalError(null);
      dispatch(clearAddError());
    }
  }, [show, dispatch]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!email.trim()) {
      setLocalError('Enter the email address of a registered user.');
      return;
    }

    const result = await dispatch(addProjectMember({ projectId, email: email.trim(), role }));
    if (addProjectMember.fulfilled.match(result)) {
      onAdded();
    }
  };

  const isLoading = addStatus === 'loading';

  return (
    <Modal show={show} onHide={onClose} centered>
      <Form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title className="h5 mb-0">Add a member</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {(localError || addError) && <ErrorState message={localError || addError || ''} />}

          <Form.Group className="mb-3" controlId="memberEmail">
            <Form.Label className="small fw-semibold">Email address</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teammate@example.com"
              autoFocus
              required
            />
            <Form.Text className="text-muted">
              They must already have an account — this doesn't send an invite email, it links an existing user
              to the project.
            </Form.Text>
          </Form.Group>

          <Form.Group controlId="memberRole">
            <Form.Label className="small fw-semibold">Project role</Form.Label>
            <Form.Select value={role} onChange={(e) => setRole(e.target.value as InvitableRole)}>
              <option value="MANAGER">Manager — can manage the project and all tasks</option>
              <option value="MEMBER">Member — can create tasks and manage their own</option>
              <option value="VIEWER">Viewer — read-only access</option>
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? (
              <>
                <InlineSpinner /> Adding…
              </>
            ) : (
              'Add member'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
