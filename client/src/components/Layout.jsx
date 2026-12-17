import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  Users,
  LogOut,
  Menu,
  X,
  TriangleAlert,
  RefreshCw,
  ChevronRight,
} from 'lucide-react';
import { useMutation, useIsFetching } from '@tanstack/react-query';
import toast, { Toaster } from 'react-hot-toast';
import { api, queries, setSession } from '../services/api';
import { useUser } from '../context/AuthContext';
import Brand from './Brand';
import { Avatar, label } from './Common';

const links = [
  ['Dashboard', LayoutDashboard],
  ['Incidents', TriangleAlert],
  ['Services', Layers],
  ['Team', Users],
];
export default function Layout() {
  const { pathname } = useLocation();
  const user = useUser();
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const fetching = useIsFetching({ queryKey: ['operations'] });
  const logout = useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSuccess: () => setSession(null),
    onError: () => toast.error('Sign out failed. Please try again.'),
  });
  useEffect(() => {
    setOpen(false);
    document.documentElement.scrollTop = 0;
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia('(min-width: 1081px)');
    function closeOnDesktop(event) {
      if (event.matches) setOpen(false);
    }
    desktop.addEventListener('change', closeOnDesktop);
    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('keydown', escape);
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, [open]);
  return (
    <div className="desk">
      <Toaster
        toastOptions={{ style: { background: '#202b42', color: '#fff' } }}
      />
      {open && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={'rail ' + (open ? 'expanded' : '')} id="navigation">
        <div className="row">
          <Brand />
          <button
            className="mobile"
            onClick={() => setOpen(false)}
            aria-label="Dismiss navigation"
          >
            <X />
          </button>
        </div>
        <div className="rail-title">Workspace</div>
        <nav>
          {links
            .filter(([name]) => name !== 'Team' || user.role === 'ADMIN')
            .map(([name, Icon]) => (
              <NavLink
                key={name}
                onClick={() => setOpen(false)}
                to={'/' + name.toLowerCase()}
              >
                <Icon size={19} />
                {name}
              </NavLink>
            ))}
        </nav>
        <button
          className="signout"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          <LogOut size={18} />
          Sign out
        </button>
      </aside>
      <div className="workspace" inert={open}>
        <header className="bar row">
          <div className="inline">
            <button
              ref={toggle}
              className="mobile"
              aria-label="Open navigation"
              aria-expanded={open}
              aria-controls="navigation"
              onClick={() => setOpen(true)}
            >
              <Menu size={22} />
            </button>
            <span className="crumb">
              Workspace <ChevronRight size={14} />
            </span>
            <strong className="capitalize">{pathname.split('/')[1]}</strong>
          </div>
          <div className="inline">
            <button
              className="refresh"
              title="Refresh data"
              aria-label="Refresh data"
              disabled={!!fetching}
              onClick={() =>
                queries.invalidateQueries({ queryKey: ['operations'] })
              }
            >
              <RefreshCw size={17} className={fetching ? 'animate-spin' : ''} />
            </button>
            <Link
              className="inline identity"
              to="/account"
              aria-label="Your account"
            >
              <Avatar name={user.name} />
              <div>
                <strong>{user.name}</strong>
                <p>{label(user.role)}</p>
              </div>
            </Link>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
