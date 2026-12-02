/** What the dashboard API answers (src/app/api/services/dashboardService.ts). */
export type ChartName = "subscription-status" | "expiring" | "thulir" | "membership" | "topics";
export type ChartBar = { key: string; label: string; count: number };
export type ChartData = { chart: ChartName; title: string; bars: ChartBar[] };
export type District = { id: string; name: string };
export type Drilldown = { chart: ChartName; bar: string; district: string };

export type SubscriptionRow = {
  id: string; subUniqueId: string; subscriberName: string; email: string; product: string; category: string;
  testType: string; status: string; subscriptionStatus: string; numberOfSubscription: number;
  price: number | null; discountPercentage: number; totalPrice: number | null; autoRenewal: boolean;
  district: string; state: string; startDate: string | null; endDate: string | null; extendedDate: string | null;
};
type MemberBase = {
  id: string; uniqueId: string; district: string; city: string; isActive: boolean; paymentStatus: string;
  paymentReferenceId: string; razorpayPaymentId: string; razorpayOrderId: string; updatedAt: string | null;
};
export type ThulirRow = MemberBase & {
  email: string; registrationNumber: string; schoolName: string; schoolType: string; homeLocation: string; homeName: string;
  address: string; guideTeacher: string; childCoordinatorName: string; districtCoordinatorName: string; registrationDate: string | null;
};
export type MembershipRow = MemberBase & {
  name: string; mobileNumber: string; age: number | null; occupation: string; workLocation: string; residentialAddress: string;
  pinCode: string; guardianName: string; createdAt: string | null;
};
export type MemberRow = ThulirRow | MembershipRow;

export type RecordsPage =
  | { kind: "subscription"; title: string; items: SubscriptionRow[]; total: number; page: number; pageSize: number }
  | { kind: "thulir"; title: string; items: ThulirRow[]; total: number; page: number; pageSize: number }
  | { kind: "membership"; title: string; items: MembershipRow[]; total: number; page: number; pageSize: number };

export const ALL_DISTRICTS = "all";
