import ArchiveButton from '../components/ArchiveButton';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Layers } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { environments } from '../../../shared/incidents';
import {
  Badge,
  Title,
  Result,
  Field,
  memberOptions,
  Empty,
} from '../components/Common';
import { useResource, useSave, failureMessage } from '../services/operations';
import { useUser } from '../context/AuthContext';

const schema = z.object({
  name: z.string().trim().min(1, 'Enter a service name').max(100),
  description: z.string().trim().max(500),
  environment: z.enum(environments),
  owner: z.string(),
});
function ServiceForm({ item, close }) {
  const edit = !!item._id;
  const people = useResource('/users/assignable');
  const save = useSave(close);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: item.name || '',
      environment: item.environment || 'PRODUCTION',
      description: item.description || '',
      owner: item.owner?._id || '',
    },
  });
  function submit(data) {
    save.mutate({
      url: edit ? '/services/' + item._id : '/services',
      method: edit ? 'patch' : 'post',
      version: item.__v,
      data: { ...data, owner: data.owner || null },
    });
  }
  return (
    <form
      className="box padded editor mb-5"
      onSubmit={form.handleSubmit(submit)}
    >
      <h2>{edit ? 'Edit service' : 'New service'}</h2>
      <Field name="name" title="Service name" form={form} maxLength={100} />
      <Field
        name="description"
        title="Description (optional)"
        multiline
        rows={3}
        maxLength={500}
        form={form}
      />
      <div className="pair">
        <Field
          name="environment"
          title="Environment"
          form={form}
          options={environments}
        />
        <Result query={people}>
          {(rows) => (
            <Field
              name="owner"
              title="Owner"
              form={form}
              options={memberOptions(rows, 'No owner')}
            />
          )}
        </Result>
      </div>
      {save.isError && (
        <p role="alert" className="error">
          {failureMessage(save.error)}
        </p>
      )}
      <div className="actions">
        <button className="btn" type="button" onClick={close}>
          Cancel
        </button>
        <button
          className="btn accent"
          disabled={save.isPending || !people.isSuccess}
        >
          {edit ? 'Save changes' : 'Create service'}
        </button>
      </div>
    </form>
  );
}
export default function Services() {
  const admin = useUser().role === 'ADMIN';
  const services = useResource('/services');
  const [editor, setEditor] = useState(null);
  const archive = useSave();
  return (
    <>
      <Title
        title="Services"
        subtitle="Ownership and incident counts by service."
      >
        {admin && !editor && (
          <button className="btn accent" onClick={() => setEditor({})}>
            <Plus size={18} />
            New service
          </button>
        )}
      </Title>
      {admin && editor && (
        <ServiceForm item={editor} close={() => setEditor(null)} />
      )}
      <Result query={services}>
        {(rows) =>
          rows.length ? (
            <div className="service-grid">
              {rows.map((item) => (
                <article key={item._id} className="box padded service">
                  <div className="row">
                    <Layers size={22} color="#a5b4fc" />
                    <Badge value={item.environment} />
                  </div>
                  <h2>{item.name}</h2>
                  <p>{item.description || 'No description provided.'}</p>
                  <div className="service-counts">
                    <p>Owner · {item.owner?.name || 'Unassigned'}</p>
                    <Link to={'/incidents?service=' + item._id}>
                      {item.incidentCount} total · {item.activeIncidentCount}{' '}
                      active
                    </Link>
                  </div>
                  {admin && !editor && (
                    <div className="inline">
                      <button
                        className="btn"
                        onClick={() => {
                          setEditor(item);
                          window.scrollTo(0, 0);
                        }}
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                      <ArchiveButton
                        kind="service"
                        name={item.name}
                        disabled={archive.isPending}
                        onConfirm={() =>
                          archive.mutate({
                            url: '/services/' + item._id,
                            method: 'delete',
                            version: item.__v,
                          })
                        }
                      />
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            !editor && (
              <Empty title="No services yet">
                <p>
                  {admin
                    ? 'Add a service to start reporting incidents.'
                    : 'An administrator can add the first service.'}
                </p>
              </Empty>
            )
          )
        }
      </Result>
    </>
  );
}
