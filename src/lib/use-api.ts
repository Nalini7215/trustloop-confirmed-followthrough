import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";

/** Data lives in the browser (mock store) or a remote API, so queries run client-side. */
export function useApi<T>(key: unknown[], fn: () => Promise<T>) {
  return useQuery({ queryKey: key, queryFn: fn, staleTime: 0 });
}

/** Refetch every screen whenever the data layer reports a change. */
export function useApiSync() {
  const qc = useQueryClient();
  useEffect(() => api.onChange(() => void qc.invalidateQueries()), [qc]);
}
