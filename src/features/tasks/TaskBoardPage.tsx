import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Alert, Button, Container } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchProjectById, fetchProjectMembers, clearCurrentProject } from '../projects/projectsSlice';
import { fetchTasks, clearConflict, reorderTask } from './tasksSlice';
import { TaskFiltersBar } from './components/TaskFiltersBar';
import { TaskCard } from './components/TaskCard';
import { TaskFormModal } from './components/TaskFormModal';
import { PageLoader, TaskCardSkeleton } from '../../components/ui/Loaders';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { ProjectRole, Task, TASK_STATUSES, TASK_STATUS_LABELS, TaskStatus, isValidStatusTransition } from '../../types';

const STATUS_DOT_COLORS: Record<string, string> = {
  TODO: 'var(--tf-slate)',
  IN_PROGRESS: 'var(--tf-teal)',
  IN_REVIEW: 'var(--tf-amber)',
  DONE: 'var(--tf-green)',
  CANCELLED: 'var(--tf-coral)',
};

// Client-side mirror of the backend's permissions matrix
// (src/common/utils/permissions.util.ts) - used only to decide what to show
// in the UI. The backend re-checks every action regardless.
const CAN_CREATE_TASK: ProjectRole[] = ['OWNER', 'MANAGER', 'MEMBER'];
const CAN_EDIT_ANY_TASK: ProjectRole[] = ['OWNER', 'MANAGER'];
const CAN_DELETE_ANY_TASK: ProjectRole[] = ['OWNER', 'MANAGER'];
const CAN_REORDER_TASK: ProjectRole[] = ['OWNER', 'MANAGER', 'MEMBER'];
const CAN_MANAGE_PROJECT: ProjectRole[] = ['OWNER', 'MANAGER'];

