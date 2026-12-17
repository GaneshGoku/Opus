// @vitest-environment jsdom
import { it, expect, vi, afterEach } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { api, queries, sessionKey } from './services/api';
import App from './App';

afterEach(() => {
  cleanup();
  queries.clear();
  vi.restoreAllMocks();
});
function open(path) {
  render(
    <QueryClientProvider client={queries}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
function fill(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}
it('redirects guests away from the account page', async () => {
  vi.spyOn(api, 'get').mockRejectedValue({ response: { status: 401 } });
  open('/account');
  expect(await screen.findByText('Welcome back')).toBeTruthy();
});
it('recovers after an unavailable API', async () => {
  vi.spyOn(api, 'get')
    .mockRejectedValueOnce(new Error())
    .mockRejectedValueOnce({ response: { status: 401 } });
  open('/');
  expect(screen.getByRole('status')).toBeTruthy();
  fireEvent.click(await screen.findByText('Try again'));
  expect(await screen.findByText('Welcome back')).toBeTruthy();
});
it('prevents mismatched passwords reaching the server', async () => {
  queries.setQueryData(sessionKey, null);
  const post = vi.spyOn(api, 'post');
  open('/register');
  fill('Full name', 'Test Member');
  fill('Email address', 'test@example.test');
  fill('Password', 'example-password');
  fill('Confirm password', 'something-else');
  fireEvent.click(screen.getByText('Create account'));
  expect(await screen.findByText('Passwords do not match')).toBeTruthy();
  expect(post).not.toHaveBeenCalled();
});
it('opens a member account then clears it on logout', async () => {
  queries.setQueryData(sessionKey, null);
  const user = {
    name: 'Test Member',
    email: 'test@example.test',
    role: 'MEMBER',
  };
  vi.spyOn(api, 'post')
    .mockResolvedValueOnce({ data: { data: user } })
    .mockResolvedValueOnce({});
  open('/login');
  fill('Email address', user.email);
  fill('Password', 'example-password');
  fireEvent.click(screen.getByText('Sign in'));
  expect(await screen.findByText(user.name)).toBeTruthy();
  expect(screen.queryByText('Team members')).toBeNull();
  fireEvent.click(screen.getByText('Sign out'));
  expect(await screen.findByText('Welcome back')).toBeTruthy();
});
