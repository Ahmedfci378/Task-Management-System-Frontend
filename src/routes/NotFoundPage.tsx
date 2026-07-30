import { Link } from 'react-router-dom';
import { Container } from 'react-bootstrap';

export function NotFoundPage() {
  return (
    <Container className="d-flex flex-column align-items-center justify-content-center text-center" style={{ minHeight: '70vh' }}>
      <div className="display-4 fw-bold mb-2" style={{ color: 'var(--tf-teal)' }}>
        404
      </div>
      <h1 className="h5 fw-bold mb-2">This page doesn't exist</h1>
      <p className="text-muted mb-4">The link may be broken, or the page may have moved.</p>
      <Link to="/projects" className="btn btn-primary">
        Back to projects
      </Link>
    </Container>
  );
}
