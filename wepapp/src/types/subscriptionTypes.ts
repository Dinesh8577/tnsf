interface TestType {
    offline: boolean;
    online: boolean;
}
export interface SubscriptionDataType {
    _id: string;
    subscriberData: any;
    key: React.Key;
    subscriberName: string;
    email: string;
    subscriptionName: string;
    subscriptionType: string;
    subscriptionStatus: string;
    subscriber: string;
    category: string;
    status: string;
    price: string;
    numberOfSubscription: number;
    discountPercentage: number | string;
    totalPrice: string;
    autoRenewal: boolean;
    testType: TestType;
    startDate: string;
    endDate: string;
    state: string;
    district: string;
    page: string;
    subscription: string;
    stateName: string;
    districtName: string;
    title: string;
    subUniqueId: string;
    complaint:string
    complaintStatus:string
    extendedDate:string
    adminRemarks:string

}

export interface SubscriptionDetails {
    key: string;
    productId: string;
    subscriptionMode: string;
    categoryName: string;
    categoryId: string;
    districtName: string;
    districtId: string;
    testType: TestType;
    type: {
      single: boolean | string;
      bulk: boolean | string;
    };
    subscribe:string;
    noOfSubscription: number;
    nameOfInstitution: string;
    headOfInstitution: string;
    subscriptionType: string;
    price:string;
    discountPercentage: number;
    totalPrice: string;
    startDate: string;
    endDate: string;
    autoRenewal: boolean;
    firstName: string;
    lastName: string;
    gender: string;
    email: string;
    phoneNumber: string;
    address: string;
    city: string;
    state: string;
    pinCode: string;
}

export interface EditableProps extends React.HTMLAttributes<HTMLElement> {
  editing: boolean;
  dataIndex: string;
  title: string;
  inputType: string;
  record: any;
  index: number;
  dropdownData?: any[];
  orderType?: string;
  price?: number;
  discountPercentage?: number;
  bookCount?: number;
  subscriptionType?: string;
  setDiscountPercentage?: (value: number) => void;
  setBookCount?: (value: number) => void;
  handleChange?: (value: any, record: any, field: string) => void;
}

export type tableType= "SubscriptionTable" | "SubscriptionDashboardTable";

export interface SubscriptionTableProps {
  tableType:tableType;
  subscribeCount: number;
  chooseSubscriptionStatus: any[];
  currentPage: number;
  pageSize: number;
  authValues?: any;
  handleOnPageChange: (page: number, pageSize?: number) => void;
  optional?:{
      handleCheckboxChange?: (key:SubscriptionDataType) => void;
      columnsSearch:(dataIndex: any) => void;
      selectedRowKey?:[string] | [];
      determineStatus?: string;
      showModal?: (button:string,record:SubscriptionDataType) => void;
      listComplaints?: (key: string) => void;
  }
}
