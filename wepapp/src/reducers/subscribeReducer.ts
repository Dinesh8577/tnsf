import { syncBuiltinESMExports } from "module"
import { subscribeConstant } from "../actions/constants/subscribeConstant"

export const listSubscribeReducer = (state = {}, action: any) => {
    switch (action.type) {
        case subscribeConstant.listSubscribeRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case subscribeConstant.listSubscribeSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                isListLoaded: true,
                list: action.payload
            }
        case subscribeConstant.listSubscribeFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state
    }
}

export const listGenerateSubscribeReducer = (state = {}, action: any) => {
    switch (action.type) {
        case subscribeConstant.generateListSubscribeRequest:
            return {
                ...state,
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case subscribeConstant.generateListSubscribeSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                isListLoaded: true,
                list: action.payload
            }
        case subscribeConstant.generateListSubscribeFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state
    }
}

export const createSubscribeReducer = (state = {}, action: any) => {
    switch (action.type) {
        case subscribeConstant.createSubscriptionRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case subscribeConstant.createSubscriptionSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                isCreated : true
            }
        case subscribeConstant.createSubscriptionFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state
    }
}

export const editSubscribeReducer = (state = {}, action: any) => {
    switch (action.type) {
        case subscribeConstant.editSubscriptionRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case subscribeConstant.editSubscriptionSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                isEdited : true
            }
        case subscribeConstant.editSubscriptionFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state
    }
}

export const viewSubscribeReducer = (state = {}, action: any) => {
    switch (action.type) {
        case subscribeConstant.viewSubscriptionRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case subscribeConstant.viewSubscriptionSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                isListed : true,
                list:action.payload
            }
        case subscribeConstant.viewSubscriptionFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true
            }
        default:
            return state
    }
}

export const deleteSubscription = (state = {}, action: any) => {
    switch (action.type) {
        case subscribeConstant.deleteSubscriptionRequest:
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case subscribeConstant.deleteSubscriptionSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
            }
        case subscribeConstant.deleteSubscriptionFailure:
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

export const updateSubscriptionStatus = (state = {}, action: any) =>{
    switch(action.type){
        case subscribeConstant.updateSubscriptionRequest:
            return{
                isLoading: true,
                isSuccess: false,
                isError: false
            }
        case subscribeConstant.updateSubscriptionSuccess:
            return{
                isLoading:false,
                isSuccess: true,
                isError: false,
            }
        case subscribeConstant.updateSubscriptionFailure:
            return{
                isLoading: false,
                isSuccess: false,
                isError: true,
                error:action.payload
            }
        default:
            return state;
    }
}


export const listSubscriptionStatusCountByDistrictReducer = (state = {}, action: any) =>{
    switch(action.type){
        case subscribeConstant.listSubscriptionStatusCountByDistrictRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isError:false
            }
        case subscribeConstant.listSubscriptionStatusCountByDistrictSuccess:
            return{
                isLoading:false,
                isSuccess: true,
                isError: false,
                isListLoaded: true,
                list: action.payload
            }
        case subscribeConstant.listSubscriptionStatusCountByDistrictFailure:
            return{
                isLoading: false,
                isSuccess: false,
                isError: true,
                error:action.payload
            }
        default:
            return state;
    }
}

export const listSubscriptionStatusByDistrictReducer = (state = {}, action:any)=>{
    switch(action.type){
        case subscribeConstant.listSubscriptionStatusByDistrictRequest:
            return {
                isLoading:true,
                isSuccess:false,
                isError:false
            }
        case subscribeConstant.listSubscriptionStatusByDistrictSuccess:
            return{
                isLoading:false,
                isSuccess: true,
                isError: false,
                isListLoaded: true,
                list: action.payload
            }
        case subscribeConstant.listSubscriptionStatusByDistrictFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                error:action.payload
            }
        default:
            return state;
    }
}


