import { Badge } from 'react-bootstrap';
import { TASK_PRIORITY_LABELS, TASK_STATUS_LABELS, TaskPriority, TaskStatus } from '../../types';

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <Badge className={`tf-badge-${status} fw-medium`}>{TASK_STATUS_LABELS[status]}</Badge>;
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <Badge className={`tf-badge-${priority} fw-medium`}>{TASK_PRIORITY_LABELS[priority]}</Badge>;
}
