// @vitest-environment jsdom
import { it, expect, vi, afterEach } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import {
  api,
  queries,
  sessionKey,
  setSession,
  currentUser,
} from './services/api';
import App from './App';
vi.stubGlobal('matchMedia', () => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
}));
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    disconnect() {}
    unobserve() {}
  },
);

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
  await screen.findByLabelText('Full name');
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
  vi.spyOn(api, 'get').mockImplementation(async (path) => ({
    data: {
      data:
        path === '/dashboard/summary'
          ? {
              status: {},
              priority: {},
              total: 0,
              resolved: 0,
              critical: 0,
              active: 0,
              meanResolutionMs: null,
              trend: [],
            }
          : [],
    },
  }));
  open('/login');
  await screen.findByLabelText('Email address');
  fill('Email address', user.email);
  fill('Password', 'example-password');
  fireEvent.click(screen.getByText('Sign in'));
  expect(
    await screen.findByText(user.name, {}, { timeout: 5000 }),
  ).toBeTruthy();
  expect(screen.queryByText('Team')).toBeNull();
  fireEvent.click(screen.getByText('Sign out'));
  expect(await screen.findByText('Welcome back')).toBeTruthy();
});

const reporter = { id: 'reporter', name: 'Test Member', role: 'MEMBER' };
const service = { _id: 'svc', name: 'Example API', environment: 'STAGING' };
const incident = {
  _id: 'report',
  incidentId: 'INC-EXAMPLE',
  service,
  reportedBy: { ...reporter, _id: reporter.id },
  title: 'Slow responses',
  description: 'Example API requests are slow.',
  priority: 'HIGH',
  status: 'OPEN',
  category: 'APPLICATION',
  environment: 'STAGING',
  createdAt: '2026-12-15T12:00:00Z',
  updatedAt: '2026-12-15T12:00:00Z',
};
function asMember(record = incident) {
  queries.setQueryData(sessionKey, reporter);
  const responses = {
    '/services': [service],
    '/incidents/report': record,
    '/incidents/report/activities': [],
  };
  vi.spyOn(api, 'get').mockImplementation(async (path) => ({
    data: { data: responses[path] },
  }));
}
it('validates and submits a member report without admin fields and shows its details', async () => {
  asMember();
  const save = vi.spyOn(api, 'request').mockResolvedValue({
    data: { data: incident, message: 'Incident created' },
  });
  open('/incidents/new');
  const button = await screen.findByText('Create incident');
  expect(screen.queryByLabelText('Assign to')).toBeNull();
  fireEvent.click(button);
  expect(await screen.findByText('Choose a service')).toBeTruthy();
  expect(save).not.toHaveBeenCalled();
  fill('Incident title', incident.title);
  fill('Description', incident.description);
  fill('Service', service._id);
  fill('Priority', 'HIGH');
  fireEvent.click(button);
  expect(await screen.findByText('Activity history')).toBeTruthy();
  expect(save).toHaveBeenCalledWith({
    url: '/incidents',
    method: 'post',
    data: {
      title: incident.title,
      description: incident.description,
      service: 'svc',
      category: 'APPLICATION',
      environment: 'STAGING',
      priority: 'HIGH',
    },
  });
  expect(screen.getByText('Open')).toBeTruthy();
  expect(screen.getByText('High')).toBeTruthy();
  expect(screen.queryByText('Manage incident')).toBeNull();
  expect(screen.queryByText('Update status')).toBeNull();
  expect(screen.getByText('Edit incident')).toBeTruthy();
});
it('only shows assigned member actions during investigation and requires a summary', async () => {
  asMember({
    ...incident,
    status: 'INVESTIGATING',
    assignedTo: { _id: reporter.id, name: reporter.name },
  });
  open('/incidents/report');
  await screen.findByLabelText('Next status');
  expect(screen.queryByText('Edit incident')).toBeNull();
  fill('Next status', 'RESOLVED');
  fireEvent.click(screen.getByText('Resolve incident'));
  expect(await screen.findByText('Enter a resolution summary')).toBeTruthy();
});
it('keeps service management controls out of the member view', async () => {
  asMember();
  open('/services');
  expect(await screen.findByText(service.name)).toBeTruthy();
  expect(screen.queryByText('New service')).toBeNull();
  expect(screen.queryByText('Archive')).toBeNull();
});

