import ArchiveButton from '../components/ArchiveButton';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { priorities, transitions } from '../../../shared/incidents';
import {
  Badge,
  Title,
  Result,
  Field,
  memberOptions,
  dateTime,
  label,
} from '../components/Common';
import { useResource, useSave } from '../services/operations';
import { useUser } from '../context/AuthContext';
import { canEdit } from './IncidentForm';

function History({ url }) {
  const history = useResource(url + '/activities');
  return (
    <section className="box padded">
      <h2>Activity history</h2>
      <Result query={history}>
        {(rows) => (
          <ol className="history">
            {rows.map((event) => (
              <li key={event._id}>
                <p>
                  {event.performedBy?.name} · {dateTime(event.createdAt)}
                </p>
                <strong>{event.message}</strong>
                {event.resolutionSummary && (
                  <p className="whitespace-pre-wrap">
                    {event.resolutionSummary}
                  </p>
                )}
                {event.action === 'INCIDENT_UPDATED' && (
                  <details>
                    <summary>View changes</summary>
                    <p>Before · {event.previousValue}</p>
                    <p>After · {event.newValue}</p>
                  </details>
                )}
              </li>
            ))}
          </ol>
        )}
      </Result>
    </section>
  );
}

const transitionSchema = z
  .object({
    status: z.string(),
    resolutionSummary: z.string().trim().max(5000).optional(),
  })
  .refine((data) => data.status !== 'RESOLVED' || data.resolutionSummary, {
    path: ['resolutionSummary'],
    message: 'Enter a resolution summary',
  });
function StatusForm({ url, options, status, version }) {
  const save = useSave();
  const form = useForm({
    resolver: zodResolver(transitionSchema),
    defaultValues: { status: options[0] },
    shouldUnregister: true,
  });
  const resolve = form.watch('status') === 'RESOLVED';
  const reopen =
    status === 'CLOSED' ||
    (status === 'RESOLVED' && form.watch('status') === 'INVESTIGATING');
  return (
    <form
      className="box padded"
      onSubmit={form.handleSubmit((data) =>
        save.mutate({ url: url + '/status', data, version }),
      )}
    >
      <Field name="status" title="Next status" form={form} options={options} />
      {resolve && (
        <Field
          form={form}
          name="resolutionSummary"
          title="Resolution summary"
          multiline
          rows={4}
          maxLength={5000}
        />
      )}
      {reopen && <p>Reopening keeps the previous resolution in history.</p>}
      <button className="btn accent" disabled={save.isPending}>
        {resolve
          ? 'Resolve incident'
          : reopen
            ? 'Reopen incident'
            : 'Update status'}
      </button>
    </form>
  );
}

function AdminActions({ record, url }) {
  const people = useResource('/users/assignable');
  const navigate = useNavigate();
  const save = useSave();
  const archive = useSave(() => navigate('/incidents', { replace: true }));
  const [priority, setPriority] = useState(record.priority);
  const assigned = record.assignedTo?._id || '';
  const [owner, setOwner] = useState(assigned);
  return (
    <section className="box padded management">
      <h2>Manage incident</h2>
      <label>
        Priority
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          {priorities.map((p) => (
            <option key={p} value={p}>
              {label(p)}
            </option>
          ))}
        </select>
      </label>
      <button
        className="btn"
        disabled={save.isPending || priority === record.priority}
        onClick={() =>
          save.mutate({
            url: url + '/priority',
            data: { priority },
            version: record.__v,
          })
        }
      >
        Update priority
      </button>
      <Result query={people}>
        {(rows) => (
          <>
            <label>
              Assignee
              <select value={owner} onChange={(e) => setOwner(e.target.value)}>
                {memberOptions(rows).map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.text}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="btn"
              disabled={save.isPending || owner === assigned}
              onClick={() =>
                save.mutate({
                  url: url + '/assign',
                  version: record.__v,
                  data: { assignedTo: owner || null },
                })
              }
            >
              Save assignment
            </button>
          </>
        )}
      </Result>
      <ArchiveButton
        kind="incident"
        name={record.title}
        disabled={archive.isPending || save.isPending}
        onConfirm={() =>
          archive.mutate({ url, method: 'delete', version: record.__v })
        }
      />
    </section>
  );
}

export default function IncidentDetails() {
  const { id } = useParams();
  const url = '/incidents/' + id;
  const record = useResource(url);
  const user = useUser();
  const admin = user.role === 'ADMIN';
  return (
    <>
      <Link className="inline mb-5" to="/incidents">
        <ArrowLeft size={16} />
        All incidents
      </Link>
      <Result query={record}>
        {(item) => {
          const statusAllowed =
            admin ||
            (item.status !== 'CLOSED' && item.assignedTo?._id === user.id);
          return (
            <>
              <Title title={item.title} subtitle={item.incidentId}>
                {canEdit(item, user) && (
                  <Link className="btn" to={url + '/edit'}>
                    <Pencil size={15} />
                    Edit incident
                  </Link>
                )}
              </Title>
              <div className="details-grid">
                <div className="stack">
                  <section className="box padded">
                    <div className="inline">
                      <Badge value={item.status} />
                      <Badge value={item.priority} />
                      {item.isArchived && <Badge value="ARCHIVED" />}
                    </div>
                    <p className="my-5 whitespace-pre-wrap">
                      {item.description}
                    </p>
                    <dl className="pair">
                      {Object.entries({
                        Service:
                          item.service?.name +
                          (item.service?.isArchived ? ' (archived)' : ''),
                        Category: label(item.category),
                        Environment: label(item.environment),
                        'Reported by': item.reportedBy?.name,
                        Assignee: item.assignedTo?.name || 'Unassigned',
                        Created: dateTime(item.createdAt),
                        Updated: dateTime(item.updatedAt),
                      }).map(([key, value]) => (
                        <div key={key}>
                          <dt>{key}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                    {item.resolutionSummary && (
                      <div className="resolution">
                        <strong>Resolved · {dateTime(item.resolvedAt)}</strong>
                        <p className="whitespace-pre-wrap">
                          {item.resolutionSummary}
                        </p>
                      </div>
                    )}
                  </section>
                  <History url={url} />
                </div>
                {!item.isArchived && (
                  <div className="stack">
                    {statusAllowed && (
                      <StatusForm
                        key={item.status}
                        url={url}
                        status={item.status}
                        version={item.__v}
                        options={transitions[item.status]}
                      />
                    )}
                    {admin && (
                      <AdminActions
                        key={item.updatedAt}
                        record={item}
                        url={url}
                      />
                    )}
                  </div>
                )}
              </div>
            </>
          );
        }}
      </Result>
    </>
  );
}
