import { authConstants } from "./constants/authConstant";

const userLoginRequest = (input: any) => {
    return { type: authConstants.userLoginRequest, payload: input }
}

const forgotPasswordRequest = (input: any) => {
    return { type: authConstants.forgotPasswordRequest, payload: input }
}

const verifyResetTokenRequest = (input: any) => {
    return { type: authConstants.verifyResetTokenRequest, payload: input }
}

const resendEmail = (input: any) => {
    return { type: authConstants.resendMailRequest, payload: input };
};

const resetPasswordRequest = (input: any) => {
    return { type: authConstants.resetPasswordRequest, payload: input }
}

const renewToken = (input: any) => {
    return { type: authConstants.renewTokenRequest, payload: input };
};

const memberRegistrationRequest = (input: any) => {
    return { type: authConstants.memberRegistrationRequest, payload: input };
};


export const authActions = {
    userLoginRequest,
    forgotPasswordRequest,
    verifyResetTokenRequest,
    resetPasswordRequest,
    renewToken,
    resendEmail,
    memberRegistrationRequest,
}