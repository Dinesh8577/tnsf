import { call, put } from 'redux-saga/effects';
import { authService } from '../services/authService';
import { authConstants } from '../actions/constants/authConstant';
import { commonConstants } from '../actions/constants/commonConstant';

function* userLogin(action: any): any {
    try {
        const response = yield call(authService.userLogin, action.payload);
        if (response.success) {

            yield put({ type: authConstants.userLoginSuccess, payload: response.resultObject });
        }
        else {
            yield put({ type: authConstants.userLoginFailure, payload: response.errorMessage });
        }

    } catch (error) {
        yield put({ type: authConstants.userLoginFailure, payload: error });
    }
}

function* forgotPassword(action: any): any {
    try {
        const response = yield call(authService.forgotPassword, action.payload);
        if (response.success)
            yield put({ type: authConstants.forgotPasswordSuccess, payload: response.resultObject });
        else
            yield put({ type: authConstants.forgotPasswordFailure, payload: response.errorMessage });
    } catch (error) {
        yield put({ type: authConstants.forgotPasswordFailure, payload: error });
    }
}

function* resendEmail(request: any): any {
    try {
        const response = yield call(authService.forgotPassword, request.payload);
        if (response.success) {
            yield put({ type: authConstants.resendMailSuccess, payload: response.resultObject });
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message });
        }
        else {
            yield put({
                type: authConstants.resendMailFailure, payload: response.errorMessage
            });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage });
        }
    } catch (error) {
        yield put({ type: authConstants.resendMailFailure, payload: error });
        yield put({ type: commonConstants.showErrorMessage, payload: error });

    }
}

function* verifyResetToken(action: any): any {
    try {
        const response = yield call(authService.verifyResetToken, action.payload);
        if (response.success)
            yield put({ type: authConstants.verifyResetTokenSuccess, payload: response.resultObject });
        else
            yield put({ type: authConstants.verifyResetTokenFailure, payload: response.errorMessage });
    } catch (error) {
        yield put({ type: authConstants.verifyResetTokenFailure, payload: error });
    }
}

function* resetPassword(action: any): any {
    try {
        const response = yield call(authService.resetPassword, action.payload);
        if (response.success)
            yield put({ type: authConstants.resetPasswordSuccess, payload: response.resultObject });
        else
            yield put({ type: authConstants.resetPasswordFailure, payload: response.errorMessage });
    } catch (error) {
        yield put({ type: authConstants.resetPasswordFailure, payload: error });
    }
}

function* renewToken(action: any): any {
    try {
        const response = yield call(authService.renewToken, action.payload);
        if (response.success) {
            yield put({ type: authConstants.renewTokenSuccess, payload: response.resultObject });
            yield put({ type: authConstants.userLoginSuccess, payload: response.resultObject });
            sessionStorage.setItem('AUTHDATA', JSON.stringify(response.resultObject));
        }
        else
            yield put({ type: authConstants.renewTokenFailure, payload: response.errorMessage });
    } catch (error) {
        yield put({ type: authConstants.renewTokenFailure, payload: error });
    }
}

function* memberRegistration(action: any): any {
    try {
        const response = yield call(authService.memberRegistration, action.payload);
        if (response.success) {
            yield put({ type: authConstants.memberRegistrationSuccess, payload: response.resultObject });
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })
        }
        else {
            yield put({ type: authConstants.memberRegistrationFailure, payload: response.errorMessage });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }

    } catch (error) {
        yield put({ type: authConstants.memberRegistrationFailure, payload: error });
        yield put({ type: commonConstants.showErrorMessage, payload: error })
    }
}

export const authSaga = {
    userLogin,
    forgotPassword,
    verifyResetToken,
    resetPassword,
    renewToken,
    memberRegistration,
    resendEmail,
}

