import { thulirFormConstants } from "./constants/thulirFormConstant";

const thulirFormCreateRequest = (input: any) =>{
    return { type: thulirFormConstants.thulirFormCreateRequest, payload: input } ;
}
const updateThulirFormPaymentStatus = (input: any) =>{
    return { type: thulirFormConstants.updateThulirFormPaymentStatusRequest, payload: input } ;
}

const getThulirFormMembersList = (input: any) =>{
    return { type: thulirFormConstants.getThulirFormMembersListRequest, payload: input } ;
}

const getPendingPaymentThulirMember = (input: any) =>{
    return { type: thulirFormConstants.getPendingPaymentThulirMemberRequest, payload: input } ;
}

const getThulirMembersCountByStatus = (input: any) =>{
    return{ type: thulirFormConstants.getThulirMembersCountByStatusRequest, payload: input } ;
}

const getThulirMembersDetailsByStatus = (input: any) =>{
    return{ type: thulirFormConstants.getThulirMembersDetailsByStatusRequest, payload: input } ;
}

const updateThulirMemberStatus = (input:any) => {
    return { type: thulirFormConstants.updateThulirMemberStatusRequest, payload: input };
}
export const thulirAction = {
    thulirFormCreateRequest,
    updateThulirFormPaymentStatus,
    getThulirFormMembersList,
    getPendingPaymentThulirMember,
    getThulirMembersCountByStatus,
    getThulirMembersDetailsByStatus,
    updateThulirMemberStatus
}