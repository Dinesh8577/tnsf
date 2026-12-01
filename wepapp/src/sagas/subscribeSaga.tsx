import { call, put, select } from "redux-saga/effects"
import { subscribeService } from "../services/subscribeService"
import { subscribeConstant } from "../actions/constants/subscribeConstant"
import { commonConstants } from "../actions/constants/commonConstant"


function* listSubscription(action: any): any {
    try {
        const response = yield call(subscribeService.getSubscribe, action.payload);
         if (response.success) {
            yield put({ type: subscribeConstant.listSubscribeSuccess, payload: response.resultObject })
        } else {
            yield put({ type: subscribeConstant.listSubscribeFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: subscribeConstant.listSubscribeFailure, payload: error })
    }
}

function* listGenerateSubscription(action: any): any {
    try {
        const response = yield call(subscribeService.getSubscribe, action.payload);
        if (response.success) {
            yield put({ type: subscribeConstant.generateListSubscribeSuccess, payload: response.resultObject });
        } else {
            yield put({ type: subscribeConstant.generateListSubscribeFailure, payload: response.errorMessage });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage });
        }
    } catch (error) {
        yield put({ type: subscribeConstant.generateListSubscribeFailure, payload: error });
    }
}

function* createSubscription(action: any): any {
    try {
        const response = yield call(subscribeService.createSubscription, action.payload);
         if (response.success) {
            yield put({ type: subscribeConstant.createSubscriptionSuccess, payload: response.resultObject })
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })
        } else {
            yield put({ type: subscribeConstant.createSubscriptionFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: subscribeConstant.createSubscriptionFailure, payload: error })
    }
}

function* editSubscription(action: any): any {
    try {
        const response = yield call(subscribeService.editSubscription, action.payload);
         if (response.success) {
            yield put({ type: subscribeConstant.editSubscriptionSuccess, payload: response.resultObject })
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })
        } else {
            yield put({ type: subscribeConstant.editSubscriptionFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: subscribeConstant.editSubscriptionFailure, payload: error })
    }
}

function* viewSubscription(action: any): any {
    try {
        const response = yield call(subscribeService.viewSubscription, action.payload);
         if (response.success) {
            yield put({ type: subscribeConstant.viewSubscriptionSuccess, payload: response.resultObject })
        } else {
            yield put({ type: subscribeConstant.viewSubscriptionFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: subscribeConstant.viewSubscriptionFailure, payload: error })
    }
}

function* deleteSubscription(action: any): any {
    try {
        const response = yield call(subscribeService.deleteSubscription, action.payload)
        if (response.success) {
            yield put({ type: subscribeConstant.deleteSubscriptionSuccess, payload: response.resultObject })
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })
        } else {
            yield put({ type: subscribeConstant.deleteSubscriptionFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: subscribeConstant.deleteSubscriptionFailure, payload: error })
        yield put({ type: commonConstants.showErrorMessage, payload: error })
    }
}

