export interface IMember {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    phoneNumber: string;
    status: boolean;
}

export interface MemberShipTypes {
    _id: string;
    userData: any;
    mobileNumber: string;
    name: string;
    lastName: string;
    district: string;
    city: string;
    age: string;
    contactNumber: string;
    occupation: string;
    workLocation: string;
    residentialAddress: string;
    uniqueId: string;
    state: string;
    pinCode: string;
    guardianName: string;
    interestedArea: string;
    paymentStatus: string;
    paymentReferenceId: string;
    razorpayPaymentId: string;
    razorpayOrderId: string;
    participation: string;
    willingToJoin: string;
    isActive: boolean;
    tenantId: string;
    createdBy: string;
    createdAt: string;
    updatedBy: string;
    updatedAt: string;
}