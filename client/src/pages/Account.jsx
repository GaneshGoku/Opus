import { useMutation, useQuery } from '@tanstack/react-query';
import { LogOut, ShieldCheck } from 'lucide-react';
import Brand from '../components/Brand';
import { useUser } from '../context/AuthContext';
import { api, setSession } from '../services/api';

function Team() {
  const team = useQuery({
    queryKey: ['team'],
    queryFn: async () => (await api.get('/users')).data.data,
  });
  if (team.isPending) return <p>Loading team…</p>;
  if (team.isError)
    return (
      <p role="alert">
        Could not load team.{' '}
        <button onClick={() => team.refetch()}>Try again</button>
      </p>
    );
  return (
    <section className="card">
      <h2>Team members</h2>
      {team.data.map((person) => (
        <article key={person._id} className="team-row">
          <div>
            <strong>{person.name}</strong>
            <p>{person.email}</p>
          </div>
          <small>{person.isActive ? person.role : 'INACTIVE'}</small>
        </article>
      ))}
    </section>
  );
}
export default function Account() {
  const user = useUser();
  const logout = useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSuccess: () => setSession(null),
  });
  return (
    <main className="account">
      <header>
        <Brand />
        <button disabled={logout.isPending} onClick={() => logout.mutate()}>
          <LogOut size={17} /> Sign out
        </button>
      </header>
      {logout.isError && (
        <p role="alert" className="error">
          Sign out failed. Try again.
        </p>
      )}
      <section className="card">
        <p className="eyebrow">Your account</p>
        <h1>{user.name}</h1>
        <p>{user.email}</p>
        <small>
          <ShieldCheck size={16} />
          {user.role}
        </small>
      </section>
      {user.role === 'ADMIN' && <Team />}
    </main>
  );
}
