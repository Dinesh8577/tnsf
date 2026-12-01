import { call, put } from 'redux-saga/effects'
import { stateConstants } from "../actions/constants/stateConstant";
import { stateServices } from '../services/stateService';
import { commonConstants } from '../actions/constants/commonConstant';

function* createState(action: any): any {
    try {
        const response = yield call(stateServices.createState, action.payload)
        if (response.success) {
            yield put({ type: stateConstants.createNewStateSuccess, payload: response.resultObject })
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })
        } else {
            yield put({ type: stateConstants.createNewStateFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: stateConstants.createNewStateFailure, payload: error })
    }
}

function* listState(action: any): any {
    try {
        const response = yield call(stateServices.listState, action.payload)
        if (response.success) {
            yield put({ type: stateConstants.listStateSuccess, payload: response.resultObject })
        } else {
            yield put({ type: stateConstants.createNewStateFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: stateConstants.createNewStateFailure, payload: error })
    }
}

function* viewState(action: any): any {
    try {
        const response = yield call(stateServices.viewState, action.payload)
        if (response.success) {
            yield put({ type: stateConstants.viewStateSuccess, payload: response.resultObject })
        } else {
            yield put({ type: stateConstants.viewStateFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: stateConstants.viewStateFailure, payload: error })
        yield put({ type: commonConstants.showErrorMessage, payload: error })
    }
}

function* editState(action: any): any {
    try {
        const response = yield call(stateServices.editState, action.payload)
        if (response.success) {
            yield put({ type: stateConstants.editStateSuccess, payload: response.resultObject })
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })
        } else {
            yield put({ type: stateConstants.editStateFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: stateConstants.editStateFailure, payload: error })
        yield put({ type: commonConstants.showErrorMessage, payload: error })
    }
}

function * deleteState(action:any):any{
    try {
        const response = yield call(stateServices.deleteState, action.payload)
        if(response.success){
            yield put({type:stateConstants.deleteStateSuccess,payload:response.resultObject})
            yield put({type:commonConstants.showSuccessMessage,payload:response.message})
        }else{
            yield put({type:stateConstants.deleteStateFailure,payload:response.errorMessage})
            yield put({type:commonConstants.showErrorMessage,payload:response.errorMessage})
        }
    } catch (error) {
        yield put({type:stateConstants.deleteStateFailure,payload:error})
        yield put({type:commonConstants.showErrorMessage,payload:error})
    }
}


export const stateSaga = {
    createState,
    listState,
    viewState,
    editState,
    deleteState
}