import { lazy, Suspense } from 'react';
import { AuthContext } from './context/AuthContext';
import { Navigate, Routes, Route, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { currentUser, sessionKey } from './services/api';
const AuthPage = lazy(() => import('./pages/AuthPage'));
import Account from './pages/Account';
import Layout from './components/Layout';
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Services = lazy(() => import('./pages/Services'));
const Team = lazy(() => import('./pages/Team'));
const Incidents = lazy(() => import('./pages/Incidents'));
const IncidentForm = lazy(() => import('./pages/IncidentForm'));
const IncidentDetails = lazy(() => import('./pages/IncidentDetails'));

export default function App() {
  const session = useQuery({
    queryKey: sessionKey,
    queryFn: currentUser,
    // Vite may start accepting requests before MongoDB is ready.
    retry: (attempt, error) => attempt < 3 && error.response?.status >= 500,
    retryDelay: (attempt) => 750 * (attempt + 1),
    refetchInterval: 60000,
  });
  if (session.isPending)
    return (
      <main className="center" role="status">
        Checking your session…
      </main>
    );
  if (session.isError && session.data === undefined)
    return (
      <main className="center">
        <p role="alert">Unable to reach OpsDesk.</p>
        <button className="primary" onClick={() => session.refetch()}>
          Try again
        </button>
      </main>
    );
  const user = session.data;
  const home = user ? '/dashboard' : '/login';
  return (
    <AuthContext.Provider value={user}>
      <Suspense
        fallback={
          <main className="center" role="status">
            Loading workspace…
          </main>
        }
      >
        <Routes>
          <Route path="/" element={<Navigate to={home} replace />} />
          {['login', 'register'].map((mode) => (
            <Route
              key={mode}
              path={'/' + mode}
              element={
                user ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <AuthPage key={mode} mode={mode} />
                )
              }
            />
          ))}
          <Route
            element={
              user ? (
                <Layout key={user.id + user.role} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          >
            <Route path="/account" element={<Account />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/incidents" element={<Incidents />} />
            <Route path="/incidents/new" element={<IncidentForm />} />
            <Route path="/incidents/:id" element={<IncidentDetails />} />
            <Route path="/incidents/:id/edit" element={<IncidentForm />} />
            <Route path="/services" element={<Services />} />
            <Route
              path="/team"
              element={
                user?.role === 'ADMIN' ? (
                  <Team />
                ) : (
                  <Navigate to={home} replace />
                )
              }
            />
          </Route>
          <Route
            path="*"
            element={
              <main className="center">
                <h1>404 · Page not found</h1>
                <Link to={home}>Back to OpsDesk</Link>
              </main>
            }
          />
        </Routes>
      </Suspense>
    </AuthContext.Provider>
  );
}
