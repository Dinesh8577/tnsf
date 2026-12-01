export interface ThulirDataType {
    _id: string;
    email: string;
    district: string;
    city:string;
    schoolName: string;
    schoolType: string;
    homeLocation: string;
    homeName: string;
    uniqueId: string;
    registrationNumber: number;
    address: string;
    guideTeacher:string;
    childCoordinatorName: string;
    districtCoordinatorName: string;
    isActive: boolean;
    razorpayPaymentId: string;
    razorpayOrderId: string;
    paymentStatus: string;
    registrationDate:string;
    updatedAt: string;
    updatedBy:string
}

export interface ThulirTableProps {
    tableType: string;
    dataSource: any[];
    authValues:any;
    options?: {
        total?: number;
        currentPage?: number;
        pageSize?: number;
        handleOnPageChange?: (page: number, pageSize?: number) => void;
        columnsSearch?: (dataIndex: string) => void;
    };
}