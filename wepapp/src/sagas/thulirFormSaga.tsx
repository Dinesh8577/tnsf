import { call, put } from "redux-saga/effects";
import { commonConstants } from "../actions/constants/commonConstant";
import { thulirFormConstants } from "../actions/constants/thulirFormConstant";
import { thulirFormService } from "../services/thulirFormService";


function* thulirFormCreate(action: any): any {
    try {
        const response = yield call(thulirFormService.thulirFormCreate, action.payload);
        if (response.success) {
            yield put({ type: thulirFormConstants.thulirFormCreateSuccess, payload: response.resultObject });
        }
        else {
            yield put({ type: thulirFormConstants.thulirFormCreateFailure, payload: response.errorMessage });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage });
        }
    } catch (error) {
        yield put({ type: thulirFormConstants.thulirFormCreateFailure, payload: error });
        yield put({ type: commonConstants.showErrorMessage, payload: error });
    }
}

function* updateThulirFormPaymentStatus(action: any): any {
    try{
        const response = yield call(thulirFormService.updateThulirFormPaymentStatus, action.payload);
        if (response.success) {
            yield put({ type: thulirFormConstants.updateThulirFormPaymentStatusSuccess, payload: response.resultObject });
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message });
        }
        else {
            yield put({ type: thulirFormConstants.updateThulirFormPaymentStatusFailure, payload: response.errorMessage });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage });
        }           
    }
    catch(error) {
        yield put({ type: thulirFormConstants.updateThulirFormPaymentStatusFailure, payload: error });
        yield put({ type: commonConstants.showErrorMessage, payload: error });
    }
}

function* getThulirMembersList(action:any):any{
    try{
        const response = yield call(thulirFormService.getThulirFormMembersList,action.payload);
        if(response.success){
            yield put({type:thulirFormConstants.getThulirFormMembersListSuccess,payload:response.resultObject});
        }
        else{
            yield put({type:thulirFormConstants.getThulirFormMembersListFailure,payload:response.errorMessage});
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage });
        }
    }
    catch(error){
        yield put({type:thulirFormConstants.getThulirFormMembersListFailure,payload:error});
        yield put({ type: commonConstants.showErrorMessage, payload: error});
    }
    
}

function* getPendingPaymentThulirMember(action:any):any{
    try {
        const response = yield call(thulirFormService.getPendingPaymentThulirMember,action.payload);
        if(response.success){
            yield put({type:thulirFormConstants.getPendingPaymentThulirMemberSuccess,payload:response.resultObject});
        }else{
            yield put({type:thulirFormConstants.getPendingPaymentThulirMemberFailure,payload:response.errorMessage});
        }
    } 
    catch (error) {
        yield put({type:thulirFormConstants.getPendingPaymentThulirMemberFailure,payload:error})
        yield put({ type: commonConstants.showErrorMessage, payload:error });
    }
}

function*getThulirMembersCountByStatus(action:any):any{
    try{
        const response = yield call(thulirFormService.getThulirMembersCountByStatus,action.payload);
        if(response.success){
            yield put({type:thulirFormConstants.getThulirMembersCountByStatusSuccess,payload:response.resultObject});
        }
        else{
            yield put({type:thulirFormConstants.getThulirMembersCountByStatusFailure,payload:response.errorMessage});
        }
    }
    catch(error){
        yield put({type:thulirFormConstants.getThulirMembersCountByStatusFailure,payload:error});
    }
}
function* getThulirMembersDetailsByStatus(action:any):any{
    try{
        const response = yield call(thulirFormService.getThulirMembersDetailsByStatus,action.payload);
        if(response.success){
            yield put({type:thulirFormConstants.getThulirMembersDetailsByStatusSuccess,payload:response.resultObject});
        }
        else{
            yield put({type:thulirFormConstants.getThulirMembersDetailsByStatusFailure,payload:response.errorMessage});
        }
    }
    catch(error){
        yield put({type:thulirFormConstants.getThulirMembersDetailsByStatusFailure,payload:error});
    }
}

function* updateThulirMemberStatus(action: any): any {
    try{
        const response = yield call(thulirFormService.updateThulirMemberStatus, action.payload);
        if (response.success) {
            yield put({ type: thulirFormConstants.updateThulirMemberStatusSuccess, payload: response.resultObject });
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message });
        }
        else {
            yield put({ type: thulirFormConstants.updateThulirMemberStatusFailure, payload: response.errorMessage });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage });
        }           
    }
    catch(error) {
        yield put({ type: thulirFormConstants.updateThulirMemberStatusFailure, payload: error });
        yield put({ type: commonConstants.showErrorMessage, payload: error });
    }
}

export const thulirFormSaga = {
    thulirFormCreate,
    updateThulirFormPaymentStatus,
    getThulirMembersList,
    getPendingPaymentThulirMember,
    getThulirMembersCountByStatus,
    getThulirMembersDetailsByStatus,
    updateThulirMemberStatus
}

  