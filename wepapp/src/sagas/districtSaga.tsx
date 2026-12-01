import { call, put } from 'redux-saga/effects';
import { districtService } from '../services/districtService';
import { districtConstants } from '../actions/constants/districtConstant';
import { commonConstants } from '../actions/constants/commonConstant';

function* createDistrict(action: any): any {
    try {
        const response = yield call(districtService.createDistrict, action.payload);
        if (response.success) {

            yield put({ type: districtConstants.createNewDistrictSuccess, payload: response.resultObject });
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })
        }
        else {
            yield put({ type: districtConstants.createNewDistrictFailure, payload: response.errorMessage });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }

    } catch (error) {
        yield put({ type: districtConstants.createNewDistrictFailure, payload: error });
        yield put({ type: commonConstants.showSuccessMessage, payload: error })
    }
}

function* listDistrict(action: any): any {
    try {
        const response = yield call(districtService.listDistrict, action.payload);
        if (response.success) {
            yield put({ type: districtConstants.listDistrictSuccess, payload: response.resultObject });
        }
        else {
            yield put({ type: districtConstants.listDistrictFailure, payload: response.errorMessage });
        }

    } catch (error) {
        yield put({ type: districtConstants.listDistrictFailure, payload: error });
    }
}

function* listPublicDistrict(action:any) : any {
    try {
        const response = yield call(districtService.listPublicDistrict, action.payload);
        if (response.success) {
            yield put({ type: districtConstants.listPublicDistrictSuccess, payload: response.resultObject });
        }
        else {
            yield put({ type: districtConstants.listPublicDistrictFailure, payload: response.errorMessage });
        }
        
    } catch (error) {
        yield put({ type: districtConstants.listPublicDistrictFailure, payload: error }); 
    }
}

function* viewDistrict(action: any): any {
    try {
        const response = yield call(districtService.viewDistrict, action.payload)
        if (response.success) {
            yield put({ type: districtConstants.viewDistrictSuccess, payload: response.resultObject })
        } else {
            yield put({ type: districtConstants.viewDistrictFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: districtConstants.viewDistrictFailure, payload: error })
        yield put({ type: commonConstants.showErrorMessage, payload: error })
    }
}

function* editDistrict(action: any): any {
    try {
        const response = yield call(districtService.editDistrict, action.payload)
        if (response.success) {
            yield put({ type: districtConstants.editDistrictSuccess, payload: response.resultObject })
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })
        } else {
            yield put({ type: districtConstants.editDistrictFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: districtConstants.editDistrictFailure, payload: error })
        yield put({ type: commonConstants.showErrorMessage, payload: error })
    }
}
function * deleteDistrict(action:any):any{
    try{
        const response = yield call(districtService.deleteDistrict,action.payload)
        
        if(response.success){
            yield put({type:districtConstants.deleteDistrictSuccess,payload:response.resultObject})
            yield put({type:commonConstants.showSuccessMessage,payload:response.message})
        }else{
            yield put({type:districtConstants.deleteDistrictFailure,payload:response.errorMessage})
            yield put({type:commonConstants.showErrorMessage,payload:response.errorMessage})
        }
    }catch(error){
        yield put({type:districtConstants.deleteDistrictFailure,payload:error})
        yield put({type:commonConstants.showErrorMessage,payload:error})
    }
}
export const districtSaga = {
    createDistrict,
    listDistrict,
    listPublicDistrict,
    viewDistrict,
    editDistrict,
    deleteDistrict
}

