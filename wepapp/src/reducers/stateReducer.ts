import { stateConstants } from "../actions/constants/stateConstant";

export const stateReducer = (state = {}, action: any) => {
    switch (action.type) {
        case stateConstants.createNewStateRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case stateConstants.createNewStateSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false
            }
        case stateConstants.createNewStateFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state
    }
}

export const listStateReducer = (state = {}, action: any) => {
    switch (action.type) {
        case stateConstants.listStateRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case stateConstants.listStateSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                isListLoaded: true,
                list: action.payload
            }
        case stateConstants.listStateFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state
    }
}

export const viewStateReducer = (state = {}, action: any) => {
    switch (action.type) {
        case stateConstants.viewStateRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case stateConstants.viewStateSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                viewState: action.payload
            }
        case stateConstants.viewStateFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state
    }
}

export const editStateReducer = (state = {}, action: any) => {
    switch (action.type) {
        case stateConstants.editStateRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case stateConstants.editStateSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
            }
        case stateConstants.editStateFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state;
    }
}

export const deleteStateReducer = (state={}, action:any)=>{
    switch(action.type){
        case stateConstants.editStateRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isError:false
            }
        case stateConstants.deleteStateSuccess:
            return {
                isLoading:false,
                isSuccess:true,
                isError:false,
            }
        case stateConstants.deleteStateFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state;
        
    }

}