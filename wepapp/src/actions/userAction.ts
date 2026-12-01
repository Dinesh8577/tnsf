import { userConstants } from "./constants/userConstant";

const createUserRequest = (input: any,onSuccess?: () => void) => {
    return ({ type: userConstants.createUserRequest, payload: input , meta: {onSuccess} })
}

const getRoleRequest = () => {
    return ({ type: userConstants.getRoleRequest })
}

const getUsersListRequest =(input:any) =>{
    return ({ type: userConstants.getUsersListRequest, payload: input })
}

const profileIconUploadRequest = (input: any) => {
    return { type: userConstants.profileIconUploadRequest, payload: input };
};

const updateUserRequest = (input: any,onSuccess?:() => void) => {
    return ({ type: userConstants.updateUserRequest, payload: input, meta: { onSuccess } });
}

const getProfileRequest = () => {
    return{type :userConstants.getProfileRequest}
}

const deleteUserRequest = (input:any) => {
    return{type :userConstants.deleteUserRequest,payload:input}
}

const getGenerateUserRequest = (state: any) => {
    return ({ type: userConstants.generateUserListRequest, payload: state });
}

const updatePassword = (request: any) => {
    return { type: userConstants.updatePasswordRequest, input: request };
  };

const getMemberListRequest = (input: any) => {
    return ({ type: userConstants.getMemberListRequest, payload: input });
};

const profileUpdateRequest = (input: any) => {
    return ({ type: userConstants.profileUpdateRequest, payload: input });
}

export const userActions = {
    createUserRequest,
    getRoleRequest,
    getUsersListRequest,
    profileIconUploadRequest,
    updateUserRequest,
    getProfileRequest,
    deleteUserRequest,
    updatePassword,
    getGenerateUserRequest,
    getMemberListRequest,
    profileUpdateRequest
}