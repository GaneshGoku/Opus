import { useQuery, useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api, queries } from './api';
import { useUser } from '../context/AuthContext';

export function useResource(path, params = {}, enabled = true) {
  const user = useUser();
  return useQuery({
    queryKey: ['operations', user.id, user.role, path, params],
    queryFn: async ({ signal }) =>
      (await api.get(path, { params, signal })).data,
    enabled,
  });
}

export function failureMessage(error) {
  const response = error.response?.data;
  return (
    response?.errors?.[0]?.message ||
    response?.message ||
    'Could not reach OpsDesk. Try again.'
  );
}
export function useSave(afterSave) {
  return useMutation({
    mutationFn: async ({ url, method = 'patch', data, version }) => {
      const request = { url, method, data };
      if (version !== undefined)
        request.headers = { 'X-Record-Version': String(version) };
      return (await api.request(request)).data;
    },
    onSuccess: async (result) => {
      toast.success(result.message);
      afterSave?.(result.data);
      await queries.invalidateQueries({ queryKey: ['operations'] });
    },
    onError: (error) => {
      toast.error(failureMessage(error));
      if ([409, 500].includes(error.response?.status))
        queries.invalidateQueries({ queryKey: ['operations'] });
    },
  });
}