function* updateSubscriptionStatus(action: any):any {
    try{
        const response = yield call(subscribeService.updateSubscriptionStatus, action.payload)
        if(response.success) {
            yield put({ type: subscribeConstant.updateSubscriptionSuccess, payload: response.resultObject})
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message})
        }else{
            yield put({ type: subscribeConstant.updateSubscriptionFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put ({type: subscribeConstant.updateSubscriptionFailure, payload: error})
        yield put({type: commonConstants.showErrorMessage, payload: error})
    }
}

function* listSubscriptionStatusCountByDistrict (action: any):any {
    try{
        const response = yield call(subscribeService.getSubscriptionStatusCountByDistrict, action.payload);
        if(response.success){
            yield put({type: subscribeConstant.listSubscriptionStatusCountByDistrictSuccess, payload: response.resultObject});
        }else{
            yield put({type: subscribeConstant.listSubscriptionStatusCountByDistrictFailure, payload: response.errorMessage});
            yield put({type: commonConstants.showErrorMessage, payload: response.errorMessage});
        }
    }catch(error){
        yield put({type: subscribeConstant.listSubscriptionStatusCountByDistrictFailure, payload: error});
        yield put({type: commonConstants.showErrorMessage, payload: error});

    }
}

function* listSubscriptionStatusByDistrict (action: any):any {
    try{
        const response = yield call(subscribeService.getSubscriptionStatusByDistrict, action.payload);
        if(response.success){
            yield put({type: subscribeConstant.listSubscriptionStatusByDistrictSuccess, payload: response.resultObject});
        }else{
            yield put({type: subscribeConstant.listSubscriptionStatusByDistrictFailure, payload: response.errorMessage});
            yield put({type: commonConstants.showErrorMessage, payload: response.errorMessage});
        }
    }catch(error){
        yield put({type: subscribeConstant.listSubscriptionStatusByDistrictFailure, payload: error});
        yield put({type: commonConstants.showErrorMessage, payload: error});

    }
}

function * listSubscriptionStatusCountByState(action:any):any{
    try{
        const response = yield call(subscribeService.getSubscriptionStatusCountByState, action.payload);
        if(response.success){
            yield put({type: subscribeConstant.listSubscriptionStatusCountByStateSuccess, payload: response.resultObject});
        }else{
            yield put({type: subscribeConstant.listSubscriptionStatusCountByStateFailure, payload: response.errorMessage});
            yield put({type: commonConstants.showErrorMessage, payload: response.errorMessage});
        }
    }catch(error){
        yield put({type: subscribeConstant.listSubscriptionStatusCountByStateFailure, payload: error});
        yield put({type: commonConstants.showErrorMessage, payload: error});
    }
}

function* listSubscriptionStatusByState (action: any):any {
    try{
        const response = yield call(subscribeService.getSubscriptionStatusByState, action.payload);
        if(response.success){
            yield put({type: subscribeConstant.listSubscriptionStatusByStateSuccess, payload: response.resultObject});
        }else{
            yield put({type: subscribeConstant.listSubscriptionStatusByStateFailure, payload: response.errorMessage});
            yield put({type: commonConstants.showErrorMessage, payload: response.errorMessage});
        }
    }catch(error){
        yield put({type: subscribeConstant.listSubscriptionStatusByStateFailure, payload: error});
        yield put({type: commonConstants.showErrorMessage, payload: error});

    }
}

function* listSubscriptionActiveCount (action: any):any {
    try{
        const response = yield call(subscribeService.getSubscriptionActionCount, action.payload,action.role);
        if(response.success){
            yield put({type: subscribeConstant.listSubscriptionActiveCountSuccess, payload: response.resultObject});
        }else{
            yield put({type: subscribeConstant.listSubscriptionActiveCountFailure, payload: response.errorMessage});
            yield put({type: commonConstants.showErrorMessage, payload: response.errorMessage});
        }
    }catch(error){
        yield put({type: subscribeConstant.listSubscriptionActiveCountFailure, payload: error});
        yield put({type: commonConstants.showErrorMessage, payload: error});
    }

}

function* listSubscriptionUpcomingExpire (action: any):any {
    try{
        const response = yield call(subscribeService.getSubscriptionUpcomingExpire, action.payload,action.role);
        if(response.success){
            yield put({type: subscribeConstant.listSubscriptionUpcomingExpireSuccess, payload: response.resultObject});
        }else{
            yield put({type: subscribeConstant.listSubscriptionUpcomingExpireFailure, payload: response.errorMessage});
            yield put({type: commonConstants.showErrorMessage, payload: response.errorMessage});
        }
    }catch(error){
        yield put({type: subscribeConstant.listSubscriptionUpcomingExpireFailure, payload: error});
        yield put({type: commonConstants.showErrorMessage, payload: error});
    }

}

function* createBulkSubscription (action:any):any {
    try{
        const response = yield call(subscribeService.createBulkSubscription,action.payload);
        if(response.success){
            yield put({type:subscribeConstant.createBulkSubscriptionSuccess,payload:response.resultObject});
            yield put({type:commonConstants.showSuccessMessage,payload:response.message});
        }else{
            yield put({type:subscribeConstant.createBulkSubscriptionFailure,payload:response.resultObject});
            yield put({type:commonConstants.showErrorMessage,payload:response.errorMessage});
        }
    }catch(error){
        yield put({type:subscribeConstant.createBulkSubscriptionFailure,payload:error});
        yield put({type:commonConstants.showErrorMessage,payload:error});

    }
}

function* listSubscriptionUserCountsByTopic(action: any) : any {
    try {
        const response = yield call(subscribeService.getUsersCountByTopic,action.payload);
        if(response.success){
            yield put({type:subscribeConstant.listUserCountsWithSubscriptionTopicSuccess,payload:response.resultObject});
        }else{
            yield put({type:subscribeConstant.listUserCountsWithSubscriptionTopicFailure,payload:response.resultObject});
            yield put({type:commonConstants.showErrorMessage,payload:response.errorMessage});
        }        
    } catch (error) {
       yield put({ type: subscribeConstant.listUserCountsWithSubscriptionTopicFailure, payload: error });
       yield put({ type: commonConstants.showErrorMessage, payload: error }); 
    }
}

function*updateSubscriptionComplain(action:any):any{
    try{
        const response = yield call(subscribeService.updateSubscriptionComplain,action.payload);
        if(response){
            yield put({type:subscribeConstant.updateSubscriptionComplainSuccess,payload:response.resultObject});
            yield put({type:commonConstants.showSuccessMessage,payload:response.message})
        }else{
            yield put({type:subscribeConstant.updateSubscriptionComplainFailure,payload:response.resultObject});
            yield put({type:commonConstants.showErrorMessage,payload:response.errorMessage});
        }
    }catch(error){
        yield put({type:subscribeConstant.updateSubscriptionComplainFailure,payload:error});
        yield put({type:commonConstants.showErrorMessage,payload:error});
    }
}


export const subscribeSaga = {
    listSubscription,
    listGenerateSubscription,
    deleteSubscription,
    updateSubscriptionStatus,
    createSubscription,
    viewSubscription,
    editSubscription,
    listSubscriptionStatusCountByDistrict,
    listSubscriptionStatusByDistrict,
    listSubscriptionStatusCountByState,
    listSubscriptionStatusByState,
    listSubscriptionActiveCount,
    listSubscriptionUpcomingExpire,
    createBulkSubscription,
    listSubscriptionUserCountsByTopic,
    updateSubscriptionComplain
}