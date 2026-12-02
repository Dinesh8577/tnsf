/** A row of the District List (GET /api/districts). */
export type DistrictRow = {
  id: string; districtCode: string; districtName: string; stateId: string | null; stateName: string; stateCode: string;
  isActive: boolean; createdAt: string | null;
};

export type DistrictsPage = { items: DistrictRow[]; total: number; page: number; pageSize: number };

/** What the viewer may use (GET /api/districts/options): the state list holds Tamil Nadu only. */
export type DistrictOptions = { canCreate: boolean; states: { id: string; name: string; code: string }[] };

export const DISTRICT_OPTIONS_KEY = ["admin", "districts", "options"] as const;
export const DISTRICT_LIST_URL = "/admin/website/districts/";
