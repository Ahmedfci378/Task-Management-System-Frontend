import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Form } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { clearAuthError, registerUser } from './authSlice';
import { InlineSpinner } from '../../components/ui/Loaders';
import { ErrorState } from '../../components/ui/ErrorState';

const PASSWORD_HINT = 'At least 8 characters, with one uppercase letter and one number.';

export function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error, isAuthenticated } = useAppSelector((state) => state.auth);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/projects', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (fullName.trim().length < 2) {
      setValidationError('Please enter your full name.');
      return;
    }
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setValidationError(PASSWORD_HINT);
      return;
    }

    dispatch(registerUser({ email, password, fullName }));
  };

  const isLoading = status === 'loading';

  return (
    <Card className="tf-auth-card" style={{ width: '100%', maxWidth: 440 }}>
      <Card.Body className="p-4 p-md-5">
        <div className="tf-auth-mark">TF</div>
        <h1 className="h4 fw-bold mb-1">Create your account</h1>
        <p className="text-muted small mb-4">Set up a workspace for you and your team.</p>

        {(error || validationError) && (
          <ErrorState
            message={validationError || error || ''}
            onDismiss={() => {
              setValidationError(null);
              dispatch(clearAuthError());
            }}
          />
        )}

        <Form onSubmit={handleSubmit} noValidate>
          <Form.Group className="mb-3" controlId="registerFullName">
            <Form.Label className="small fw-semibold">Full name</Form.Label>
            <Form.Control
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ada Lovelace"
              required
              autoFocus
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="registerEmail">
            <Form.Label className="small fw-semibold">Email</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
            />
          </Form.Group>

          <Form.Group className="mb-2" controlId="registerPassword">
            <Form.Label className="small fw-semibold">Password</Form.Label>
            <Form.Control
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              required
            />
          </Form.Group>
          <p className="text-muted mb-4" style={{ fontSize: '0.78rem' }}>
            {PASSWORD_HINT}
          </p>

          <Button type="submit" variant="primary" className="w-100 mb-3" disabled={isLoading}>
            {isLoading ? (
              <>
                <InlineSpinner /> Creating account…
              </>
            ) : (
              'Create account'
            )}
          </Button>

          <p className="text-center small text-muted mb-0">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </Form>
      </Card.Body>
    </Card>
  );
}