it('cancels a session lookup on logout so a late response cannot restore the old user', async () => {
  const response = Promise.withResolvers();
  const lookup = vi.spyOn(api, 'get').mockReturnValueOnce(response.promise);
  const checking = queries.fetchQuery({
    queryKey: sessionKey,
    queryFn: currentUser,
  });
  const signal = lookup.mock.calls[0][1].signal;
  setSession(null);
  response.resolve({ data: { data: reporter } });
  await Promise.allSettled([checking]);
  expect(signal.aborted).toBe(true);
  expect(queries.getQueryData(sessionKey)).toBeNull();
});
it('sends the original revision and keeps unsaved changes when a conflict refreshes the report', async () => {
  asMember({ ...incident, __v: 0 });
  open('/incidents/report/edit');
  await screen.findByLabelText('Incident title');
  fill('Incident title', 'My unsaved edit');
  const save = vi.spyOn(api, 'request').mockRejectedValueOnce({
    response: { status: 409, data: { message: 'Conflicting edit' } },
  });
  api.get.mockImplementation(async (path) => ({
    data: {
      data:
        path === '/services'
          ? [service]
          : { ...incident, title: 'Someone else edited', __v: 1 },
    },
  }));
  fireEvent.click(screen.getByText('Save changes'));
  expect(await screen.findByText('review the latest report')).toBeTruthy();
  expect(save).toHaveBeenCalledWith({
    method: 'patch',
    url: '/incidents/report',
    data: { title: 'My unsaved edit' },
    headers: { 'X-Record-Version': '0' },
  });
  expect(screen.getByLabelText('Incident title').value).toBe('My unsaved edit');
  expect(screen.getByText('Save changes').disabled).toBe(true);
});

function openQueue(path = '/incidents') {
  queries.setQueryData(sessionKey, reporter);
  const requests = [];
  vi.spyOn(api, 'get').mockImplementation(async (url, { params }) => {
    if (url !== '/incidents') return { data: { data: [] } };
    requests.push(params);
    const page = Number(params.page || 1);
    const matches = params.priority === 'HIGH' || params.search === 'latency';
    return {
      data: {
        data: matches && page === 1 ? [incident] : [],
        pagination: {
          page,
          total: matches ? 1 : 0,
          totalPages: matches ? 1 : 0,
        },
      },
    };
  });
  open(path);
  return requests;
}
it('filters by Unassigned and resets the queue and URL parameters', async () => {
  const requests = openQueue();
  await screen.findByText('No incidents yet');
  expect(screen.getByRole('option', { name: 'Unassigned' }).value).toBe(
    'unassigned',
  );
  fill('All assignees', 'unassigned');
  await screen.findByText('No matching incidents');
  expect(requests.at(-1)).toEqual({ assignedTo: 'unassigned' });
  fireEvent.click(screen.getByText('Reset'));
  await screen.findByText('No incidents yet');
  expect(screen.getByLabelText('All assignees').value).toBe('');
  fill('All priorities', 'HIGH');
  await screen.findByText(incident.title);
  expect(requests.at(-1)).toEqual({ priority: 'HIGH' });
});
it('requests only the completed search after rapid typing', async () => {
  const requests = openQueue();
  await screen.findByText('No incidents yet');
  for (const term of ['lat', 'late', 'latency']) fill('Search incidents', term);
  await screen.findByText(incident.title);
  expect(requests).toEqual([{}, { search: 'latency' }]);
});
it('recovers a stale queue page while retaining filters', async () => {
  const requests = openQueue(
    '/incidents?priority=HIGH&assignedTo=unassigned&page=2',
  );
  await screen.findByText(incident.title);
  expect(requests.at(-1)).toEqual({
    priority: 'HIGH',
    assignedTo: 'unassigned',
  });
  expect(screen.queryByText('No matching incidents')).toBeNull();
});
