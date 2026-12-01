export interface Users {
    _id: string;
    userData: any;
    email: string;
    name:string;
    gender: string;
    dateOfBirth: string;
    phoneNumber: string;
    contactNumber: string;
    isActive: boolean;
    isBlackList: boolean;
    userRoleId: string;
    tenantId: string;
    status: string;
    stateName: string;
    roleName: string;
    districtName: string;
    key: React.Key;
    districtIds: Array<{ districtName: string, id: string}>
}