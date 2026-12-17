import { AuthContext } from './context/AuthContext';
import { Navigate, Routes, Route, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { currentUser, sessionKey } from './services/api';
import AuthPage from './pages/AuthPage';
import Account from './pages/Account';

export default function App() {
  const session = useQuery({
    queryKey: sessionKey,
    queryFn: currentUser,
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
  const home = user ? '/account' : '/login';
  return (
    <AuthContext.Provider value={user}>
      <Routes>
        <Route path="/" element={<Navigate to={home} replace />} />
        {['login', 'register'].map((mode) => (
          <Route
            key={mode}
            path={'/' + mode}
            element={
              user ? (
                <Navigate to="/account" replace />
              ) : (
                <AuthPage key={mode} mode={mode} />
              )
            }
          />
        ))}
        <Route
          path="/account"
          element={user ? <Account /> : <Navigate to="/login" replace />}
        />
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
    </AuthContext.Provider>
  );
}
