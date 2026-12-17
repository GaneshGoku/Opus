import { Link, useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  categories,
  environments,
  priorities,
} from '../../../shared/incidents';
import { useUser } from '../context/AuthContext';
import { useResource, useSave } from '../services/operations';
import {
  Title,
  Result,
  Field,
  memberOptions,
  Empty,
} from '../components/Common';

const fields = z.object({
  title: z.string().trim().min(5, 'Enter at least 5 characters').max(120),
  description: z
    .string()
    .trim()
    .min(10, 'Describe the issue in at least 10 characters')
    .max(5000),
  service: z.string().min(1, 'Choose a service'),
  category: z.enum(categories),
  environment: z.enum(environments),
});
const create = fields.extend({
  priority: z.enum(priorities),
  assignedTo: z.string().optional(),
});

export function canEdit(record, user) {
  return (
    !record.isArchived &&
    (user.role === 'ADMIN' ||
      (record.reportedBy?._id === user.id && record.status === 'OPEN'))
  );
}

function Editor({ record: latest, services }) {
  // Keep the submitted revision paired with the form's original field values.
  const [record] = useState(latest);
  const stale = record?.__v !== latest?.__v;
  const user = useUser();
  const navigate = useNavigate();
  const edit = !!record;
  const assign = !edit && user.role === 'ADMIN';
  const people = useResource('/users/assignable', {}, assign);
  const url = edit ? '/incidents/' + record._id : '/incidents';
  const save = useSave((item) =>
    navigate('/incidents/' + item._id, { replace: true }),
  );
  const form = useForm({
    resolver: zodResolver(edit ? fields : create),
    defaultValues: {
      title: record?.title || '',
      description: record?.description || '',
      service: record?.service?._id || '',
      category: record?.category || 'APPLICATION',
      environment: record?.environment || 'PRODUCTION',
      priority: 'MEDIUM',
    },
  });
  if (edit && !canEdit(record, user))
    return (
      <Empty title="Editing is unavailable">
        <Link to={url}>Back to incident</Link>
      </Empty>
    );
  if (!edit && !services.length)
    return (
      <Empty title="No services available">
        <p>
          {user.role === 'ADMIN'
            ? 'Create a service before reporting an incident.'
            : 'Ask your administrator to add a service before reporting an incident.'}
        </p>
        <Link to="/services">View services</Link>
      </Empty>
    );
  const choices = services.map((service) => ({
    value: service._id,
    text: service.name,
  }));
  if (record?.service?.isArchived)
    choices.push({
      value: record.service._id,
      text: record.service.name + ' (archived)',
      disabled: true,
    });
  function submit(data) {
    if (!data.assignedTo) delete data.assignedTo;
    if (edit) {
      for (const key of Object.keys(data))
        if (
          data[key] === (key === 'service' ? record.service._id : record[key])
        )
          delete data[key];
      if (!Object.keys(data).length) {
        navigate(url);
        return;
      }
    }
    save.mutate({
      url,
      data,
      version: record?.__v,
      method: edit ? 'patch' : 'post',
    });
  }
  return (
    <form
      noValidate
      className="box padded editor"
      onSubmit={form.handleSubmit(submit)}
    >
      <Field
        name="title"
        title="Incident title"
        form={form}
        maxLength={120}
        placeholder="Briefly describe the issue"
      />
      <Field
        name="description"
        title="Description"
        form={form}
        multiline
        rows={5}
        maxLength={5000}
        placeholder="What happened, who is affected and what have you tried?"
      />
      <div className="pair">
        <Field
          name="service"
          title="Service"
          form={form}
          options={[{ value: '', text: 'Select service' }, ...choices]}
          onChange={(event) => {
            form.setValue('service', event.target.value, {
              shouldValidate: true,
            });
            const selected = services.find(
              (item) => item._id === event.target.value,
            );
            if (selected) form.setValue('environment', selected.environment);
          }}
        />
        <Field
          name="environment"
          title="Environment"
          form={form}
          options={environments}
        />
        <Field
          name="category"
          title="Category"
          form={form}
          options={categories}
        />
        {!edit && (
          <Field
            name="priority"
            title="Priority"
            form={form}
            options={priorities}
          />
        )}
        {assign && (
          <Result query={people}>
            {(rows) => (
              <Field
                name="assignedTo"
                title="Assign to"
                form={form}
                options={memberOptions(rows)}
              />
            )}
          </Result>
        )}
      </div>
      {stale && (
        <p role="alert">
          This incident changed. Copy any unsaved work, then{' '}
          <Link to={url}>review the latest report</Link> before editing again.
        </p>
      )}
      <div className="actions">
        <Link className="btn" to={url}>
          Cancel
        </Link>
        <button className="btn accent" disabled={save.isPending || stale}>
          {save.isPending
            ? 'Saving…'
            : edit
              ? 'Save changes'
              : 'Create incident'}
        </button>
      </div>
    </form>
  );
}

export default function IncidentForm() {
  const { id } = useParams();
  const record = useResource('/incidents/' + id, {}, !!id);
  const services = useResource('/services');
  return (
    <>
      <Title
        title={id ? 'Edit incident' : 'New incident'}
        subtitle={
          id
            ? 'Update the details of this report.'
            : 'All new reports start with Open status.'
        }
      />
      <Result query={services}>
        {(rows) =>
          id ? (
            <Result query={record}>
              {(item) => <Editor key={id} record={item} services={rows} />}
            </Result>
          ) : (
            <Editor services={rows} />
          )
        }
      </Result>
    </>
  );
}
