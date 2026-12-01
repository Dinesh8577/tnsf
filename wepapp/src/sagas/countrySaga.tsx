import { call, put } from 'redux-saga/effects';
import { countryService } from '../services/countryService';
import { countryConstants } from '../actions/constants/countryConstant';

function* listCountry(action: any): any {
    try {
        const response = yield call(countryService.listCountry, action.payload);
        if (response.success) {
            yield put({ type: countryConstants.listCountrySuccess, payload: response.resultObject });
        }
        else {
            yield put({ type: countryConstants.listCountryFailure, payload: response.errorMessage });
        }
    } catch (error) {
        yield put({ type: countryConstants.listCountryFailure, payload: error });
    }
}

export const countrySaga = {
    listCountry,
}