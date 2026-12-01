import { categoryConstants } from "../actions/constants/categoryConstant";

export const listCategoryReducer = (state = {}, action: any) => {
    switch (action.type) {
        case categoryConstants.listCategoryRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case categoryConstants.listCategorySuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                list: action.payload
            }
        case categoryConstants.listCategoryFailure:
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

export const addCategoryReducer = (state = {}, action: any) => {
    switch (action.type) {
        case categoryConstants.addCategoryRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case categoryConstants.addCategorySuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                category: action.payload
            }
        case categoryConstants.addCategoryFailure:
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

export const editCategoryReducer = (state = {}, action: any) => {
    switch (action.type) {
        case categoryConstants.editCategoryRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case categoryConstants.editCategorySuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                category: action.payload
            }
        case categoryConstants.editCategoryFailure:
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


