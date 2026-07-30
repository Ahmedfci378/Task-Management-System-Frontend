import { useNavigate } from 'react-router-dom';
import { Badge, Card } from 'react-bootstrap';
import { Project } from '../../../types';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const navigate = useNavigate();

  const initial = project.name.trim().charAt(0).toUpperCase() || '?';

  return (
    <Card
      className="tf-card tf-project-card"
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/projects/${project.id}`)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') navigate(`/projects/${project.id}`);
      }}
    >
      <Card.Body className="d-flex flex-column">
        <div className="d-flex align-items-start justify-content-between mb-2">
          <div
            className="d-flex align-items-center justify-content-center rounded-2 fw-bold"
            style={{
              width: 40,
              height: 40,
              background: 'var(--tf-teal-tint)',
              color: 'var(--tf-teal-dark)',
              fontSize: '1.05rem',
            }}
          >
            {initial}
          </div>
          {project.status === 'ARCHIVED' && (
            <Badge bg="secondary" className="text-uppercase" style={{ fontSize: '0.65rem' }}>
              Archived
            </Badge>
          )}
        </div>
        <Card.Title className="h6 fw-bold mb-1">{project.name}</Card.Title>
        <Card.Text className="text-muted small flex-grow-1" style={{ minHeight: '2.5em' }}>
          {project.description || 'No description provided.'}
        </Card.Text>
        <div className="small text-muted mt-2 pt-2 border-top">
          Created {new Date(project.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      </Card.Body>
    </Card>
  );
}
