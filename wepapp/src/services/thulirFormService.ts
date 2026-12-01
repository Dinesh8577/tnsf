import { axiosBase, errorHandler } from "./axios";

const thulirFormCreate = (input: any) => {
    return  axiosBase.post("/thulir/thulirFormCreate", input)
    .then((response) => response.data)
    .catch((error) => errorHandler(error));
  }
  
const updateThulirFormPaymentStatus =  (input: any) => {
    return  axiosBase.put(`/thulir/updateThulirFormPaymentStatus/${input.id}`, input.data)
    .then((response) => response.data)
    .catch((error) => errorHandler(error));
  }

const getThulirFormMembersList = (input:any)=>{
  return axiosBase.post('/thulir/getThulirMembersList', input)
  .then((response) => response.data)
  .catch((error) => errorHandler(error));
}

const getPendingPaymentThulirMember = (input:any)=>{
  return axiosBase.get('/thulir/getPendingPaymentsThulirMember',{params:{email:input.email}})
  .then((response)=>response.data)
  .catch((error)=>errorHandler(error));
}

const getThulirMembersCountByStatus = (input:any)=>{
  return axiosBase.post('/thulir/getThulirMembersCountByStatus',input)
  .then((response)=>response.data)
  .catch((error)=>errorHandler(error));
}

const getThulirMembersDetailsByStatus = (input:any)=>{
  return axiosBase.post('/thulir/getThulirMembersDetailsByStatus',input)
  .then((response)=>response.data)
  .catch((error)=>errorHandler(error));
}

const updateThulirMemberStatus =  (input: any) => {
    return  axiosBase.post(`/thulir/updateThulirMemberStatus/`, input)
    .then((response) => response.data)
    .catch((error) => errorHandler(error));
  }
export const thulirFormService = {
    thulirFormCreate,
    updateThulirFormPaymentStatus,
    getThulirFormMembersList,
    getPendingPaymentThulirMember,
    updateThulirMemberStatus,
    getThulirMembersCountByStatus,
    getThulirMembersDetailsByStatus
}