"use client";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/app/admin/_lib/apiClient";

export type ListFilters = Record<string, string | number | boolean | undefined | null>;

/** `?a=1&b=x` from the filters that have a value (empty, undefined and null are left out). */
export function listParams(filters: ListFilters): URLSearchParams {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) if (v !== undefined && v !== null && v !== "" && v !== false) p.set(k, String(v));
  return p;
}

/**
 * A server-paged admin list as a TanStack Query. The cache key is `["admin", resource, filters]`, so changing a filter
 * or page fetches that page (the previous rows stay on screen meanwhile) and `invalidateQueries({ queryKey: ["admin", resource] })`
 * refreshes every cached page after a change.
 */
export function useAdminList<T>(resource: string, path: string, filters: ListFilters) {
  return useQuery({
    queryKey: ["admin", resource, filters],
    queryFn: ({ signal }) => api<T>("GET", `${path}?${listParams(filters)}`, undefined, signal),
    placeholderData: keepPreviousData,
  });
}
