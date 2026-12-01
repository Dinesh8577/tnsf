import { call, put } from 'redux-saga/effects';
import { categoryService } from '../services/categoryService';
import { categoryConstants } from '../actions/constants/categoryConstant';
import { commonConstants } from '../actions/constants/commonConstant';

function* listCategory(action: any): any {
    try {
        const response = yield call(categoryService.listCategory, action.payload);
        if (response.success) {
            yield put({ type: categoryConstants.listCategorySuccess, payload: response.resultObject });
        }
        else {
            yield put({ type: categoryConstants.listCategoryFailure, payload: response.errorMessage });
        }

    } catch (error) {
        yield put({ type: categoryConstants.listCategoryFailure, payload: error });
    }
}

function* addCategory(action: any): any {
    try {
        const response = yield call(categoryService.addCategory, action.payload);
        if (response.success) {
            yield put({ type: categoryConstants.addCategorySuccess, payload: response.resultObject });
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })
        }
        else {
            yield put({ type: categoryConstants.addCategoryFailure, payload: response.errorMessage });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }

    } catch (error) {
        yield put({ type: categoryConstants.addCategoryFailure, payload: error });
    }
    
}
function* editCategory(action: any): any {
    try{
        const response = yield call(categoryService.editCategory, action.payload);
        if (response.success) {
            yield put({ type: categoryConstants.editCategorySuccess, payload: response.resultObject });
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })
        }
        else {
            yield put({ type: categoryConstants.editCategoryFailure, payload: response.errorMessage });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    }catch (error) {
        yield put({ type: categoryConstants.editCategoryFailure, payload: error });
    }
}

export const categorySaga = {
    listCategory,
    addCategory,
    editCategory
}


