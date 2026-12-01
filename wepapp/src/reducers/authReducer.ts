import { authConstants } from "../actions/constants/authConstant";


let user = sessionStorage.getItem('AUTHDATA');
const initialState = user ? { isLoggedIn: true, isLoading: false, authData: JSON.parse(user) } : { isLoggedIn: false, isLoading: false, authData: null };


export const authReducer = (state = initialState, action: any) => {
    switch (action.type) {
        case authConstants.userLoginRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isLoggedIn: false,
                isError: false
            }
        case authConstants.userLoginSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isLoggedIn: true,
                isError: false,
                authData: action.payload
            }
        case authConstants.userLoginFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isLoggedIn: false,
                isError: true,
                error: action.payload
            }
        default:
            return state;
    }
}

export const forgotPassword = (state = {}, action: any) => {
    switch (action.type) {
        case authConstants.forgotPasswordRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case authConstants.forgotPasswordSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                forgotData: action.payload
            }
        case authConstants.forgotPasswordFailure:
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

export const resendEmail = (state = {}, action: any) => {
    switch (action.type) {
      case authConstants.resendMailRequest:
        return {
          isLoading: true,
          isSuccess: false,
          isError: false,
        };
      case authConstants.resendMailSuccess:
        return {
          isLoading: false,
          isSuccess: true,
          isError: false,
          isResend: true,
        };
      case authConstants.resendMailFailure:
        return {
          isLoading: false,
          isSuccess: false,
          isError: true,
          response: action.payload,
        };
      default:
        return state;
    }
  };

export const verifyResetToken = (state = {}, action: any) => {
    switch (action.type) {
        case authConstants.verifyResetTokenRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case authConstants.verifyResetTokenSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                verifyToken: action.payload
            }
        case authConstants.verifyResetTokenFailure:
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

export const resetPassword = (state = {}, action: any) => {
    switch (action.type) {
        case authConstants.resetPasswordRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case authConstants.resetPasswordSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                resetStatus: action.payload
            }
        case authConstants.resetPasswordFailure:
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

export const renewToken = (state = {}, action: any) => {
    switch (action.type) {
        case authConstants.renewTokenRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false,
            };
        case authConstants.renewTokenSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                isTokenRenewed: true,
                renewToken: action.payload,
            };
        case authConstants.renewTokenFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isTokenInvalid: true,
                isError: true,
                renewTokenMessage: action.payload,
            };
        default:
            return state;
    }
};

export const memberRegistration = (state = {}, action: any) => {
    switch (action.type) {
        case authConstants.memberRegistrationRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case authConstants.memberRegistrationSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isRegistered: true,
                authData: action.payload
            }
        case authConstants.memberRegistrationFailure:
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



