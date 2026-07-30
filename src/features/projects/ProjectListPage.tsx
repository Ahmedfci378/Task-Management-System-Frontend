import { useEffect, useState } from 'react';
import { Button, Col, Container, Form, Row } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchProjects } from './projectsSlice';
import { ProjectCard } from './components/ProjectCard';
import { CreateProjectModal } from './components/CreateProjectModal';
import { CardSkeleton } from '../../components/ui/Loaders';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';

export function ProjectListPage() {
  const dispatch = useAppDispatch();
  const { items, listStatus, listError } = useAppSelector((state) => state.projects);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    const handle = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(handle);
  }, [search]);

  const loadProjects = () => {
    dispatch(fetchProjects({ search: debouncedSearch }));
  };

  useEffect(() => {
    loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const isLoading = listStatus === 'loading';
  const isEmpty = listStatus === 'succeeded' && items.length === 0;

  return (
    <Container fluid className="px-3 px-md-4 py-4" style={{ maxWidth: 1200 }}>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h4 fw-bold mb-1">Projects</h1>
          <p className="text-muted small mb-0">Everything you're a part of, in one place.</p>
        </div>
        <Button variant="primary" onClick={() => setShowCreateModal(true)}>
          + New project
        </Button>
      </div>

      <Row className="mb-4">
        <Col md={5} lg={4}>
          <Form.Control
            type="search"
            placeholder="Search projects…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search projects"
          />
        </Col>
      </Row>

      {listStatus === 'failed' && (
        <ErrorState message={listError || 'Could not load projects.'} onRetry={loadProjects} />
      )}

      {isLoading && (
        <Row xs={1} sm={2} lg={3} className="g-3">
          {[1, 2, 3].map((n) => (
            <Col key={n}>
              <CardSkeleton />
            </Col>
          ))}
        </Row>
      )}

      {isEmpty && (
        <EmptyState
          icon="▢"
          title={debouncedSearch ? 'No matching projects' : 'No projects yet'}
          description={
            debouncedSearch
              ? 'Try a different search term.'
              : 'Create your first project to start organizing tasks with your team.'
          }
          actionLabel={debouncedSearch ? undefined : 'Create a project'}
          onAction={debouncedSearch ? undefined : () => setShowCreateModal(true)}
        />
      )}

      {listStatus === 'succeeded' && items.length > 0 && (
        <Row xs={1} sm={2} lg={3} className="g-3">
          {items.map((project) => (
            <Col key={project.id}>
              <ProjectCard project={project} />
            </Col>
          ))}
        </Row>
      )}

      <CreateProjectModal
        show={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={() => setShowCreateModal(false)}
      />
    </Container>
  );
}
