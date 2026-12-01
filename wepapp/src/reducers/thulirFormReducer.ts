import { thulirFormConstants } from "../actions/constants/thulirFormConstant";


export const thulirFormCreate = (state = {}, action: any) => {
    switch (action.type) {
        case thulirFormConstants.thulirFormCreateRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case thulirFormConstants.thulirFormCreateSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isMembership: true,
                thulirFormData: action.payload
            }
        case thulirFormConstants.thulirFormCreateFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }
}

export const updateThulirFormPaymentStatus = (state = {},action:any) =>{
    switch (action.type) {
        case thulirFormConstants.updateThulirFormPaymentStatusRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case thulirFormConstants.updateThulirFormPaymentStatusSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                formData: action.payload
            }
        case thulirFormConstants.updateThulirFormPaymentStatusFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }

}
export const getThulirFormMembersList = (state={},action:any)=>{
    switch(action.type){
        case thulirFormConstants.getThulirFormMembersListRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isFailure:false
            }
        case thulirFormConstants.getThulirFormMembersListSuccess:
            return{
                isLoading:false,
                isSuccess:true,
                thulirMemberList:action.payload,
                isFailure:false,
            }
        case thulirFormConstants.getThulirFormMembersListFailure:
            return{
                isLoading:false,
                isSuccess:false,
                isFailure:true,
            }
        default:
            return state;
    }
}

export const getPendingPaymentThulirMember=(state={},action:any)=>{
    switch(action.type){
        case thulirFormConstants.getPendingPaymentThulirMemberRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isFailure:false
            }
        case thulirFormConstants.getPendingPaymentThulirMemberSuccess:
            return{
                isLoading:false,
                isSuccess:true,
                thulirMember:action.payload,
                isFailure:false,
            }
        case thulirFormConstants.getPendingPaymentThulirMemberFailure:
            return{
                isLoading:false,
                isSuccess:false,
                isFailure:true,
            }
        default:
            return state;
    }
}

export const getThulirMembersCountByStatus=(state={},action:any)=>{
    switch(action.type){
        case thulirFormConstants.getThulirMembersCountByStatusRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isFailure:false
            }
        case thulirFormConstants.getThulirMembersCountByStatusSuccess:
            return{
                isLoading:false,
                isSuccess:true,
                thulirMemberCount:action.payload,
                isFailure:false,
            }
        case thulirFormConstants.getThulirMembersCountByStatusFailure:
            return{
                isLoading:false,
                isSuccess:false,
                isFailure:true,
            }
        default:
            return state;
    }
}
export const getThulirMembersDetailsByStatus=(state={},action:any)=>{
    switch(action.type){
        case thulirFormConstants.getThulirMembersDetailsByStatusRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isFailure:false
            }
        case thulirFormConstants.getThulirMembersDetailsByStatusSuccess:
            return{
                isLoading:false,
                isSuccess:true,
                thulirMemberDetails:action.payload,
                isFailure:false,
            }
        case thulirFormConstants.getThulirMembersDetailsByStatusFailure:
            return{
                isLoading:false,
                isSuccess:false,
                isFailure:true,
            }
        default:
            return state;
    }
}

export const updateThulirMemberStatus = (state = {},action:any) =>{
    switch (action.type) {
        case thulirFormConstants.updateThulirMemberStatusRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case thulirFormConstants.updateThulirMemberStatusSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                formData: action.payload
            }
        case thulirFormConstants.updateThulirMemberStatusFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }

}