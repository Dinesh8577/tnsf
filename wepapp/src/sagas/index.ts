import { all, takeLatest } from 'redux-saga/effects';
import { authSaga } from './authSaga';
import { userSaga } from './userSaga';
import { authConstants } from '../actions/constants/authConstant';
import { userConstants } from '../actions/constants/userConstant';
import { countryConstants } from '../actions/constants/countryConstant';
import { countrySaga } from './countrySaga';
import { stateConstants } from '../actions/constants/stateConstant';
import { stateSaga } from './stateSaga';
import { districtConstants } from '../actions/constants/districtConstant';
import { districtSaga } from './districtSaga';
import { subscribeConstant } from '../actions/constants/subscribeConstant';
import { subscribeSaga } from './subscribeSaga';
import { categoryConstants } from '../actions/constants/categoryConstant';
import { categorySaga } from './categorySaga';
import { productConstants } from '../actions/constants/productConstant';
import { productSaga } from './productSaga';
import { membershipConstants } from '../actions/constants/membershipConstant';
import { membershipSaga } from './membershipSaga';
import { paymentConstant } from '../actions/constants/paymentsConstant';
import { paymentSaga } from './paymentsSaga';
import { thulirFormSaga } from './thulirFormSaga';
import { thulirFormConstants } from '../actions/constants/thulirFormConstant';


