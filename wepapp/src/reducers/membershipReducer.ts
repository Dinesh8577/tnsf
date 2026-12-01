import { membershipConstants } from "../actions/constants/membershipConstant";

export const membership = (state = {}, action: any) => {
    switch (action.type) {
        case membershipConstants.membershipRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case membershipConstants.membershipSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isMembership: true,
                newMember: action.payload
            }
        case membershipConstants.membershipFailure:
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

export const memberShipList = (state = {},action:any)=>{
    switch(action.type){
        case membershipConstants.getMembershipListRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isError:false,
            }
        case membershipConstants.getMembershipListSuccess:
            return{
                isLoading:false,
                isSuccess:true,
                isError:false,
                memberShipList:action.payload,
                isListLoaded:true,
            }
        case membershipConstants.getMembershipListFailure:
            return{
                isLoading:false,
                isSuccess:false,
                isError:true,
            }
        default:
            return state;
    }
}

export const updateMemberShipPaymentStatus = (state = {}, action: any) => {
    switch (action.type) {
        case membershipConstants.updateMemberShipPaymentStatusRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case membershipConstants.updateMemberShipPaymentStatusSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                paymentStatus: action.payload
            }
        case membershipConstants.updateMemberShipPaymentStatusFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
            }
        default:
            return state;
    }
}

export const getPendingPaymentMembershipReducer = (state = {}, action: any) => {
    switch(action.type){
        case membershipConstants.getPendingPaymentMembershipRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isError:false,
            }
        case membershipConstants.getPendingPaymentMembershipSuccess:
            return{
                isLoading:false,
                isSuccess:true,
                isError:false,
                pendingPaymentMembership:action.payload
            }
        case membershipConstants.getPendingPaymentMembershipFailure:
            return{
                isLoading:false,
                isSuccess:false,
                isError:true,
            }
        default:
            return state;
    }
}

export const getMemberShipStatusCountReducer = (state = {}, action: any) => {
    switch(action.type){
        case membershipConstants.listMemberShipStatusCountByDistrictRequest:
            return{
                isLoading: true,
                isSuccess: false,
                isError: false,
            }
        case membershipConstants.listMemberShipStatusCountByDistrictSuccess:
            return{
                isLoading: false,
                isSuccess: true,
                isError: false,
                isLoaded: true,
                list: action.payload,
            }
        case membershipConstants.listMemberShipStatusCountByDistrictFailure:
            return{
                isLoading: false,
                isSuccess: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }
}

export const getMemberShipStatusListReducer = (state = {}, action: any) => {
    switch(action.type){
        case membershipConstants.getMemberShipListByStatusTypeRequest:
            return{
                isLoading: true,
                isSuccess: false,
                isError: false,
            }
        case membershipConstants.getMemberShipListByStatusTypeSuccess:
            return{
                isLoading: false,
                isSuccess: true,
                isError: false,
                isLoaded: true,
                list: action.payload,
            }
        case membershipConstants.getMemberShipListByStatusTypeFailure:
            return{
                isLoading: false,
                isSuccess: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }
}

export const updateMembershipStatusReducer = (state = {}, action: any) => {
    switch(action.type){
        case membershipConstants.updateMembershipStatusRequest:
            return{
                isLoading: true,
                isSuccess: false,
                isError: false,
            }
        case membershipConstants.updateMembershipStatusSuccess:
            return{
                isLoading: false,
                isSuccess: true,
                isError: false,
                updatedMembership: action.payload
            }
        case membershipConstants.updateMembershipStatusFailure:
            return{
                isLoading: false,
                isSuccess: false,
                isError: true,
            }
        default:
            return state;
    }
}