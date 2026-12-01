import { subscribeConstant } from "./constants/subscribeConstant";


const getSubscribeRequest = (state: any) => {
    return ({ type: subscribeConstant.listSubscribeRequest, payload: state });
}

const getGenerateSubscribeRequest = (state: any) => {
    return ({ type: subscribeConstant.generateListSubscribeRequest, payload: state });
}

const deleteSubscriptionRequest = (input: any) => {
    return ({ type: subscribeConstant.deleteSubscriptionRequest, payload: input });
}

const createSubscriptionRequest = (state: any) => {
    return ({ type: subscribeConstant.createSubscriptionRequest, payload: state });
}

const updateSubscriptionRequest = (state: any) => {
    return ({type: subscribeConstant.updateSubscriptionRequest, payload: state});
}

const editSubscriptionRequest = (state: any,id:any) => {
    return ({ type: subscribeConstant.editSubscriptionRequest, payload: {state:state,id:id} });
}

const viewSubscriptionRequest = (state: any) => {
    return ({ type: subscribeConstant.viewSubscriptionRequest, payload: state });
}

const getSubscriptionStatusCountByDistrictRequest = (state:any)=>{
    return ({type: subscribeConstant.listSubscriptionStatusCountByDistrictRequest, payload: state});
}
const getSubscriptionStatusByDistrictRequest = (state:any)=>{
    return ({type: subscribeConstant.listSubscriptionStatusByDistrictRequest, payload: state});
}
const getSubscriptionStatusCountByStateRequest = (state:any)=>{
    return ({type: subscribeConstant.listSubscriptionStatusCountByStateRequest, payload: state});
}
const getSubscriptionStatusByStateRequest = (state:any)=>{
    return ({type: subscribeConstant.listSubscriptionStatusByStateRequest, payload: state});
}

const getSubscriptionActionCountRequest = (state:any,role:string)=>{
    return ({type: subscribeConstant.listSubscriptionActiveCountRequest, payload: state,role});
}

const getSubscriptionUpcomingExpireRequest = (state:any,role:string)=>{
    return ({type: subscribeConstant.listSubscriptionUpcomingExpireRequest, payload: state,role});
}

const createBulkSubscriptionRequest = (state:any)=>{
    return {type: subscribeConstant.createBulkSubscriptionRequest, payload: state}
}

const getSubscriptionUserCountsByTopic = ( state : any ) => {
    return { type: subscribeConstant.listUserCountsWithSubscriptionTopicRequest, payload: state }
}

const updateSubscriptionComplain = (state:any)=>{
    return {type:subscribeConstant.updateSubscriptionComplainRequest,payload:state};
}

export const subscribeAction = {
    getSubscribeRequest,
    getGenerateSubscribeRequest,
    deleteSubscriptionRequest,
    createSubscriptionRequest,
    updateSubscriptionRequest,
    viewSubscriptionRequest,
    editSubscriptionRequest,
    getSubscriptionStatusCountByDistrictRequest,
    getSubscriptionStatusByDistrictRequest,
    getSubscriptionStatusCountByStateRequest,
    getSubscriptionStatusByStateRequest,
    getSubscriptionActionCountRequest,
    getSubscriptionUpcomingExpireRequest,
    createBulkSubscriptionRequest,
    getSubscriptionUserCountsByTopic,
    updateSubscriptionComplain
}