import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { logoutAllUser } from '../auth/authSlice';
import {
  changeMyPassword,
  clearChangePasswordStatus,
  clearUpdateProfileError,
  fetchMyProfile,
  updateMyProfile,
} from '../users/usersSlice';
import { ErrorState } from '../../components/ui/ErrorState';
import { InlineSpinner, PageLoader } from '../../components/ui/Loaders';
import { ConfirmModal } from '../../components/ui/ConfirmModal';

export function ProfilePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const {
    profile,
    profileStatus,
    profileError,
    updateProfileStatus,
    updateProfileError,
    changePasswordStatus,
    changePasswordError,
  } = useAppSelector((state) => state.users);

  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordLocalError, setPasswordLocalError] = useState<string | null>(null);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const [showLogoutAllConfirm, setShowLogoutAllConfirm] = useState(false);

  useEffect(() => {
    dispatch(fetchMyProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setAvatarUrl(profile.avatarUrl || '');
    }
  }, [profile]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileSaved(false);
    dispatch(clearUpdateProfileError());
    const result = await dispatch(
      updateMyProfile({ fullName: fullName.trim(), avatarUrl: avatarUrl.trim() || undefined })
    );
    if (updateMyProfile.fulfilled.match(result)) {
      setProfileSaved(true);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordLocalError(null);
    setPasswordSaved(false);
    dispatch(clearChangePasswordStatus());

    if (newPassword.length < 8) {
      setPasswordLocalError('New password must be at least 8 characters.');
      return;
    }

    const result = await dispatch(changeMyPassword({ currentPassword, newPassword }));
    if (changeMyPassword.fulfilled.match(result)) {
      setCurrentPassword('');
      setNewPassword('');
      setPasswordSaved(true);
    }
  };

  const handleLogoutAll = async () => {
    await dispatch(logoutAllUser());
    setShowLogoutAllConfirm(false);
    navigate('/login', { replace: true });
  };

  if (profileStatus === 'loading' && !profile) {
    return <PageLoader label="Loading your profile…" />;
  }

  if (profileStatus === 'failed') {
    return (
      <Container className="py-4">
        <ErrorState
          title="Couldn't load your profile"
          message={profileError || 'Something went wrong.'}
          onRetry={() => dispatch(fetchMyProfile())}
        />
      </Container>
    );
  }

  return (
    <Container fluid className="px-3 px-md-4 py-4" style={{ maxWidth: 700 }}>
      <div className="mb-4">
        <h1 className="h4 fw-bold mb-1">My profile</h1>
        <p className="text-muted small mb-0">Manage your account details and security.</p>
      </div>

      <Card className="tf-card mb-4">
        <Card.Body>
          <h2 className="h6 fw-bold mb-3">Profile details</h2>
          <Form onSubmit={handleSaveProfile} noValidate>
            {updateProfileError && <ErrorState message={updateProfileError} />}
            {profileSaved && updateProfileStatus === 'succeeded' && (
              <div className="text-success small mb-3">Profile updated.</div>
            )}

            <Row>
              <Col md={7}>
                <Form.Group className="mb-3" controlId="profileFullName">
                  <Form.Label className="small fw-semibold">Full name</Form.Label>
                  <Form.Control
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      setProfileSaved(false);
                    }}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3" controlId="profileAvatarUrl">
              <Form.Label className="small fw-semibold">
                Avatar URL <span className="text-muted fw-normal">(optional)</span>
              </Form.Label>
              <Form.Control
                type="url"
                value={avatarUrl}
                onChange={(e) => {
                  setAvatarUrl(e.target.value);
                  setProfileSaved(false);
                }}
                placeholder="https://…"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Email</Form.Label>
              <Form.Control type="email" value={profile?.email ?? ''} disabled readOnly />
              <Form.Text className="text-muted">Your email address can't be changed.</Form.Text>
            </Form.Group>

            <Button type="submit" variant="primary" disabled={updateProfileStatus === 'loading'}>
              {updateProfileStatus === 'loading' ? (
                <>
                  <InlineSpinner /> Saving…
                </>
              ) : (
                'Save changes'
              )}
            </Button>
          </Form>
        </Card.Body>
      </Card>

      <Card className="tf-card mb-4">
        <Card.Body>
          <h2 className="h6 fw-bold mb-3">Change password</h2>
          <Form onSubmit={handleChangePassword} noValidate>
            {(passwordLocalError || changePasswordError) && (
              <ErrorState message={passwordLocalError || changePasswordError || ''} />
            )}
            {passwordSaved && changePasswordStatus === 'succeeded' && (
              <div className="text-success small mb-3">Password changed.</div>
            )}

            <Form.Group className="mb-3" controlId="currentPassword">
              <Form.Label className="small fw-semibold">Current password</Form.Label>
              <Form.Control
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="newPassword">
              <Form.Label className="small fw-semibold">New password</Form.Label>
              <Form.Control
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
              />
              <Form.Text className="text-muted">At least 8 characters.</Form.Text>
            </Form.Group>

            <Button type="submit" variant="primary" disabled={changePasswordStatus === 'loading'}>
              {changePasswordStatus === 'loading' ? (
                <>
                  <InlineSpinner /> Updating…
                </>
              ) : (
                'Change password'
              )}
            </Button>
          </Form>
        </Card.Body>
      </Card>

      <Card className="tf-card">
        <Card.Body>
          <h2 className="h6 fw-bold mb-2">Sessions</h2>
          <p className="text-muted small mb-3">
            Sign out of every device where you're currently logged in, including this one.
          </p>
          <Button variant="outline-danger" size="sm" onClick={() => setShowLogoutAllConfirm(true)}>
            Log out of all devices
          </Button>
        </Card.Body>
      </Card>

      <ConfirmModal
        show={showLogoutAllConfirm}
        title="Log out of all devices"
        message="This will end every active session for your account, including this one. You'll need to log in again."
        confirmLabel="Log out everywhere"
        confirmVariant="danger"
        onConfirm={handleLogoutAll}
        onCancel={() => setShowLogoutAllConfirm(false)}
      />
    </Container>
  );
}