import { Link } from 'react-router-dom';
import { Container } from 'react-bootstrap';

export function UnauthorizedPage() {
  return (
    <Container
      className="d-flex flex-column align-items-center justify-content-center text-center"
      style={{ minHeight: '70vh' }}
    >
      <div className="display-4 fw-bold mb-2" style={{ color: 'var(--tf-coral)' }}>
        403
      </div>
      <h1 className="h5 fw-bold mb-2">You don't have access to this page</h1>
      <p className="text-muted mb-4">
        This area is restricted to a different role. If you think this is a mistake, ask a project owner or an
        administrator.
      </p>
      <Link to="/projects" className="btn btn-primary">
        Back to projects
      </Link>
    </Container>
  );
}
