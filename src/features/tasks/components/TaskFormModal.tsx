import { FormEvent, useEffect, useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { clearMutationError, createTask, updateTask } from '../tasksSlice';
import { ProjectMember, TASK_PRIORITIES, TASK_PRIORITY_LABELS, Task } from '../../../types';
import { ErrorState } from '../../../components/ui/ErrorState';
import { InlineSpinner } from '../../../components/ui/Loaders';

interface TaskFormModalProps {
  show: boolean;
  projectId: string;
  members: ProjectMember[];
  editingTask?: Task | null;
  onClose: () => void;
  onSaved: () => void;
}

function toDateInputValue(iso: string | null): string {
  if (!iso) return '';
  return iso.slice(0, 10);
}

export function TaskFormModal({ show, projectId, members, editingTask, onClose, onSaved }: TaskFormModalProps) {
  const dispatch = useAppDispatch();
  const { mutationStatus, mutationError } = useAppSelector((state) => state.tasks);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<(typeof TASK_PRIORITIES)[number]>('MEDIUM');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const isEditing = Boolean(editingTask);

  useEffect(() => {
    if (show) {
      setTitle(editingTask?.title ?? '');
      setDescription(editingTask?.description ?? '');
      setPriority(editingTask?.priority ?? 'MEDIUM');
      setAssigneeId(editingTask?.assigneeId ?? '');
      setDueDate(toDateInputValue(editingTask?.dueDate ?? null));
      setLocalError(null);
      dispatch(clearMutationError());
    }
  }, [show, editingTask, dispatch]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (title.trim().length < 3) {
      setLocalError('Title must be at least 3 characters.');
      return;
    }

    const dueDateIso = dueDate ? new Date(`${dueDate}T23:59:59`).toISOString() : undefined;

    if (isEditing && editingTask) {
      const result = await dispatch(
        updateTask({
          taskId: editingTask.id,
          version: editingTask.version,
          title: title.trim(),
          description: description.trim() || undefined,
          priority,
          assigneeId: assigneeId || null,
          dueDate: dueDateIso ?? null,
        })
      );
      if (updateTask.fulfilled.match(result)) onSaved();
    } else {
      const result = await dispatch(
        createTask({
          projectId,
          title: title.trim(),
          description: description.trim() || undefined,
          priority,
          assigneeId: assigneeId || undefined,
          dueDate: dueDateIso,
        })
      );
      if (createTask.fulfilled.match(result)) onSaved();
    }
  };

  const isLoading = mutationStatus === 'loading';
  const today = new Date().toISOString().slice(0, 10);

  return (
    <Modal show={show} onHide={onClose} centered>
      <Form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title className="h5 mb-0">{isEditing ? 'Edit task' : 'New task'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {(localError || mutationError) && <ErrorState message={localError || mutationError || ''} />}

          <Form.Group className="mb-3" controlId="taskTitle">
            <Form.Label className="small fw-semibold">Title</Form.Label>
            <Form.Control
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Design the onboarding flow"
              autoFocus
              required
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="taskDescription">
            <Form.Label className="small fw-semibold">
              Description <span className="text-muted fw-normal">(optional)</span>
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more detail…"
            />
          </Form.Group>

          <div className="row g-3 mb-3">
            <div className="col-6">
              <Form.Group controlId="taskPriority">
                <Form.Label className="small fw-semibold">Priority</Form.Label>
                <Form.Select value={priority} onChange={(e) => setPriority(e.target.value as never)}>
                  {TASK_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {TASK_PRIORITY_LABELS[p]}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </div>
            <div className="col-6">
              <Form.Group controlId="taskDueDate">
                <Form.Label className="small fw-semibold">
                  Due date <span className="text-muted fw-normal">(optional)</span>
                </Form.Label>
                <Form.Control
                  type="date"
                  value={dueDate}
                  min={today}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </Form.Group>
            </div>
          </div>

          <Form.Group controlId="taskAssignee">
            <Form.Label className="small fw-semibold">
              Assignee <span className="text-muted fw-normal">(optional)</span>
            </Form.Label>
            <Form.Select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
              <option value="">Unassigned</option>
              {members.map((member) => (
                <option key={member.userId} value={member.userId}>
                  {member.user.fullName}
                </option>
              ))}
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
                <InlineSpinner /> Saving…
              </>
            ) : isEditing ? (
              'Save changes'
            ) : (
              'Create task'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
