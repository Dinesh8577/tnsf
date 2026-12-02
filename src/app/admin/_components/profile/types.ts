/** The signed-in staff member's profile (GET /api/account/profile). */
export type Profile = {
  firstName: string; lastName: string; email: string; roleName: string; gender: string; dateOfBirth: string | null;
  phoneNumber: string; contactNumber: string; stateName: string; districts: { id: string; name: string }[];
  pictureVersion: string | null;
};

export const PROFILE_KEY = ["admin", "profile"] as const;

/** Address of the picture; the version changes on every upload, so a new picture is never served from the cache. */
export const pictureUrl = (version: string) => `/api/account/profile/picture?v=${encodeURIComponent(version)}`;
