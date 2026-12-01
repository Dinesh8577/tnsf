import { productConstants } from "../actions/constants/productConstant";

export const listProductReducer = (state = {}, action: any) => {
    switch (action.type) {
        case productConstants.listProductRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case productConstants.listProductSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                list: action.payload,
                isListed:true
            }
        case productConstants.listProductFailure:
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

export const getProduct = (state = {}, action: any) => {
    switch (action.type) {
        case productConstants.productGetRequest:
            return {
                ...state,
                isLoading: true,
                isSuccess: false,
                isError: false,
            }
        case productConstants.productGetSuccess:
            return {
                ...state,
                isLoading: false,
                isSuccess: true,
                isError: false,
                isListLoaded: true,
                list: action.payload
            }
        case productConstants.productGetFailure:
            return {
                ...state,
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state
    }
}

export const createSubscriptionModeReducer = (state = {}, action: any) => {
    switch (action.type) {
        case productConstants.createSubscriptionModeRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case productConstants.createSubscriptionModeSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                list: action.payload
            }
        case productConstants.createSubscriptionModeFailure:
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
