import { combineReducers } from 'redux';
import { authReducer, forgotPassword, verifyResetToken, resetPassword, renewToken, memberRegistration, resendEmail } from './authReducer'
import { createUser, getRole, usersList,profileUpload, updateUser,getProfile,deleteUser, listGenerateUserReducer,updatePassword, listMembers,updateProfile} from './userReducer'
import { countryReducer } from './countryReducer';
import { stateReducer, listStateReducer, viewStateReducer, editStateReducer, deleteStateReducer } from './stateReducer';
import { listSubscribeReducer,listGenerateSubscribeReducer, deleteSubscription,updateSubscriptionStatus,createSubscribeReducer,viewSubscribeReducer,editSubscribeReducer,listSubscriptionStatusByDistrictReducer,listSubscriptionStatusCountByDistrictReducer, listSubscriptionStatusCountByStateReducer, listSubscriptionStatusByStateReducer, listSubscriptionActiveCountReducer, listSubscriptionUpcomingExpireReducer, createBulkSubscriptionReducer, getSubscriptionUserCountsWithTopic,updateSubscriptionComplain} from './subscribeReducer';
import { toastReducer, loadingReducer } from './commonReducer'
import { createDistrictReducer, listDistrictReducer, viewDistrictReducer, editDistrictReducer, deleteDistrictReducer,listPublicDistrictReducer } from './districtReducer';
import { addCategoryReducer, editCategoryReducer, listCategoryReducer } from './categoryReducer';
import { createSubscriptionModeReducer, getProduct, listProductReducer } from './productReducer';
import { getPendingPaymentMembershipReducer, memberShipList, membership, updateMemberShipPaymentStatus, getMemberShipStatusCountReducer, getMemberShipStatusListReducer,updateMembershipStatusReducer } from './membershipReducer';
import {createOrderReducer,paymentCaptureReducer} from "./paymentsReducer"
import { getPendingPaymentThulirMember, getThulirFormMembersList, thulirFormCreate, updateThulirFormPaymentStatus,getThulirMembersCountByStatus,getThulirMembersDetailsByStatus, updateThulirMemberStatus } from './thulirFormReducer';


const rootReducer = combineReducers({
    //common
    toastReducer, loadingReducer,

    //auth
    authReducer, forgotPassword, verifyResetToken, resetPassword, renewToken, memberRegistration,resendEmail,


    //user
    createUser, getRole,usersList,updateUser,profileUpload,getProfile,deleteUser,listGenerateUserReducer,updatePassword,listMembers,updateProfile,

    //country
    countryReducer,

    //state
    stateReducer, listStateReducer, viewStateReducer, editStateReducer,deleteStateReducer,

    //district
    createDistrictReducer, listDistrictReducer, listPublicDistrictReducer, viewDistrictReducer, editDistrictReducer,deleteDistrictReducer,

    //subscribe
    listSubscribeReducer, deleteSubscription,updateSubscriptionStatus,createSubscribeReducer,viewSubscribeReducer,editSubscribeReducer,listSubscriptionStatusByDistrictReducer,listSubscriptionStatusCountByDistrictReducer,
    listSubscriptionStatusCountByStateReducer,listSubscriptionStatusByStateReducer,listGenerateSubscribeReducer,listSubscriptionActiveCountReducer,listSubscriptionUpcomingExpireReducer,
    createBulkSubscriptionReducer,getSubscriptionUserCountsWithTopic,updateSubscriptionComplain,
    //category
    listCategoryReducer,addCategoryReducer,
    
    //category
    listProductReducer,getProduct,createSubscriptionModeReducer,editCategoryReducer,

    //membership
    membership,memberShipList,updateMemberShipPaymentStatus,getPendingPaymentMembershipReducer,getMemberShipStatusCountReducer,getMemberShipStatusListReducer,updateMembershipStatusReducer,

    //thulirForm
    thulirFormCreate,updateThulirFormPaymentStatus,getThulirFormMembersList,getPendingPaymentThulirMember,getThulirMembersCountByStatus,getThulirMembersDetailsByStatus,updateThulirMemberStatus,

    //payments 
    createOrderReducer,paymentCaptureReducer,
    

});

export default rootReducer;