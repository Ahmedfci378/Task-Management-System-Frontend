import { Col, Form, Row } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { clearFilters, setFilters } from '../tasksSlice';
import { ProjectMember, TASK_PRIORITIES, TASK_PRIORITY_LABELS, TASK_STATUSES, TASK_STATUS_LABELS } from '../../../types';

interface TaskFiltersBarProps {
  members: ProjectMember[];
}

export function TaskFiltersBar({ members }: TaskFiltersBarProps) {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.tasks.filters);

  const hasActiveFilters = Boolean(filters.status || filters.priority || filters.assigneeId || filters.search);

  return (
    <Row className="g-2 align-items-center mb-3">
      <Col xs={12} sm={6} md={3}>
        <Form.Control
          type="search"
          placeholder="Search tasks…"
          value={filters.search ?? ''}
          onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
          aria-label="Search tasks"
        />
      </Col>
      <Col xs={6} sm={3} md={2}>
        <Form.Select
          value={filters.status ?? ''}
          onChange={(e) => dispatch(setFilters({ status: e.target.value as never }))}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {TASK_STATUS_LABELS[status]}
            </option>
          ))}
        </Form.Select>
      </Col>
      <Col xs={6} sm={3} md={2}>
        <Form.Select
          value={filters.priority ?? ''}
          onChange={(e) => dispatch(setFilters({ priority: e.target.value as never }))}
          aria-label="Filter by priority"
        >
          <option value="">All priorities</option>
          {TASK_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {TASK_PRIORITY_LABELS[priority]}
            </option>
          ))}
        </Form.Select>
      </Col>
      <Col xs={6} sm={4} md={3}>
        <Form.Select
          value={filters.assigneeId ?? ''}
          onChange={(e) => dispatch(setFilters({ assigneeId: e.target.value }))}
          aria-label="Filter by assignee"
        >
          <option value="">Everyone</option>
          {members.map((member) => (
            <option key={member.userId} value={member.userId}>
              {member.user.fullName}
            </option>
          ))}
        </Form.Select>
      </Col>
      {hasActiveFilters && (
        <Col xs={6} sm={2} md="auto">
          <button
            type="button"
            className="btn btn-link btn-sm text-decoration-none px-0"
            onClick={() => dispatch(clearFilters())}
          >
            Clear filters
          </button>
        </Col>
      )}
    </Row>
  );
}