export function TaskBoardPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const dispatch = useAppDispatch();

  const { user: currentUser } = useAppSelector((state) => state.auth);
  const { current: project, currentStatus, currentError, members } = useAppSelector((state) => state.projects);
  const { items: tasks, listStatus, listError, filters, conflictTaskId, reorderError } = useAppSelector(
    (state) => state.tasks
  );

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<TaskStatus | null>(null);

  useEffect(() => {
    if (!projectId) return;
    dispatch(fetchProjectById(projectId));
    dispatch(fetchProjectMembers(projectId));
    return () => {
      dispatch(clearCurrentProject());
    };
  }, [projectId, dispatch]);

  const loadTasks = () => {
    if (!projectId) return;
    dispatch(fetchTasks({ projectId, filters }));
  };

  useEffect(() => {
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, filters]);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<string, Task[]> = {};
    TASK_STATUSES.forEach((status) => {
      grouped[status] = tasks.filter((t) => t.status === status).sort((a, b) => a.position - b.position);
    });
    return grouped;
  }, [tasks]);

  // Global ADMIN users act as an implicit OWNER on every project (mirrors
  // requireProjectMembership on the backend, which grants the same).
  const myMembership = members.find((m) => m.userId === currentUser?.id);
  const myEffectiveRole: ProjectRole | undefined =
    currentUser?.globalRole === 'ADMIN' ? 'OWNER' : myMembership?.role;

  const canCreateTask = Boolean(myEffectiveRole && CAN_CREATE_TASK.includes(myEffectiveRole));
  const canReorderAny = Boolean(myEffectiveRole && CAN_REORDER_TASK.includes(myEffectiveRole));
  const canManageProject = Boolean(myEffectiveRole && CAN_MANAGE_PROJECT.includes(myEffectiveRole));

  const canEditTask = (task: Task): boolean => {
    if (myEffectiveRole && CAN_EDIT_ANY_TASK.includes(myEffectiveRole)) return true;
    return task.assigneeId === currentUser?.id || task.createdBy === currentUser?.id;
  };

  const canDeleteTask = (task: Task): boolean => {
    if (myEffectiveRole && CAN_DELETE_ANY_TASK.includes(myEffectiveRole)) return true;
    return task.createdBy === currentUser?.id;
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setShowTaskModal(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleDragStart = (taskId: string) => {
    setDraggedTaskId(taskId);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverStatus(null);
  };

  const handleColumnDrop = (status: TaskStatus, beforeTaskId?: string, afterTaskId?: string) => {
    if (!draggedTaskId) return;
    const draggedTask = tasks.find((t) => t.id === draggedTaskId);
    setDraggedTaskId(null);
    setDragOverStatus(null);
    if (!draggedTask) return;
    if (!canReorderAny && !canEditTask(draggedTask)) return;
    if (!isValidStatusTransition(draggedTask.status, status)) return;
    if (draggedTask.status === status && !beforeTaskId && !afterTaskId) return;

    dispatch(
      reorderTask({
        taskId: draggedTask.id,
        newStatus: draggedTask.status === status ? undefined : status,
        beforeTaskId,
        afterTaskId,
      })
    );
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

  const isLoadingTasks = listStatus === 'loading';
  const isEmpty = listStatus === 'succeeded' && tasks.length === 0;
  const hasActiveFilters = Boolean(filters.status || filters.priority || filters.assigneeId || filters.search);

  return (
    <Container fluid className="px-3 px-md-4 py-4" style={{ maxWidth: 1400 }}>
      <div className="mb-1 d-flex align-items-center justify-content-between">
        <Link to="/projects" className="small text-decoration-none">
          ← All projects
        </Link>
        {projectId && (
          <div className="d-flex gap-3">
            <Link to={`/projects/${projectId}/members`} className="small text-decoration-none">
              Members
            </Link>
            {canManageProject && (
              <Link to={`/projects/${projectId}/settings`} className="small text-decoration-none">
                Settings
              </Link>
            )}
          </div>
        )}
      </div>

      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-3">
        <div>
          <h1 className="h4 fw-bold mb-1">{project?.name}</h1>
          {project?.description && <p className="text-muted small mb-0">{project.description}</p>}
        </div>
        {canCreateTask && (
          <Button variant="primary" onClick={openCreateModal}>
            + New task
          </Button>
        )}
      </div>

      {conflictTaskId && (
        <Alert
          variant="warning"
          dismissible
          onClose={() => dispatch(clearConflict())}
          className="d-flex align-items-center justify-content-between"
        >
          <span className="small">
            One of your changes couldn't be saved because that task was updated elsewhere in the meantime.
          </span>
          <Button
            size="sm"
            variant="outline-dark"
            className="flex-shrink-0 ms-2"
            onClick={() => {
              dispatch(clearConflict());
              loadTasks();
            }}
          >
            Reload tasks
          </Button>
        </Alert>
      )}

      {reorderError && <ErrorState message={reorderError} title="Couldn't move that task" />}

      <TaskFiltersBar members={members} />

      {listStatus === 'failed' && (
        <ErrorState message={listError || 'Could not load tasks.'} onRetry={loadTasks} />
      )}

      {isEmpty && !hasActiveFilters && (
        <EmptyState
          icon="✓"
          title="No tasks yet"
          description={
            canCreateTask
              ? 'Create the first task to start tracking work on this project.'
              : 'No tasks have been created in this project yet.'
          }
          actionLabel={canCreateTask ? 'Create a task' : undefined}
          onAction={canCreateTask ? openCreateModal : undefined}
        />
      )}

      {isEmpty && hasActiveFilters && (
        <EmptyState icon="⌕" title="No tasks match your filters" description="Try adjusting or clearing your filters." />
      )}

      {!isEmpty && (
        <div className="tf-board">
          {TASK_STATUSES.map((status) => {
            const columnTasks = tasksByStatus[status] ?? [];
            const isDropTarget = draggedTaskId !== null && dragOverStatus === status;
            const draggedTask = draggedTaskId ? tasks.find((t) => t.id === draggedTaskId) : undefined;
            const isValidDropColumn =
              draggedTask ? isValidStatusTransition(draggedTask.status, status) : true;

            return (
              <div
                key={status}
                className={`tf-board-col${isDropTarget ? ' tf-board-col-dragover' : ''}${
                  draggedTaskId && !isValidDropColumn ? ' tf-board-col-invalid' : ''
                }`}
                onDragOver={(e) => {
                  if (!draggedTaskId) return;
                  e.preventDefault();
                  setDragOverStatus(status);
                }}
                onDragLeave={() => {
                  setDragOverStatus((prev) => (prev === status ? null : prev));
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const lastTask = columnTasks[columnTasks.length - 1];
                  handleColumnDrop(status, undefined, lastTask && lastTask.id !== draggedTaskId ? lastTask.id : undefined);
                }}
              >
                <div className="tf-board-col-header">
                  <span>
                    <span className="tf-status-dot" style={{ backgroundColor: STATUS_DOT_COLORS[status] }} />
                    {TASK_STATUS_LABELS[status]}
                  </span>
                  <span>{columnTasks.length}</span>
                </div>

                {isLoadingTasks ? (
                  <>
                    <TaskCardSkeleton />
                    <TaskCardSkeleton />
                  </>
                ) : (
                  columnTasks.map((task, index) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      members={members}
                      onEdit={openEditModal}
                      canEdit={canEditTask(task)}
                      canDelete={canDeleteTask(task)}
                      canDrag={canReorderAny || canEditTask(task)}
                      isDragging={draggedTaskId === task.id}
                      onDragStart={() => handleDragStart(task.id)}
                      onDragEnd={handleDragEnd}
                      onDropBefore={() => {
                        const prevTask = index > 0 ? columnTasks[index - 1] : undefined;
                        handleColumnDrop(
                          status,
                          task.id,
                          prevTask && prevTask.id !== draggedTaskId ? prevTask.id : undefined
                        );
                      }}
                    />
                  ))
                )}

                {!isLoadingTasks && columnTasks.length === 0 && (
                  <div className="text-center text-muted small py-3">No tasks</div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {projectId && (
        <TaskFormModal
          show={showTaskModal}
          projectId={projectId}
          members={members}
          editingTask={editingTask}
          onClose={() => setShowTaskModal(false)}
          onSaved={() => setShowTaskModal(false)}
        />
      )}
    </Container>
  );
}
