import { Spinner } from 'react-bootstrap';

interface PageLoaderProps {
  label?: string;
}

export function PageLoader({ label = 'Loading…' }: PageLoaderProps) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-muted">
      <Spinner animation="border" role="status" style={{ color: 'var(--tf-teal)' }} />
      <span className="mt-3 small">{label}</span>
    </div>
  );
}

export function InlineSpinner() {
  return <Spinner animation="border" size="sm" role="status" className="me-2" />;
}

export function CardSkeleton() {
  return (
    <div className="tf-card p-3 mb-3">
      <div className="tf-skeleton mb-2" style={{ height: 18, width: '60%' }} />
      <div className="tf-skeleton mb-2" style={{ height: 12, width: '90%' }} />
      <div className="tf-skeleton" style={{ height: 12, width: '40%' }} />
    </div>
  );
}

export function TaskCardSkeleton() {
  return (
    <div className="tf-task-card mb-2">
      <div className="tf-skeleton mb-2" style={{ height: 14, width: '75%' }} />
      <div className="tf-skeleton" style={{ height: 10, width: '40%' }} />
    </div>
  );
}
