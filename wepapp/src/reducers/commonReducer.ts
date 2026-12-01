import { authConstants } from "../actions/constants/authConstant";
import { commonConstants } from "../actions/constants/commonConstant";
import { countryConstants } from "../actions/constants/countryConstant";
import { districtConstants } from "../actions/constants/districtConstant";
import { stateConstants } from "../actions/constants/stateConstant";
import { subscribeConstant } from "../actions/constants/subscribeConstant";
import { userConstants } from "../actions/constants/userConstant";
import { productConstants } from "../actions/constants/productConstant";
import { categoryConstants } from "../actions/constants/categoryConstant";
import { membershipConstants } from "../actions/constants/membershipConstant";
import { thulirFormConstants } from "../actions/constants/thulirFormConstant";

const initialState = {
    isLoading: false,
};

export const toastReducer = (state = {}, action: any) => {

    switch (action.type) {
        case commonConstants.showSuccessMessage:
            return {
                isShowSuccess: true,
                isShowError: false,
                message: action.payload
            }
        case commonConstants.showErrorMessage:
            return {
                isShowSuccess: false,
                isShowError: true,
                message: action.payload
            }
        default:
            return state;
    }
}

export const loadingReducer = (state = initialState, action: any) => {
    switch (action.type) {
        case authConstants.userLoginRequest:
        case authConstants.forgotPasswordRequest:
        case authConstants.memberRegistrationRequest:
        case authConstants.resetPasswordRequest:
        case countryConstants.listCountryRequest:
        case categoryConstants.addCategoryRequest:
        case categoryConstants.listCategoryRequest:
        case districtConstants.createNewDistrictRequest:
        case districtConstants.editDistrictRequest:
        case districtConstants.viewDistrictRequest:
        case districtConstants.listDistrictRequest:
        case stateConstants.createNewStateRequest:
        case stateConstants.viewStateRequest:
        case stateConstants.editStateRequest:
        case stateConstants.listStateRequest:
        case userConstants.createUserRequest:
        case userConstants.getUsersListRequest:    
        case subscribeConstant.listSubscribeRequest:
        case subscribeConstant.deleteSubscriptionRequest:
        case subscribeConstant.updateSubscriptionRequest:
        case subscribeConstant.createSubscriptionRequest:
        case subscribeConstant.editSubscriptionRequest:
        case subscribeConstant.viewSubscriptionRequest:
        case productConstants.listProductRequest:
        case subscribeConstant.listSubscriptionStatusByDistrictRequest:
        case subscribeConstant.listSubscriptionStatusCountByDistrictRequest:
        case subscribeConstant.listSubscriptionStatusCountByStateRequest:
        case subscribeConstant.listSubscriptionStatusByStateRequest:
        case subscribeConstant.listSubscriptionUpcomingExpireRequest:
        case subscribeConstant.listSubscriptionActiveCountRequest:
        case userConstants.updateUserRequest:
        case userConstants.getProfileRequest:
        case userConstants.profileUpdateRequest:
        case userConstants.profileIconUploadRequest:  
        case userConstants.getMemberListRequest:  
        case membershipConstants.getMembershipListRequest:            
        case districtConstants.deleteDistrictRequest:  
        case stateConstants.deleteStateRequest:       
        case membershipConstants.getPendingPaymentMembershipRequest:     
        case thulirFormConstants.updateThulirFormPaymentStatusRequest:
        case thulirFormConstants.getPendingPaymentThulirMemberRequest:       
        case thulirFormConstants.getThulirFormMembersListRequest:
        case userConstants.getRoleRequest:
        case membershipConstants.getMemberShipListByStatusTypeRequest:
        case thulirFormConstants.getThulirMembersCountByStatusRequest:
        case membershipConstants.listMemberShipStatusCountByDistrictRequest: 
        case thulirFormConstants.updateThulirFormPaymentStatusRequest:
        case thulirFormConstants.updateThulirMemberStatusRequest:
        case membershipConstants.updateMemberShipPaymentStatusRequest:
        case districtConstants.lisPublicDistrictRequest:
        case productConstants.createSubscriptionModeRequest:
        case subscribeConstant.listUserCountsWithSubscriptionTopicRequest:
        case subscribeConstant.updateSubscriptionComplainRequest:
            return { ...state, isLoading: true };

        case authConstants.userLoginSuccess:
        case authConstants.forgotPasswordSuccess:
        case authConstants.memberRegistrationSuccess:
        case authConstants.resetPasswordSuccess:
        case countryConstants.listCountrySuccess:
        case categoryConstants.addCategorySuccess:
        case categoryConstants.listCategorySuccess:
        case districtConstants.createNewDistrictSuccess:
        case districtConstants.editDistrictSuccess:
        case districtConstants.viewDistrictSuccess:
        case districtConstants.listDistrictSuccess:
        case stateConstants.createNewStateSuccess:
        case stateConstants.viewStateSuccess:
        case stateConstants.editStateSuccess:
        case stateConstants.listStateSuccess:
        case userConstants.createUserSuccess:
        case userConstants.getUsersListSuccess:
        case subscribeConstant.listSubscribeSuccess:
        case subscribeConstant.deleteSubscriptionSuccess:
        case subscribeConstant.updateSubscriptionSuccess:
        case subscribeConstant.createSubscriptionSuccess:
        case subscribeConstant.editSubscriptionSuccess:
        case subscribeConstant.viewSubscriptionSuccess:
        case productConstants.listProductSuccess:
        case subscribeConstant.listSubscriptionStatusByDistrictSuccess:
        case subscribeConstant.listSubscriptionStatusCountByDistrictSuccess:
        case subscribeConstant.listSubscriptionStatusCountByStateSuccess:
        case subscribeConstant.listSubscriptionStatusByStateSuccess:
        case subscribeConstant.listSubscriptionUpcomingExpireSuccess:
        case subscribeConstant.listSubscriptionActiveCountSuccess:
        case userConstants.updateUserSuccess:
        case userConstants.getProfileSuccess:
        case userConstants.profileUpdateSuccess:
        case userConstants.profileIconUploadSuccess:
        case userConstants.getMemberListSuccess:
        case membershipConstants.getMembershipListSuccess:
        case districtConstants.deleteDistrictSuccess:
        case stateConstants.deleteStateSuccess: 
        case membershipConstants.getPendingPaymentMembershipSuccess:   
        case thulirFormConstants.getThulirFormMembersListSuccess:  
        case thulirFormConstants.getPendingPaymentThulirMemberSuccess:
        case userConstants.getRoleSuccess:
        case membershipConstants.getMemberShipListByStatusTypeSuccess:
        case thulirFormConstants.getThulirMembersCountByStatusSuccess:
        case membershipConstants.getMemberShipListByStatusTypeSuccess:
        case membershipConstants.listMemberShipStatusCountByDistrictSuccess:
        case thulirFormConstants.updateThulirMemberStatusSuccess:
        case membershipConstants.updateMemberShipPaymentStatusSuccess:
        case thulirFormConstants.updateThulirFormPaymentStatusSuccess:
        case districtConstants.listPublicDistrictSuccess:
        case productConstants.createSubscriptionModeSuccess:
        case subscribeConstant.listUserCountsWithSubscriptionTopicSuccess:
        case subscribeConstant.updateSubscriptionComplainSuccess:
            return { ...state, isLoading: false };

        case authConstants.userLoginFailure:
        case authConstants.forgotPasswordFailure:
        case authConstants.memberRegistrationFailure:
        case authConstants.resetPasswordFailure:
        case countryConstants.listCountryFailure:
        case categoryConstants.addCategoryFailure:
        case categoryConstants.listCategoryFailure:
        case districtConstants.createNewDistrictFailure:
        case districtConstants.editDistrictFailure:
        case districtConstants.viewDistrictFailure:
        case districtConstants.listDistrictFailure:
        case stateConstants.createNewStateFailure:
        case stateConstants.viewStateFailure:
        case stateConstants.editStateFailure:
        case stateConstants.listStateFailure:
        case userConstants.createUserFailure:
        case userConstants.getUsersListFailure:
        case subscribeConstant.listSubscribeFailure:
        case subscribeConstant.deleteSubscriptionFailure:
        case subscribeConstant.createSubscriptionFailure:
        case subscribeConstant.updateSubscriptionFailure:
        case subscribeConstant.editSubscriptionFailure:
        case subscribeConstant.viewSubscriptionFailure:
        case productConstants.listProductFailure:    
        case subscribeConstant.listSubscriptionStatusByDistrictFailure:
        case subscribeConstant.listSubscriptionStatusCountByDistrictFailure:
        case subscribeConstant.listSubscriptionStatusCountByStateFailure:
        case subscribeConstant.listSubscriptionStatusByStateFailure:
        case subscribeConstant.listSubscriptionUpcomingExpireFailure:
        case subscribeConstant.listSubscriptionActiveCountFailure:
        case userConstants.updateUserFailure:
        case userConstants.getProfileFailure:
        case userConstants.profileUpdateFailure:
        case userConstants.profileIconUploadFailure:
        case userConstants.getMemberListFailure:
        case membershipConstants.getMembershipListFailure:
        case districtConstants.deleteDistrictFailure:
        case stateConstants.deleteStateFailure:
        case membershipConstants.getPendingPaymentMembershipFailure:
        case thulirFormConstants.getThulirFormMembersListFailure:
        case thulirFormConstants.getPendingPaymentThulirMemberFailure:
        case userConstants.getRoleFailure:
        case thulirFormConstants.getThulirMembersCountByStatusFailure:
        case membershipConstants.getMemberShipListByStatusTypeFailure:
        case membershipConstants.listMemberShipStatusCountByDistrictFailure:
        case thulirFormConstants.updateThulirMemberStatusFailure:
        case membershipConstants.updateMemberShipPaymentStatusFailure:
        case thulirFormConstants.updateThulirFormPaymentStatusFailure:
        case districtConstants.listPublicDistrictFailure:
        case productConstants.createSubscriptionModeFailure:
        case subscribeConstant.listUserCountsWithSubscriptionTopicFailure:
        case subscribeConstant.updateSubscriptionComplainFailure:
            return { ...state, isLoading: false };

        default:
            return state
    }
};