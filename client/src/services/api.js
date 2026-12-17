import axios from 'axios';
import { QueryClient } from '@tanstack/react-query';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
  timeout: 12000,
});
export const queries = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: 30000 } },
});
export const sessionKey = ['session'];

export function setSession(user) {
  // Ignore a delayed /me response from before sign-in or logout.
  queries.cancelQueries({ queryKey: sessionKey });
  queries.removeQueries({
    predicate: (query) => query.queryKey[0] !== 'session',
  });
  queries.setQueryData(sessionKey, user);
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      !['/auth/login', '/auth/me'].includes(error.config.url)
    )
      setSession(null);
    return Promise.reject(error);
  },
);

export async function currentUser({ signal }) {
  try {
    return (await api.get('/auth/me', { signal })).data.data;
  } catch (error) {
    if (error.response?.status === 401) return null;
    throw error;
  }
}
