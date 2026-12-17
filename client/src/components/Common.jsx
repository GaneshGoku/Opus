import { Link } from 'react-router-dom';
import { Plus, Inbox, RefreshCw } from 'lucide-react';
import { failureMessage } from '../services/operations';

export function label(value) {
  return value.charAt(0) + value.slice(1).toLowerCase();
}
export const dateTime = (value) =>
  new Date(value).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
export function Badge({ value }) {
  return <span className={'badge ' + value}>{label(value)}</span>;
}
export function Avatar({ name }) {
  return (
    <span aria-hidden="true" className="avatar">
      {name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0])
        .join('')
        .toUpperCase()}
    </span>
  );
}
export function Title({ title, subtitle, children }) {
  return (
    <div className="row page-title">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
export function NewIncident() {
  return (
    <Link className="btn accent" to="/incidents/new">
      <Plus size={18} />
      New incident
    </Link>
  );
}
export function Empty({ title, children }) {
  return (
    <div className="empty">
      <Inbox size={30} />
      <strong>{title}</strong>
      {children}
    </div>
  );
}
export function Result({ query, children }) {
  if (query.isError)
    return (
      <div role="alert" className="empty">
        <p>{failureMessage(query.error)}</p>
        <button className="btn" onClick={() => query.refetch()}>
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  if (query.isPending)
    return (
      <div className="empty" role="status">
        Loading…
      </div>
    );
  return children(query.data.data, query.data.pagination);
}
export function Field({
  name,
  title,
  form,
  options,
  hint,
  multiline = false,
  ...props
}) {
  const Control = options ? 'select' : multiline ? 'textarea' : 'input';
  const error = form.formState.errors[name];
  return (
    <div className="control">
      <label htmlFor={name}>{title}</label>
      <Control
        id={name}
        aria-invalid={!!error}
        aria-describedby={error ? name + '-error' : undefined}
        {...form.register(name)}
        {...props}
      >
        {options?.map((item) =>
          typeof item === 'string' ? (
            <option key={item} value={item}>
              {label(item)}
            </option>
          ) : (
            <option
              key={item.value}
              value={item.value}
              disabled={item.disabled}
            >
              {item.text}
            </option>
          ),
        )}
      </Control>
      {error ? (
        <p role="alert" id={name + '-error'} className="error">
          {error.message}
        </p>
      ) : (
        hint && <p>{hint}</p>
      )}
    </div>
  );
}
export function memberOptions(people, empty = 'Unassigned') {
  return [
    { value: '', text: empty },
    ...people.map((person) => ({ value: person._id, text: person.name })),
  ];
}
