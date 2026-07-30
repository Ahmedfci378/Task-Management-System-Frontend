import { Link, useNavigate } from 'react-router-dom';
import { Container, Nav, Navbar, NavDropdown } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { logoutUser } from '../../features/auth/authSlice';

export function AppNavbar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);

  const initials = user?.fullName
    ? user.fullName
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?';

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login', { replace: true });
  };

  return (
    <Navbar expand="md" className="tf-navbar" variant="dark" sticky="top">
      <Container fluid className="px-3 px-md-4">
        <Navbar.Brand as={Link} to="/projects" className="d-flex align-items-center">
          <span className="tf-brand-mark">TF</span>
          TaskFlow
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-navbar" />
        <Navbar.Collapse id="main-navbar">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/projects">
              Projects
            </Nav.Link>
            <Nav.Link as={Link} to="/tasks/my">
              My Tasks
            </Nav.Link>
            {user?.globalRole === 'ADMIN' && (
              <Nav.Link as={Link} to="/admin/users">
                Users
              </Nav.Link>
            )}
          </Nav>
          <Nav>
            <NavDropdown
              align="end"
              title={
                <span className="d-inline-flex align-items-center">
                  <span className="tf-avatar me-2">{initials}</span>
                  <span className="d-none d-sm-inline">{user?.fullName}</span>
                </span>
              }
              id="user-menu"
            >
              <NavDropdown.ItemText className="small text-muted">{user?.email}</NavDropdown.ItemText>
              <NavDropdown.Divider />
              <NavDropdown.Item as={Link} to="/profile">
                My profile
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={handleLogout}>Log out</NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
