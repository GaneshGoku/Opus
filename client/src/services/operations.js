import { useQuery, useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api, queries } from './api';

export function useResource(path, params = {}, enabled = true) {
  return useQuery({
    queryKey: ['operations', path, params],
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
    mutationFn: async ({ url, method = 'patch', data }) =>
      (await api.request({ url, method, data })).data,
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
