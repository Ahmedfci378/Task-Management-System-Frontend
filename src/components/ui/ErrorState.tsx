import { Alert, Button } from 'react-bootstrap';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function ErrorState({ title = 'Something went wrong', message, onRetry, onDismiss }: ErrorStateProps) {
  return (
    <Alert
      variant="danger"
      onClose={onDismiss}
      dismissible={Boolean(onDismiss)}
      className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2"
    >
      <div>
        <Alert.Heading className="h6 mb-1">{title}</Alert.Heading>
        <div className="small mb-0">{message}</div>
      </div>
      {onRetry && (
        <Button size="sm" variant="outline-danger" onClick={onRetry} className="flex-shrink-0">
          Try again
        </Button>
      )}
    </Alert>
  );
}

export function InlineFieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <div className="invalid-feedback d-block">{message}</div>;
}
