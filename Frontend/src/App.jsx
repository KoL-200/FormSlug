import { useEffect, useState } from 'react';
import { apiRequest, restoreSession, setActiveAccessToken } from './lib/api.js';
import { LandingPage } from './components/LandingPage.jsx';
import { AuthView } from './components/AuthView.jsx';
import { Dashboard } from './components/Dashboard.jsx';
import { FormBuilder } from './components/FormBuilder.jsx';
import { PublicFormPage } from './components/PublicFormPage.jsx';

export { PublicFormPage };

export default function App() {
  const [page, setPage] = useState('landing');
  const [authMode, setAuthMode] = useState('register');
  const [accessToken, setAccessToken] = useState('');
  const [user, setUser] = useState(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const [builderProject, setBuilderProject] = useState(null);

  useEffect(() => {
    let isMounted = true;
    restoreSession()
      .then((session) => {
        if (!isMounted || !session) return;
        setActiveAccessToken(session.token);
        setAccessToken(session.token);
        setUser(session.user);
        setPage('dashboard');
      })
      .catch(() => {
        // Keep visitor on landing page if refresh cookie is absent or expired
      })
      .finally(() => {
        if (isMounted) setIsRestoringSession(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  async function handleLogout() {
    try {
      if (accessToken) await apiRequest('/auth/logout', accessToken, { method: 'POST' });
    } catch {
      // Proceed with local sign-out even if token was already invalidated
    } finally {
      setActiveAccessToken('');
      setAccessToken('');
      setUser(null);
      setAuthMode('login');
      setPage('landing');
    }
  }

  if (isRestoringSession) {
    return (
      <main className="session-restoring" role="status">
        <span className="public-spinner" aria-hidden="true" />
        <span>Loading FormSlug...</span>
      </main>
    );
  }

  if (page === 'builder') {
    return (
      <FormBuilder
        onBack={() => setPage('dashboard')}
        onSaved={() => setPage('dashboard')}
        accessToken={accessToken}
        project={builderProject}
      />
    );
  }

  if (page === 'dashboard') {
    return (
      <Dashboard
        onCreateForm={(project) => {
          setBuilderProject(project || null);
          setPage('builder');
        }}
        onLogout={handleLogout}
        onUserUpdated={setUser}
        accessToken={accessToken}
        user={user}
      />
    );
  }

  if (page === 'auth') {
    return (
      <AuthView
        initialMode={authMode}
        onBackToLanding={() => setPage('landing')}
        onAuthenticated={({ token, user: signedInUser }) => {
          setAccessToken(token);
          setUser(signedInUser);
          setPage('dashboard');
        }}
      />
    );
  }

  return (
    <LandingPage
      onGetStarted={() => {
        setAuthMode('register');
        setPage('auth');
      }}
      onSignIn={() => {
        setAuthMode('login');
        setPage('auth');
      }}
    />
  );
}
