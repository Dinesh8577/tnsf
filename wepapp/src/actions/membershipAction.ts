import { membershipConstants } from "./constants/membershipConstant";

const membershipRequest = (input: any) =>{
    return { type: membershipConstants.membershipRequest, payload: input } ;
}

const getMemberShipListRequest = (input: any) => {
    return ({ type: membershipConstants.getMembershipListRequest, payload: input });
};

const updateMemberShipPaymentStatusRequest = (input: any) => {
    return ({ type: membershipConstants.updateMemberShipPaymentStatusRequest, payload: input });
}

const getPendingPaymentMembershipRequest = (input: any) => { 
   return ({ type: membershipConstants.getPendingPaymentMembershipRequest, payload: input });
}

const getMembershipStatusCountByDistrictRequest = (state: any) => {
    return ({ type: membershipConstants.listMemberShipStatusCountByDistrictRequest, payload: state });
}

const getMembershipStatusListByTypeRequest = (state:any) => {
    return ({ type: membershipConstants.getMemberShipListByStatusTypeRequest, payload: state });
}

const updateMembershipStatusRequest = (input: any) => {
    return ({ type: membershipConstants.updateMembershipStatusRequest, payload: input });
}

export const membershipActions = {
    membershipRequest,
    getMemberShipListRequest,
    updateMemberShipPaymentStatusRequest,
    getPendingPaymentMembershipRequest,
    getMembershipStatusCountByDistrictRequest,
    getMembershipStatusListByTypeRequest,
    updateMembershipStatusRequest
}