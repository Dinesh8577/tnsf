import { districtConstants } from "../actions/constants/districtConstant";

export const createDistrictReducer = (state = {}, action: any) => {
    switch (action.type) {
        case districtConstants.createNewDistrictRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case districtConstants.createNewDistrictSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
            }
        case districtConstants.createNewDistrictFailure:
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

export const listDistrictReducer = (state = {}, action: any) => {
    switch (action.type) {
        case districtConstants.listDistrictRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case districtConstants.listDistrictSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                districtList: action.payload  
            }
        case districtConstants.listDistrictFailure:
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

export const listPublicDistrictReducer = (state = {}, action: any) => {
    switch (action.type) {
        case districtConstants.lisPublicDistrictRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case districtConstants.listPublicDistrictSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                districtList: action.payload  
            }
        case districtConstants.listPublicDistrictFailure:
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

export const viewDistrictReducer = (state = {}, action: any) => {
    switch (action.type) {
        case districtConstants.viewDistrictRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case districtConstants.viewDistrictSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                viewDistrict: action.payload
            }
        case districtConstants.viewDistrictFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state
    }
}

export const editDistrictReducer = (state = {}, action: any) => {
    switch (action.type) {
        case districtConstants.editDistrictRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case districtConstants.editDistrictSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
            }
        case districtConstants.editDistrictSuccess:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state
    }
}

export const deleteDistrictReducer =(state={},action:any)=>{
    switch(action.type){
        case districtConstants.deleteDistrictRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isError:false,
            }
        case districtConstants.deleteDistrictSuccess:
            return {
                isLoading:false,
                isSuccess:true,
                isError:false
            }
        case districtConstants.deleteDistrictFailure:
            return{
                isLoading:false,
                isSuccess:false,
                isError:true
            }
        default:
            return state;
    }
}