import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Form } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { clearAuthError, loginUser } from './authSlice';
import { InlineSpinner } from '../../components/ui/Loaders';
import { ErrorState } from '../../components/ui/ErrorState';

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { status, error, isAuthenticated } = useAppSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      const redirectTo = searchParams.get('redirectTo');
      navigate(redirectTo || '/projects', { replace: true });
    }
  }, [isAuthenticated, navigate, searchParams]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    dispatch(loginUser({ email, password }));
  };

  const isLoading = status === 'loading';

  return (
    <Card className="tf-auth-card" style={{ width: '100%', maxWidth: 420 }}>
      <Card.Body className="p-4 p-md-5">
        <div className="tf-auth-mark">TF</div>
        <h1 className="h4 fw-bold mb-1">Welcome back</h1>
        <p className="text-muted small mb-4">Sign in to see what's on your plate today.</p>

        {error && <ErrorState message={error} onDismiss={() => dispatch(clearAuthError())} />}

        <Form onSubmit={handleSubmit} noValidate>
          <Form.Group className="mb-3" controlId="loginEmail">
            <Form.Label className="small fw-semibold">Email</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
              autoFocus
            />
          </Form.Group>

          <Form.Group className="mb-4" controlId="loginPassword">
            <Form.Label className="small fw-semibold">Password</Form.Label>
            <Form.Control
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              required
            />
          </Form.Group>

          <Button type="submit" variant="primary" className="w-100 mb-3" disabled={isLoading}>
            {isLoading ? (
              <>
                <InlineSpinner /> Signing in…
              </>
            ) : (
              'Sign in'
            )}
          </Button>

          <p className="text-center small text-muted mb-0">
            Don't have an account? <Link to="/register">Create one</Link>
          </p>
        </Form>
      </Card.Body>
    </Card>
  );
}
