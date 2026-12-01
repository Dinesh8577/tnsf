import { call, put } from 'redux-saga/effects';
import { commonConstants } from '../actions/constants/commonConstant';
import { membershipConstants } from '../actions/constants/membershipConstant';
import { membershipService } from '../services/membershipService';


function* membership(action: any): any {
    try {
        const response = yield call(membershipService.membership, action.payload);
        if (response.success) {
            yield put({ type: membershipConstants.membershipSuccess, payload: response.resultObject });
        }
        else {
            yield put({ type: membershipConstants.membershipFailure, payload: response.errorMessage });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }

    } catch (error) {
        yield put({ type: membershipConstants.membershipFailure, payload: error });
        yield put({ type: commonConstants.showErrorMessage, payload: error })
    }
}

function * memberShipList(action:any):any{
    try{
        const response = yield call(membershipService.getMemberShipList,action.payload);
        if(response.success){
            yield put({type:membershipConstants.getMembershipListSuccess,payload:response.resultObject});

        }else{
            yield put({type:membershipConstants.getMembershipListFailure,payload:response.errorMessage});
            yield put({type:commonConstants.showErrorMessage,payload:response.errorMessage})
        }
    }catch(error){
        yield put({type:membershipConstants.getMembershipListFailure,payload:error});
        yield put({type:commonConstants.showErrorMessage,payload:error})
    }
} 
function * updateMemberShipPaymentStatus(action:any):any{
    try{
        const response = yield call(membershipService.updateMemberShipPaymentStatus,action.payload);
        if(response.success){
            yield put({type:membershipConstants.updateMemberShipPaymentStatusSuccess,payload:response.resultObject});
        }else{
            yield put({type:membershipConstants.updateMemberShipPaymentStatusFailure,payload:response.errorMessage});
            yield put({type:commonConstants.showErrorMessage,payload:response.errorMessage})
        }
    }catch(error){
        yield put({type:membershipConstants.updateMemberShipPaymentStatusFailure,payload:error});
        yield put({type:commonConstants.showErrorMessage,payload:error})
    }
}

function * getPendingPaymentMembership(action:any):any{
    try{
        const response = yield call(membershipService.getPendingPaymentMembership,action.payload);
        
        if(response.success){
            yield put({type:membershipConstants.getPendingPaymentMembershipSuccess,payload:response.resultObject});
        }else{
            yield put({type:membershipConstants.getPendingPaymentMembershipFailure,payload:response.errorMessage});
        }
    }catch(error){
        yield put({type:membershipConstants.getPendingPaymentMembershipFailure,payload:error});
        yield put({type:commonConstants.showErrorMessage,payload:error})
    }
}

function * listMemberShipStatusCountByDistrict(action:any):any {
    try {
        const response = yield call(membershipService.getMembershipStatusCountByDistrict, action.payload)
        if(response.success){
            yield put({ type: membershipConstants.listMemberShipStatusCountByDistrictSuccess, payload: response?.resultObject })
        }else{
            yield put({type:membershipConstants.listMemberShipStatusCountByDistrictFailure,payload:response.errorMessage});
        }     
    } catch (error) {
      yield put({ type: membershipConstants.listMemberShipStatusCountByDistrictFailure, payload: error });
      yield put({type:commonConstants.showErrorMessage,payload:error});
    }
}

function * listMemberShipStatusListByType(action:any):any {
    try {
        const response = yield call(membershipService.getMembershipStatusListByType, action.payload)
        if(response.success){
            yield put({ type: membershipConstants.getMemberShipListByStatusTypeSuccess, payload: response?.resultObject })
        }else{
            yield put({type:membershipConstants.getMemberShipListByStatusTypeFailure,payload:response.errorMessage});
        }     
    } catch (error) {
      yield put({ type: membershipConstants.getMemberShipListByStatusTypeFailure, payload: error });
      yield put({type:commonConstants.showErrorMessage,payload:error});
    }
}

function* updateMembershipStatus(action: any): any {
    try {
        const response = yield call(membershipService.updateMembershipStatus, action.payload);
        if (response.success) {
            yield put({ type: membershipConstants.updateMembershipStatusSuccess, payload: response.resultObject });
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })
        } else {
            yield put({ type: membershipConstants.updateMembershipStatusFailure, payload: response.errorMessage });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: membershipConstants.updateMembershipStatusFailure, payload: error });
        yield put({ type: commonConstants.showErrorMessage, payload: error })
    }
}
export const membershipSaga = {
    membership,
    memberShipList,
    updateMemberShipPaymentStatus,
    getPendingPaymentMembership,
    listMemberShipStatusCountByDistrict,
    listMemberShipStatusListByType,
    updateMembershipStatus
}

