import { useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { useAppDispatch } from '../../../app/hooks';
import { deleteTask, updateTask } from '../tasksSlice';
import { PriorityBadge } from '../../../components/ui/Badges';
import { ConfirmModal } from '../../../components/ui/ConfirmModal';
import { ProjectMember, Task, TaskStatus, TASK_STATUSES, TASK_STATUS_LABELS, isValidStatusTransition } from '../../../types';

interface TaskCardProps {
  task: Task;
  members: ProjectMember[];
  onEdit: (task: Task) => void;
  /** Whether the current user may change this task's title/details/status. Defaults to true for backward compatibility. */
  canEdit?: boolean;
  /** Whether the current user may delete this task. Defaults to true for backward compatibility. */
  canDelete?: boolean;
  /** Whether the current user may drag this task to reorder/move it. Defaults to false unless explicitly enabled. */
  canDrag?: boolean;
  isDragging?: boolean;
  onDragStart?: () => void;
  onDragEnd?: () => void;
  /** Called when another card is dropped directly onto this one (insert before this card). */
  onDropBefore?: () => void;
}

function formatDueDate(iso: string | null): { label: string; isOverdue: boolean } | null {
  if (!iso) return null;
  const due = new Date(iso);
  const now = new Date();
  const isOverdue = due.getTime() < now.getTime();
  const label = due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return { label, isOverdue };
}

export function TaskCard({
  task,
  members,
  onEdit,
  canEdit = true,
  canDelete = true,
  canDrag = false,
  isDragging = false,
  onDragStart,
  onDragEnd,
  onDropBefore,
}: TaskCardProps) {
  const dispatch = useAppDispatch();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDropTarget, setIsDropTarget] = useState(false);

  const assignee = members.find((m) => m.userId === task.assigneeId);
  const initials = assignee
    ? assignee.user.fullName
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : null;

  const due = formatDueDate(task.dueDate);
  const shortId = task.id.slice(0, 8);

  const handleStatusChange = (newStatus: TaskStatus) => {
    if (newStatus === task.status) return;
    dispatch(updateTask({ taskId: task.id, version: task.version, status: newStatus }));
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    const result = await dispatch(deleteTask(task.id));
    setIsDeleting(false);
    if (deleteTask.fulfilled.match(result)) {
      setShowDeleteConfirm(false);
    }
  };

  return (
    <>
      <div
        className={`tf-task-card priority-${task.priority}${isDragging ? ' tf-task-card-dragging' : ''}${
          isDropTarget ? ' tf-task-card-dropover' : ''
        }`}
        draggable={canDrag}
        onDragStart={(e) => {
          if (!canDrag) {
            e.preventDefault();
            return;
          }
          e.dataTransfer.effectAllowed = 'move';
          onDragStart?.();
        }}
        onDragEnd={() => {
          setIsDropTarget(false);
          onDragEnd?.();
        }}
        onDragOver={(e) => {
          if (!onDropBefore) return;
          e.preventDefault();
          e.stopPropagation();
          setIsDropTarget(true);
        }}
        onDragLeave={() => setIsDropTarget(false)}
        onDrop={(e) => {
          if (!onDropBefore) return;
          e.preventDefault();
          e.stopPropagation();
          setIsDropTarget(false);
          onDropBefore();
        }}
      >
        <div className="d-flex align-items-start justify-content-between">
          <button
            type="button"
            className="btn btn-link p-0 text-start text-decoration-none tf-task-title text-body"
            onClick={() => onEdit(task)}
            style={{ lineHeight: 1.3 }}
          >
            {task.title}
          </button>
          {(canEdit || canDelete) && (
            <Dropdown align="end">
              <Dropdown.Toggle
                as="button"
                className="btn btn-sm btn-link text-muted p-0 border-0"
                style={{ boxShadow: 'none' }}
                aria-label="Task actions"
              >
                ⋮
              </Dropdown.Toggle>
              <Dropdown.Menu>
                {canEdit && <Dropdown.Item onClick={() => onEdit(task)}>Edit</Dropdown.Item>}
                {canDelete && (
                  <Dropdown.Item className="text-danger" onClick={() => setShowDeleteConfirm(true)}>
                    Delete
                  </Dropdown.Item>
                )}
              </Dropdown.Menu>
            </Dropdown>
          )}
        </div>

        <div className="d-flex flex-wrap gap-1 align-items-center mb-1">
          <PriorityBadge priority={task.priority} />
          {due && (
            <span
              className={`small ${due.isOverdue && task.status !== 'DONE' ? 'text-danger fw-semibold' : 'text-muted'}`}
              style={{ fontSize: '0.72rem' }}
            >
              {due.isOverdue && task.status !== 'DONE' ? '⚠ ' : ''}
              {due.label}
            </span>
          )}
        </div>

        <div className="tf-task-meta">
          {canEdit ? (
            <select
              className="form-select form-select-sm"
              style={{ fontSize: '0.72rem', width: 'auto', maxWidth: '65%' }}
              value={task.status}
              onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
              aria-label={`Change status for ${task.title}`}
            >
              {TASK_STATUSES.filter((s) => isValidStatusTransition(task.status, s)).map((status) => (
                <option key={status} value={status}>
                  {TASK_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          ) : (
            <span className="small text-muted" style={{ fontSize: '0.72rem' }}>
              {TASK_STATUS_LABELS[task.status]}
            </span>
          )}

          <div className="d-flex align-items-center gap-2">
            <span className="tf-id-chip d-none d-sm-inline">#{shortId}</span>
            {initials ? (
              <span className="tf-avatar" title={assignee?.user.fullName}>
                {initials}
              </span>
            ) : (
              <span className="tf-avatar" style={{ background: 'var(--tf-slate-tint)', color: 'var(--tf-slate)' }} title="Unassigned">
                —
              </span>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        show={showDeleteConfirm}
        title="Delete this task?"
        message={`"${task.title}" will be removed. This can't be undone.`}
        confirmLabel="Delete"
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </>
  );
}