function* rootSaga() {
    yield all([
        //auth
        takeLatest(authConstants.userLoginRequest, authSaga.userLogin),
        takeLatest(authConstants.forgotPasswordRequest, authSaga.forgotPassword),
        takeLatest(authConstants.verifyResetTokenRequest, authSaga.verifyResetToken),
        takeLatest(authConstants.resetPasswordRequest, authSaga.resetPassword),
        takeLatest(authConstants.renewTokenRequest, authSaga.renewToken),
        takeLatest(authConstants.memberRegistrationRequest, authSaga.memberRegistration),
        takeLatest(authConstants.resendMailRequest, authSaga.resendEmail),
       
       

        //user
        takeLatest(userConstants.createUserRequest, userSaga.createStateUser),
        takeLatest(userConstants.getRoleRequest, userSaga.getRole),
        takeLatest(userConstants.getUsersListRequest, userSaga.listUsers),
        takeLatest(userConstants.profileIconUploadRequest, userSaga.profileUpload),
        takeLatest(userConstants.updateUserRequest, userSaga.updateUser),
        takeLatest(userConstants.getProfileRequest, userSaga.getProfile),
        takeLatest(userConstants.updatePasswordRequest, userSaga.updatePassword),
        takeLatest(userConstants.deleteUserRequest, userSaga.deleteUser),
        takeLatest(userConstants.generateUserListRequest, userSaga.listGenerateUser),
        takeLatest(userConstants.getMemberListRequest,userSaga.listMembers),
        takeLatest(userConstants.profileUpdateRequest,userSaga.updateProfile),


        //country
        takeLatest(countryConstants.listCountryRequest, countrySaga.listCountry),

        //state
        takeLatest(stateConstants.createNewStateRequest, stateSaga.createState),
        takeLatest(stateConstants.listStateRequest, stateSaga.listState),
        takeLatest(stateConstants.viewStateRequest, stateSaga.viewState),
        takeLatest(stateConstants.editStateRequest, stateSaga.editState),
        takeLatest(stateConstants.deleteStateRequest,stateSaga.deleteState),

        //district
        takeLatest(districtConstants.createNewDistrictRequest, districtSaga.createDistrict),
        takeLatest(districtConstants.listDistrictRequest, districtSaga.listDistrict),
        takeLatest(districtConstants.lisPublicDistrictRequest, districtSaga.listPublicDistrict),
        takeLatest(districtConstants.viewDistrictRequest, districtSaga.viewDistrict),
        takeLatest(districtConstants.editDistrictRequest, districtSaga.editDistrict),
        takeLatest(districtConstants.deleteDistrictRequest,districtSaga.deleteDistrict),

        //subscribe
        takeLatest(subscribeConstant.listSubscribeRequest, subscribeSaga.listSubscription),
        takeLatest(subscribeConstant.generateListSubscribeRequest, subscribeSaga.listGenerateSubscription),
        takeLatest(subscribeConstant.createSubscriptionRequest, subscribeSaga.createSubscription),
        takeLatest(subscribeConstant.editSubscriptionRequest, subscribeSaga.editSubscription),
        takeLatest(subscribeConstant.viewSubscriptionRequest, subscribeSaga.viewSubscription),
        takeLatest(subscribeConstant.deleteSubscriptionRequest, subscribeSaga.deleteSubscription),
        takeLatest(subscribeConstant.updateSubscriptionRequest, subscribeSaga.updateSubscriptionStatus),
        takeLatest(subscribeConstant.listSubscriptionStatusCountByDistrictRequest,subscribeSaga.listSubscriptionStatusCountByDistrict),
        takeLatest(subscribeConstant.listSubscriptionStatusByDistrictRequest,subscribeSaga.listSubscriptionStatusByDistrict),
        takeLatest(subscribeConstant.listSubscriptionStatusCountByStateRequest,subscribeSaga.listSubscriptionStatusCountByState),
        takeLatest(subscribeConstant.listSubscriptionStatusByStateRequest,subscribeSaga.listSubscriptionStatusByState),
        takeLatest(subscribeConstant.listSubscriptionActiveCountRequest,subscribeSaga.listSubscriptionActiveCount),
        takeLatest(subscribeConstant.listSubscriptionUpcomingExpireRequest,subscribeSaga.listSubscriptionUpcomingExpire),
        takeLatest(subscribeConstant.createBulkSubscriptionRequest,subscribeSaga.createBulkSubscription),
        takeLatest(subscribeConstant.listUserCountsWithSubscriptionTopicRequest,subscribeSaga.listSubscriptionUserCountsByTopic),
        takeLatest(subscribeConstant.updateSubscriptionComplainRequest,subscribeSaga.updateSubscriptionComplain),
    

        
        //category
        takeLatest(categoryConstants.listCategoryRequest, categorySaga.listCategory),
        takeLatest(categoryConstants.addCategoryRequest, categorySaga.addCategory),
        takeLatest(categoryConstants.editCategoryRequest, categorySaga.editCategory),
       
        //product
        takeLatest(productConstants.listProductRequest, productSaga.listProduct),
        takeLatest(productConstants.productGetRequest, productSaga.getProduct),
        takeLatest(productConstants.createSubscriptionModeRequest, productSaga.createSubscriptionMode),

        //membership
        takeLatest(membershipConstants.membershipRequest, membershipSaga.membership),
        takeLatest(membershipConstants.getMembershipListRequest, membershipSaga.memberShipList),
        takeLatest(membershipConstants.updateMemberShipPaymentStatusRequest, membershipSaga.updateMemberShipPaymentStatus),
        takeLatest(membershipConstants.getPendingPaymentMembershipRequest, membershipSaga.getPendingPaymentMembership),
        takeLatest(membershipConstants.listMemberShipStatusCountByDistrictRequest, membershipSaga.listMemberShipStatusCountByDistrict),
        takeLatest(membershipConstants.getMemberShipListByStatusTypeRequest, membershipSaga.listMemberShipStatusListByType),
        takeLatest(membershipConstants.updateMembershipStatusRequest, membershipSaga.updateMembershipStatus),

        //thulir form
        takeLatest(thulirFormConstants.thulirFormCreateRequest,thulirFormSaga.thulirFormCreate),
        takeLatest(thulirFormConstants.updateThulirFormPaymentStatusRequest,thulirFormSaga.updateThulirFormPaymentStatus),
        takeLatest(thulirFormConstants.getThulirFormMembersListRequest,thulirFormSaga.getThulirMembersList),
        takeLatest(thulirFormConstants.getPendingPaymentThulirMemberRequest,thulirFormSaga.getPendingPaymentThulirMember),
        takeLatest(thulirFormConstants.getThulirMembersCountByStatusRequest,thulirFormSaga.getThulirMembersCountByStatus),
        takeLatest(thulirFormConstants.getThulirMembersDetailsByStatusRequest,thulirFormSaga.getThulirMembersDetailsByStatus),
        takeLatest(thulirFormConstants.updateThulirMemberStatusRequest,thulirFormSaga.updateThulirMemberStatus),

        //payments
        takeLatest(paymentConstant.createOrderRequest,paymentSaga.createOrder),
        takeLatest(paymentConstant.paymentCaptureRequest,paymentSaga.paymentCapture),
    ]);
}

export default rootSaga;
