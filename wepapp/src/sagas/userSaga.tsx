import { call, put, select } from 'redux-saga/effects';
import { userConstants } from '../actions/constants/userConstant';
import { userService } from '../services/userService';
import { commonConstants } from '../actions/constants/commonConstant';

function* createStateUser(action: any): any {
    try {
        const response = yield call(userService.createUser, action.payload)
        if (response.success) {
            yield put({ type: userConstants.createUserSuccess, payload: response.resultObject })
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message });

            if (action.meta?.onSuccess) {
                action.meta.onSuccess();
            }
        } else {
            yield put({ type: userConstants.createUserFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: userConstants.createUserFailure, payload: error })
        yield put({ type: commonConstants.showErrorMessage, payload: error })
    }
}

function* getRole(action: any): any {
    try {
        const response = yield call(userService.getRole, action.payload)
        if (response.success) {
            yield put({ type: userConstants.getRoleSuccess, payload: response.resultObject })
        } else {
            yield put({ type: userConstants.getRoleFailure, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: userConstants.getRoleFailure, payload: error })
    }
}

function* listUsers(action: any): any {
    try {
        const response = yield call(userService.listUsers, action.payload);
         if (response.success) {
            yield put({ type: userConstants.getUsersListSuccess, payload: response.resultObject })
        } else {
            yield put({ type: userConstants.getUsersListFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: userConstants.getUsersListFailure, payload: error })
    }
}

function* listGenerateUser(action: any): any {
    try {
        const cachedData = yield select((state) => state.listGenerateUserReducer)
        if(cachedData.list && Array.isArray(cachedData.list) && cachedData.list.length !== 0){
            yield put({ type: userConstants.generateUserListSuccess, payload: cachedData.list})
            return
        }
        
        const response = yield call(userService.listUsers, action.payload);
         if (response.success) {

            yield put({ type: userConstants.generateUserListSuccess, payload: response.resultObject })
        } else {
            yield put({ type: userConstants.generateUserListFailure, payload: response.errorMessage })
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: userConstants.generateUserListFailure, payload: error })
    }
}
function* updateUser(action:any):any{
    try {
        const response = yield call(userService.updateUser, action.payload);
        if(response.success){
            yield put({type:userConstants.updateUserSuccess, payload:response.resultObject})
            yield put({type:commonConstants.showSuccessMessage, payload:response.message})

            if (action.meta?.onSuccess) {
              action.meta.onSuccess();
            }
        }else{
            yield put({type:userConstants.updateUserFailure, payload:response.errorMessage})
            yield put({type:commonConstants.showErrorMessage, payload:response.errorMessage})
        }
    } catch (error) {
        yield put({type:userConstants.updateUserFailure, payload:error})
        yield put({type:commonConstants.showErrorMessage, payload:error})
    }

}

function* profileUpload(action: any): any {
    try {
        const response = yield call(userService.profileUpload, action.payload);
        if (response.success) {
            yield put({ type: userConstants.profileIconUploadSuccess, payload: response.resultObject });
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })
        }
        else {
            yield put({ type: userConstants.profileIconUploadFailure, payload: response.errorMessage });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage })
        }

    } catch (error) {
        yield put({ type: userConstants.profileIconUploadFailure, payload: error });
        yield put({ type: commonConstants.showErrorMessage, payload: error })
    }
}

function* getProfile(action: any): any {
    try {
        const response = yield call(userService.getProfile)
        if (response.success) {
            yield put({ type: userConstants.getProfileSuccess, payload: response.resultObject })
        } else {
            yield put({ type: userConstants.getProfileFailure, payload: response.errorMessage })
        }
    } catch (error) {
        yield put({ type: userConstants.getProfileFailure, payload: error })
    }
}

function* deleteUser(action:any):any{
    try {
        const response = yield call(userService.deleteUser, action.payload);
        if(response.success){
            yield put({type:userConstants.deleteUserSuccess, payload:response.resultObject.user})
            yield put({type:commonConstants.showSuccessMessage, payload:response.message})
        }else{
            yield put({type:userConstants.deleteUserFailure, payload:response.errorMessage})
            yield put({type:commonConstants.showErrorMessage, payload:response.errorMessage})
        }
    } catch (error) {
        yield put({type:userConstants.deleteUserFailure, payload:error})
        yield put({type:commonConstants.showErrorMessage, payload:error})
    }

}

function* updatePassword(request: any): any {
    try {
        const response = yield call(userService.updatePassword, request.input);
        if (response.success) {
            yield put({ type: userConstants.updatePasswordSuccess, payload: response.resultObject});
            yield put({ type: commonConstants.showSuccessMessage, payload: response.resultObject?.message });
        }
        else {
            yield put({ type: userConstants.updatePasswordFailure, payload: response.errorMessage });
            yield put({ type: commonConstants.showErrorMessage, payload: response.errorMessage });
        }
    } catch (error) {
        yield put({ type: userConstants.updatePasswordFailure, payload: error });
        yield put({ type: commonConstants.showErrorMessage, payload: error });
    }
}
function * listMembers(action:any):any{
    try{
        const response = yield call(userService.getMemberList,action.payload);
        if(response.success){
            yield put({type:userConstants.getMemberListSuccess,payload:response.resultObject});

        }else{
            yield put({type:userConstants.getMemberListFailure,payload:response.errorMessage});
            yield put({type:commonConstants.showErrorMessage,payload:response.errorMessage})
        }
    }catch(error){
        yield put({type:userConstants.getMemberListFailure,payload:error});
        yield put({type:commonConstants.showErrorMessage,payload:error})
    }
}  

function * updateProfile(action:any):any{
    try{
        const response = yield call(userService.updateProfile,action.payload);
        if(response.success){
            yield put({type:userConstants.profileIconUploadSuccess,payload:response.resultObject});
            yield put({ type: commonConstants.showSuccessMessage, payload: response.message })

        }else{
            yield put({type:userConstants.profileUpdateFailure,payload:response.errorMessage});
            yield put({type:commonConstants.showErrorMessage,payload:response.errorMessage})
        }
    }catch(error){
        yield put({type:userConstants.profileUpdateFailure,payload:error});
        yield put({type:commonConstants.showErrorMessage,payload:error})
    }
}  




export const userSaga = {
    createStateUser,
    getRole,
    listUsers,
    profileUpload,
    updateUser,
    getProfile,
    deleteUser,
    updatePassword,
    listGenerateUser,
    listMembers,
    updateProfile
};
