import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  UserRound,
} from 'lucide-react';
import { api, setSession } from '../services/api';
import Brand, { Signal } from '../components/Brand';

const login = z.object({
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email('Enter a valid email address')),
  password: z
    .string()
    .min(10, 'Use at least 10 characters')
    .refine(
      (s) => new TextEncoder().encode(s).length <= 72,
      'Password exceeds 72 bytes',
    ),
});
const registration = login
  .extend({
    name: z.string().trim().min(2, 'Enter your full name').max(80),
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  });

function Field({ label, icon: Icon, field, error, type = 'text', ...props }) {
  const [shown, setShown] = useState(false);
  const id = field.name;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input">
        <Icon size={18} aria-hidden="true" />
        <input
          {...field}
          {...props}
          type={shown ? 'text' : type}
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? id + '-error' : undefined}
        />
        {type === 'password' && (
          <button
            type="button"
            onClick={() => setShown(!shown)}
            aria-label={(shown ? 'Hide ' : 'Show ') + label.toLowerCase()}
          >
            {shown ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && (
        <p className="error" role="alert" id={id + '-error'}>
          {error.message}
        </p>
      )}
    </div>
  );
}

function failure(error) {
  switch (error.response?.status) {
    case 401:
      return 'Incorrect email or password.';
    case 409:
      return 'This email is already registered. Sign in instead.';
    case 429:
      return 'Too many attempts. Try again in 15 minutes.';
    case 400:
      return 'Check your details and try again.';
    default:
      return 'Unable to complete your request. Please try again.';
  }
}

export default function AuthPage({ mode }) {
  const signup = mode === 'register';
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signup ? registration : login) });
  const mutation = useMutation({
    mutationFn: async ({ name, email, password }) =>
      (await api.post('/auth/' + mode, { name, email, password })).data.data,
    onSuccess: setSession,
  });
  return (
    <main className="auth">
      <aside className="intro">
        <Brand />
        <div className="story">
          <p className="eyebrow">Incident management</p>
          <h2>
            Detect. Track.
            <br />
            <span>Resolve.</span>
          </h2>
          <p>
            One place for your team to report incidents, coordinate ownership
            and track recovery.
          </p>
        </div>
        <Signal />
      </aside>
      <section className="panel">
        <div className="form-wrap">
          <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
          <p>
            {signup
              ? 'Join your team on OpsDesk.'
              : 'Sign in to your OpsDesk workspace.'}
          </p>
          <form
            noValidate
            onSubmit={handleSubmit((data) => mutation.mutate(data))}
          >
            {signup && (
              <Field
                field={register('name')}
                icon={UserRound}
                label="Full name"
                autoComplete="name"
                placeholder="Your full name"
                error={errors.name}
              />
            )}
            <Field
              field={register('email')}
              icon={Mail}
              label="Email address"
              autoComplete="email"
              placeholder="you@company.com"
              type="email"
              error={errors.email}
            />
            <Field
              field={register('password')}
              icon={LockKeyhole}
              label="Password"
              autoComplete={signup ? 'new-password' : 'current-password'}
              placeholder={
                signup ? 'At least 10 characters' : 'Enter your password'
              }
              type="password"
              error={errors.password}
            />
            {signup && (
              <Field
                field={register('confirm')}
                icon={LockKeyhole}
                label="Confirm password"
                autoComplete="new-password"
                placeholder="Repeat your password"
                type="password"
                error={errors.confirm}
              />
            )}
            {mutation.isError && (
              <p role="alert" className="error">
                {failure(mutation.error)}
              </p>
            )}
            <button className="primary" disabled={mutation.isPending}>
              {mutation.isPending
                ? 'Please wait…'
                : signup
                  ? 'Create account'
                  : 'Sign in'}
              <ArrowRight size={18} />
            </button>
          </form>
          <p className="switch">
            {signup ? 'Already have an account?' : 'New to OpsDesk?'}{' '}
            <Link to={signup ? '/login' : '/register'}>
              {signup ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
