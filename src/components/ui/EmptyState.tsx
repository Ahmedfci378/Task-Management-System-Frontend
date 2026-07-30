import { ReactNode } from 'react';
import { Button } from 'react-bootstrap';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  children?: ReactNode;
}

export function EmptyState({ icon = '◇', title, description, actionLabel, onAction, children }: EmptyStateProps) {
  return (
    <div className="tf-empty-state">
      <div className="tf-empty-icon" aria-hidden="true">
        {icon}
      </div>
      <h5 className="mb-2">{title}</h5>
      {description && <p className="mb-3 mx-auto" style={{ maxWidth: 420 }}>{description}</p>}
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
      {children}
    </div>
  );
}