export const listSubscriptionStatusCountByStateReducer = (state = {}, action: any) =>{
    switch(action.type){
        case subscribeConstant.listSubscriptionStatusCountByStateRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isError:false
            }
            case subscribeConstant.listSubscriptionStatusCountByStateSuccess:
            return{
                isLoading:false,
                isSuccess: true,
                isError: false,
                isListLoaded: true,
                list: action.payload
            }
        case subscribeConstant.listSubscriptionStatusCountByStateFailure:
            return{
                isLoading: false,
                isSuccess: false,
                isError: true,
                error:action.payload
            }
        default:
            return state;
    }
}

export const listSubscriptionStatusByStateReducer = (state = {}, action:any)=>{
    switch(action.type){
        case subscribeConstant.listSubscriptionStatusByStateRequest:
            return {
                isLoading:true,
                isSuccess:false,
                isError:false
            }
        case subscribeConstant.listSubscriptionStatusByStateSuccess:
            return{
                isLoading:false,
                isSuccess: true,
                isError: false,
                isListLoaded: true,
                list: action.payload
            }
        case subscribeConstant.listSubscriptionStatusByStateFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                error:action.payload
            }
        default:
            return state;
    }
}

export const listSubscriptionActiveCountReducer = (state = {}, action: any) =>{
    switch(action.type){
        case subscribeConstant.listSubscriptionActiveCountRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isError:false
            }
            case subscribeConstant.listSubscriptionActiveCountSuccess:
            return{
                isLoading:false,
                isSuccess: true,
                isError: false,
                isListLoaded: true,
                list: action.payload
            }
        case subscribeConstant.listSubscriptionActiveCountFailure:
            return{
                isLoading: false,
                isSuccess: false,
                isError: true,
                error:action.payload
            }
        default:
            return state;
    }
}

export const listSubscriptionUpcomingExpireReducer = (state = {}, action: any) =>{
    switch(action.type){
        case subscribeConstant.listSubscriptionUpcomingExpireRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isError:false
            }
            case subscribeConstant.listSubscriptionUpcomingExpireSuccess:
            return{
                isLoading:false,
                isSuccess: true,
                isError: false,
                isListLoaded: true,
                list: action.payload
            }
        case subscribeConstant.listSubscriptionUpcomingExpireFailure:
            return{
                isLoading: false,
                isSuccess: false,
                isError: true,
                error:action.payload
            }
        default:
            return state;
    }
}

export const createBulkSubscriptionReducer = (state = {},action:any)=>{
    switch(action.type){
        case subscribeConstant.createBulkSubscriptionRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isError:false
            }
        case subscribeConstant.createBulkSubscriptionSuccess:
            return{
                isLoading:false,
                isSuccess:true,
                isError:false,
                list:action.payload
            }
        case subscribeConstant.createBulkSubscriptionFailure:
            return{
                isLoading:false,
                isSuccess:false,
                isError:true,
                list:action.payload
            }
        default:
            return state;
    }
}

export const getSubscriptionUserCountsWithTopic = (state = {}, action: any) => {
    switch(action.type){
        case subscribeConstant.listUserCountsWithSubscriptionTopicRequest: 
            return {
                isLoading: true,
                isSuccess: false,
                isError: false
            };
        case subscribeConstant.listUserCountsWithSubscriptionTopicSuccess:
            return {
                isLoading: false,
                isSuccess: true,
                isError: false,
                list: action.payload
            };
        case subscribeConstant.listUserCountsWithSubscriptionTopicFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                list: action.payload
            };
        default:
            return state;
    }
}

export const updateSubscriptionComplain = (state={},action:any,)=>{
    switch(action.type){
        case subscribeConstant.updateSubscriptionComplainRequest:
            return{
                isLoading:true,
                isSuccess:false,
                isError:false
            };
        case subscribeConstant.updateSubscriptionComplainSuccess:
            return{
                isLoading:false,
                isSuccess:true,
                data:action.payload,
                isError:false
            }
        case subscribeConstant.updateSubscriptionComplainFailure:
            return {
                isLoading: false,
                isSuccess: false,
                isError: true,
                list: action.payload
            };
        default:
            return state;
    }
}