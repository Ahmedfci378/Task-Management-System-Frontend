import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Form, Table } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchMyTasks } from './tasksSlice';
import { PriorityBadge, StatusBadge } from '../../components/ui/Badges';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageLoader } from '../../components/ui/Loaders';
import { EmptyState } from '../../components/ui/EmptyState';
import { TASK_STATUSES, TASK_STATUS_LABELS, TaskStatus } from '../../types';

export function MyTasksPage() {
  const dispatch = useAppDispatch();
  const { myTasks, myTasksStatus, myTasksError } = useAppSelector((state) => state.tasks);

  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');

  const load = () => {
    dispatch(fetchMyTasks(statusFilter ? { status: statusFilter } : undefined));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const isLoading = myTasksStatus === 'loading';
  const isEmpty = myTasksStatus === 'succeeded' && myTasks.length === 0;

  const isOverdue = (dueDate: string | null, status: TaskStatus) =>
    Boolean(dueDate) && new Date(dueDate as string).getTime() < Date.now() && status !== 'DONE';

  return (
    <Container fluid className="px-3 px-md-4 py-4" style={{ maxWidth: 1100 }}>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h4 fw-bold mb-1">My tasks</h1>
          <p className="text-muted small mb-0">Everything assigned to you, across every project.</p>
        </div>
        <Form.Select
          style={{ maxWidth: 220 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as TaskStatus | '')}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {TASK_STATUS_LABELS[s]}
            </option>
          ))}
        </Form.Select>
      </div>

      {myTasksStatus === 'failed' && (
        <ErrorState message={myTasksError || 'Could not load your tasks.'} onRetry={load} />
      )}

      {isLoading && <PageLoader label="Loading your tasks…" />}

      {isEmpty && (
        <EmptyState
          icon="✓"
          title="Nothing assigned to you"
          description={statusFilter ? 'Try a different status filter.' : "You're all caught up."}
        />
      )}

      {!isLoading && myTasks.length > 0 && (
        <Table responsive hover className="align-middle bg-white">
          <thead>
            <tr>
              <th>Task</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Due date</th>
            </tr>
          </thead>
          <tbody>
            {myTasks.map((task) => (
              <tr key={task.id}>
                <td>
                  <Link to={`/projects/${task.projectId}`} className="text-decoration-none">
                    {task.title}
                  </Link>
                </td>
                <td>
                  <StatusBadge status={task.status} />
                </td>
                <td>
                  <PriorityBadge priority={task.priority} />
                </td>
                <td>
                  {task.dueDate ? (
                    <span className={isOverdue(task.dueDate, task.status) ? 'text-danger fw-semibold small' : 'small'}>
                      {isOverdue(task.dueDate, task.status) ? '⚠ ' : ''}
                      {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  ) : (
                    <span className="text-muted small">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
}