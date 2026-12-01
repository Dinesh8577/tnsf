import { call, put } from "redux-saga/effects";
import { paymentConstant } from "../actions/constants/paymentsConstant";
import { paymentService } from "../services/paymentService";


function * createOrder(action:any):any{
    try {
        const response = yield call(paymentService.createOrder,action.payload);        
        if(response.success){
            yield put({type:paymentConstant.createOrderSuccess,payload:response.resultObject});
        }
        else{
            yield put({type:paymentConstant.createOrderSuccess,payload:response.errorMessage});
        }
    } catch (error) {
        yield put({type:paymentConstant.createOrderSuccess,payload:error});
    }
}

function * paymentCapture(action:any):any{
    try {
        const response = yield call(paymentService.paymentCapture,action.payload);
        if(response.success){
            yield put({type:paymentConstant.paymentCaptureSuccess,payload:response.resultObject});
        }
        else{
            yield put({type:paymentConstant.paymentCaptureFailure,payload:response.errorMessage});
        }
    } catch (error) {
        yield put({type:paymentConstant.paymentCaptureFailure,payload:error});
    }
}

export const paymentSaga = {
    createOrder,
    paymentCapture
}