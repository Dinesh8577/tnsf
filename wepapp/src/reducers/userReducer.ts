import { userConstants } from "../actions/constants/userConstant"

export const createUser = (state = {}, action: any) => {
    switch (action.type) {
        case userConstants.createUserRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case userConstants.createUserSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
            }
        case userConstants.createUserFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }
}

export const getRole = (state = {}, action: any) => {
    switch (action.type) {
        case userConstants.getRoleRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case userConstants.getRoleSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                roles: action.payload
            }
        case userConstants.getRoleFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }
}

export const usersList = (state = {}, action: any) => {
    switch (action.type) {
        case userConstants.getUsersListRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case userConstants.getUsersListSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                isUsersListLoaded: true,
                usersList: action.payload
            }
        case userConstants.getUsersListFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }
}

export const profileUpload = (state = {}, action: any) => {
    switch (action.type) {
        case userConstants.profileIconUploadRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case userConstants.profileIconUploadSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isRegistered: true,
                imgUpload: action.payload
            }
        case userConstants.profileIconUploadFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }
}


export const updateUser = (state = {}, action: any) => {
    switch (action.type) {
        case userConstants.updateUserRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case userConstants.updateUserSuccess:
            return{
                isLoading: false,
                isSuccess: true,
                isError: false,
                updatedUser: action.payload,
            }
        case userConstants.updateUserFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }
}

export const getProfile = (state = {}, action: any) => {
    switch (action.type) {
        case userConstants.getProfileRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case userConstants.getProfileSuccess:
            return{
                isLoading: false,
                isSuccess: true,
                isError: false,
                profileData: action.payload,
            }
        case userConstants.getProfileFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }
}

export const deleteUser = (state = {}, action: any) => {
    switch (action.type) {
        case userConstants.deleteUserRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case userConstants.deleteUserSuccess:
            return{
                isLoading: false,
                isSuccess: true,
                isError: false,
                deleteUser: action.payload,
            }
        case userConstants.deleteUserFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }
}

export const listGenerateUserReducer = (state = {}, action: any) => {
    switch (action.type) {
        case userConstants.generateUserListRequest:
            return {
                ...state,
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case userConstants.generateUserListSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                isListLoaded: true,
                list: action.payload
            }
        case userConstants.generateUserListFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state;
    }
}

export const updatePassword = (state = {}, action: any) => {
    switch (action.type) {
        case userConstants.updatePasswordRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case userConstants.updatePasswordSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                updatePassword: action.payload,
            }
        case userConstants.updatePasswordFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
            default:
                return state;
        }
    
    }
export const listMembers = (state = {},action:any)=>{
    switch(action.type){
        case userConstants.getMemberListRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isError:false,
            }
        case userConstants.getMemberListSuccess:
            return{
                isLoading:false,
                isSuccess:true,
                isError:false,
                list:action.payload,
                isListLoaded:true,
            }
        case userConstants.getMemberListFailure:
            return{
                isLoading:false,
                isSuccess:false,
                isError:true,
            }
        default:
            return state;
    }
}

export const updateProfile = (state = {},action:any)=>{
    switch(action.type){
        case userConstants.profileUpdateRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isError:false,
            }
        case userConstants.profileIconUploadSuccess:
            return{
                isLoading:false,
                isSuccess:true,
                isError:false,
                update:action.payload,
                isListLoaded:true,
            }
        case userConstants.profileUpdateFailure:
            return{
                isLoading:false,
                isSuccess:false,
                isError:true,
            }
        default:
            return state;
    }
}