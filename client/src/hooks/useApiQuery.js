import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api.js';

export function useApiQuery(key, url, options = {}) {
  return useQuery({
    queryKey: Array.isArray(key) ? key : [key],
    queryFn: async () => {
      const { data } = await api.get(url);
      return data;
    },
    ...options
  });
}

export function useApiMutation(urlOrFn, method, options = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const url = typeof urlOrFn === 'function' ? urlOrFn(data) : urlOrFn;
      const res = await api({ method, url, data });
      return res.data;
    },
    ...options
  });
}
