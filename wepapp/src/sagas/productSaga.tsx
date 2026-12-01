import { call, put } from 'redux-saga/effects';
import { productService } from '../services/productService';
import { productConstants } from '../actions/constants/productConstant';
import { commonConstants } from '../actions/constants/commonConstant';

function* listProduct(action: any): any {
    try {
        const response = yield call(productService.listCategory, action.payload);
        if (response.success) {
            yield put({ type: productConstants.listProductSuccess, payload: response.resultObject });
        }
        else {
            yield put({ type: productConstants.listProductFailure, payload: response.errorMessage });
        }

    } catch (error) {
        yield put({ type: productConstants.listProductFailure, payload: error });
    }
}

function* getProduct():any {
    try {
        const response = yield call(productService.listProducts);
        if (response) {
            yield put({ type: productConstants.productGetSuccess, payload: response});
        }
        else {
            yield put({ type: productConstants.productGetFailure, payload: response.errorMessage });
        }

    } catch (error) {
        yield put({ type: productConstants.productGetFailure, payload: error });
    }
}

function* createSubscriptionMode(action: any): any {
    try {
        const response = yield call(productService.createSubscriptionMode, action.payload);
        if (response.success) {
            yield put({ type: productConstants.createSubscriptionModeSuccess, payload: response.resultObject });
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })

        }
        else {
            yield put({ type: productConstants.createSubscriptionModeFailure, payload: response.errorMessage });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }

    } catch (error) {
        yield put({ type: productConstants.createSubscriptionModeFailure, payload: error });
    }
}

export const productSaga = {
    listProduct,getProduct,createSubscriptionMode
}


