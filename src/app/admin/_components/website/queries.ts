"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/app/admin/_lib/apiClient";
import type { Lookups } from "@/app/admin/_components/website/types";

/** Product categories and pages the editor offers in its pickers (cached for a few minutes). */
export const useCmsLookups = () => useQuery({ queryKey: ["cms", "lookups"], queryFn: () => api<Lookups>("GET", "/api/cms/lookups"), staleTime: 5 * 60_000 });
