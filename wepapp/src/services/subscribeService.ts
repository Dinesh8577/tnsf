import { axiosBase, errorHandler } from "./axios";
import { role } from '../actions/constants/common';

const getSubscribe = (state: any) => {
    return axiosBase.post("/subscription/listSubscribe", state)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const createSubscription = (input: any) => {
    return axiosBase.post("/subscription/createSubscription", input)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const editSubscription = (input: any) => {
    return axiosBase.put("/subscription/updateSubscription/" + input.id, input.state)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const viewSubscription = (input: any) => {
    return axiosBase.get("/subscription/viewSubscription/" + input)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const deleteSubscription = (id: any) => {
    return axiosBase.delete("/subscription/deleteSubscription/" + id)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const updateSubscriptionStatus = (id: any) => {
    return axiosBase.post("/subscription/updateSubscriptionStatus", id)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const getSubscriptionStatusCountByDistrict = (id: any) => {
    return axiosBase.post('/subscription/getSubscriptionStatusCountByDistrict', id)
        .then((Response) => Response.data)
        .catch((error) => errorHandler(error))
}

const getSubscriptionStatusByDistrict = (id: any) => {
    return axiosBase.post('/subscription/getSubscriptionStatusByDistrict', id)
        .then((Response) => Response.data)
        .catch((error) => errorHandler(error))
}

const getSubscriptionStatusCountByState = (input: any) => {
    return axiosBase.post('/subscription/getSubscriptionStatusCountByState', input)
        .then((Response) => Response.data)
        .catch((error) => errorHandler(error));
}
const getSubscriptionStatusByState = (input: any) => {
    return axiosBase.post('/subscription/getSubscriptionStatusByState', input)
        .then((Response) => Response.data)
        .catch((error) => errorHandler(error));
}

const getSubscriptionActionCount = (input: any, userRole: string) => {
    return axiosBase.post('/subscription/listExpiringSubscriptionCountByNextSixMonths', input)
        .then((Response) => Response.data)
        .catch((error) => errorHandler(error));
}

const getSubscriptionUpcomingExpire = (input: any, userRole: string) => {
    return axiosBase.post('/subscription/listExpiringSubscriptionDetailsByNextSixMonths', input)
        .then((Response) => Response.data)
        .catch((error) => errorHandler(error));
}

const createBulkSubscription = (input: any) => {
    return axiosBase.post('/subscription/bulkSubscribe', {bulkData:input})
    .then((Response) => Response.data)
    .catch((error) => errorHandler(error));
}

const getUsersCountByTopic = (input:any) => {
    return axiosBase.post("/subscription/get-topicwise-subscription-counts", input )
        .then((Response) => Response.data)
        .catch((error) => errorHandler(error));
}

const updateSubscriptionComplain=(input:any)=>{
    return axiosBase.post("/subscription/updateSubscriptionComplain",input)
    .then((Response) => Response.data)
    .catch((error) => errorHandler(error));
}


export const subscribeService = {
    getSubscribe,
    deleteSubscription,
    updateSubscriptionStatus,
    createSubscription,
    viewSubscription,
    editSubscription,
    getSubscriptionStatusByDistrict,
    getSubscriptionStatusCountByDistrict,
    getSubscriptionStatusCountByState,
    getSubscriptionStatusByState,
    getSubscriptionActionCount,
    getSubscriptionUpcomingExpire,
    createBulkSubscription,
    getUsersCountByTopic,
    updateSubscriptionComplain
}