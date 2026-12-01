import { QueryClient } from "@tanstack/react-query";

const make = () =>
  new QueryClient({
    defaultOptions: {
      // Stale-while-revalidate: a screen paints from the cache at once; data younger than staleTime is reused as is, older
      // data is shown and re-read in the background. After a write, invalidate the affected keys (see each mutation).
      queries: { staleTime: 30_000, gcTime: 10 * 60_000, refetchOnMount: true, refetchOnWindowFocus: false, retry: 1 },
    },
  });

let browserClient: QueryClient | undefined;

/** One client per browser tab, a fresh one for each server render. */
export const getQueryClient = (): QueryClient => {
  if (typeof window === "undefined") return make();
  return (browserClient ??= make());
};
