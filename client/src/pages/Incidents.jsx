import { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { Search, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  priorities,
  statuses,
  categories,
  environments,
} from '../../../shared/incidents';
import { useResource } from '../services/operations';
import { useUser } from '../context/AuthContext';
import { Title, Result, NewIncident, label } from '../components/Common';
import IncidentTable from '../components/IncidentTable';

export default function Incidents() {
  const [params, setParams] = useSearchParams();
  const query = Object.fromEntries(params);
  const [draft, setDraft] = useState(null);
  const search = draft ?? query.search ?? '';
  useEffect(() => {
    if (draft === null) return;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(params);
      next.delete('page');
      if (draft) next.set('search', draft);
      else next.delete('search');
      setParams(next, { replace: true });
      setDraft(null);
    }, 300);
    return () => clearTimeout(timer);
  }, [draft, params, setParams]);
  const user = useUser();
  const admin = user.role === 'ADMIN';
  const services = useResource('/services');
  const people = useResource('/users/assignable', {}, admin);
  const incidents = useResource('/incidents', query);
  const pagination = incidents.data?.pagination;
  if (
    incidents.isSuccess &&
    pagination &&
    pagination.page > Math.max(1, pagination.totalPages)
  ) {
    const next = new URLSearchParams(params);
    if (pagination.totalPages > 1) next.set('page', pagination.totalPages);
    else next.delete('page');
    return <Navigate replace to={{ search: next.toString() }} />;
  }
  function change(key, value) {
    const next = new URLSearchParams(params);
    if (key !== 'page') next.delete('page');
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  const options = (items = []) =>
    items.map((item) =>
      typeof item === 'string' ? (
        <option key={item} value={item}>
          {label(item)}
        </option>
      ) : (
        <option key={item._id} value={item._id}>
          {item.name}
        </option>
      ),
    );
  const filters = [
    ['status', 'All statuses', statuses],
    ['priority', 'All priorities', priorities],
    ['service', 'All services', services.data?.data],
    [
      'assignedTo',
      'All assignees',
      [
        { _id: 'unassigned', name: 'Unassigned' },
        ...(admin
          ? people.data?.data || []
          : [{ _id: user.id, name: 'Assigned to me' }]),
      ],
    ],
    ['category', 'All categories', categories],
    ['environment', 'All environments', environments],
  ];
  return (
    <>
      <Title
        title="Incidents"
        subtitle="Search reports and track their progress."
      >
        <NewIncident />
      </Title>
      <section className="box">
        <div className="filters padded">
          <div className="search">
            <Search size={17} />
            <input
              type="search"
              maxLength={120}
              aria-label="Search incidents"
              placeholder="Search title or incident ID"
              value={search}
              onChange={(e) => setDraft(e.target.value)}
            />
          </div>
          {filters.map(([key, name, items]) => (
            <select
              aria-label={name}
              key={key}
              value={query[key] || ''}
              onChange={(e) => change(key, e.target.value)}
            >
              <option value="">{name}</option>
              {options(items)}
            </select>
          ))}
          <select
            aria-label="Sort by"
            value={query.sortBy || 'createdAt'}
            onChange={(e) => change('sortBy', e.target.value)}
          >
            {[
              'createdAt',
              'updatedAt',
              'priority',
              'status',
              'title',
              'incidentId',
            ].map((key) => (
              <option key={key} value={key}>
                Sort · {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
              </option>
            ))}
          </select>
          <select
            aria-label="Order"
            value={query.sortOrder || 'desc'}
            onChange={(e) => change('sortOrder', e.target.value)}
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
          <button
            className="btn"
            onClick={() => {
              setDraft(null);
              setParams({}, { replace: true });
            }}
          >
            <RotateCcw size={15} />
            Reset
          </button>
        </div>
        {services.isError && <Result query={services} />}
        {people.isError && <Result query={people} />}
        <Result query={incidents}>
          {(rows, { page, totalPages, total }) => (
            <>
              <IncidentTable rows={rows} filtered={params.size > 0} />
              <footer className="row padded">
                <p>
                  {total} {total === 1 ? 'incident' : 'incidents'}
                </p>
                <div className="inline">
                  <button
                    className="btn"
                    disabled={page <= 1}
                    onClick={() => change('page', page - 1)}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {page} / {totalPages || 1}
                  <button
                    className="btn"
                    disabled={page >= totalPages}
                    onClick={() => change('page', page + 1)}
                    aria-label="Next page"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </footer>
            </>
          )}
        </Result>
      </section>
    </>
  );
}
