import { api } from "@/app/admin/_lib/apiClient";

/** Ends the session on the server (clears the HttpOnly cookie), and opens the sign-in page. */
export async function signOut(): Promise<void> {
  await api("POST", "/api/account/logout").catch(() => undefined);
  window.location.assign("/admin/");
}
