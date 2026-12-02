/** A row of the users list (GET /api/users). */
export type UserRow = {
  id: string; firstName: string; lastName: string; name: string; email: string; phoneNumber: string;
  role: string; roleName: string; isActive: boolean; stateName: string; districts: { id: string; name: string }[];
  type: "staff" | "customer" | "member"; membershipNumber: string;
};

export type UsersPage = { items: UserRow[]; total: number; page: number; pageSize: number };

export type UserKind = "state" | "district";

/** What the viewer may pick (GET /api/users/options). */
export type UserOptions = {
  role: string;
  canCreate: boolean;
  grantable: string[];
  lockedStateId: string | null;
  roles: Record<UserKind, { id: string; role: string; roleName: string }[]>;
  states: { id: string; name: string }[];
  districts: { id: string; name: string; stateId: string | null }[];
};

export const USER_OPTIONS_KEY = ["admin", "users", "options"] as const;
