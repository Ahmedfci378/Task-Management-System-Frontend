import { FormEvent, useEffect, useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { clearCreateError, createProject } from '../projectsSlice';
import { ErrorState } from '../../../components/ui/ErrorState';
import { InlineSpinner } from '../../../components/ui/Loaders';

interface CreateProjectModalProps {
  show: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function CreateProjectModal({ show, onClose, onCreated }: CreateProjectModalProps) {
  const dispatch = useAppDispatch();
  const { createStatus, createError } = useAppSelector((state) => state.projects);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!show) {
      setName('');
      setDescription('');
      setLocalError(null);
      dispatch(clearCreateError());
    }
  }, [show, dispatch]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (name.trim().length < 3) {
      setLocalError('Project name must be at least 3 characters.');
      return;
    }

    const result = await dispatch(createProject({ name: name.trim(), description: description.trim() || undefined }));
    if (createProject.fulfilled.match(result)) {
      onCreated();
    }
  };

  const isLoading = createStatus === 'loading';

  return (
    <Modal show={show} onHide={onClose} centered>
      <Form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title className="h5 mb-0">New project</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {(localError || createError) && <ErrorState message={localError || createError || ''} />}

          <Form.Group className="mb-3" controlId="projectName">
            <Form.Label className="small fw-semibold">Project name</Form.Label>
            <Form.Control
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Website Redesign"
              autoFocus
              required
            />
          </Form.Group>

          <Form.Group controlId="projectDescription">
            <Form.Label className="small fw-semibold">
              Description <span className="text-muted fw-normal">(optional)</span>
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this project about?"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? (
              <>
                <InlineSpinner /> Creating…
              </>
            ) : (
              'Create project'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
