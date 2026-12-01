import { axiosBase, errorHandler } from "./axios";


const membership = (input: any) => {
  return axiosBase.post("/membership/createMembership", input)
  .then((response) => response.data)
  .catch((error) => errorHandler(error));
}

const getMemberShipList = (input:any) => {
  return axiosBase.post(`/membership/memberShipList`,input)
  .then((response) => response.data)
  .catch((error) => errorHandler(error));
};

const updateMemberShipPaymentStatus = (input:any)=>{
  return axiosBase.put(`/membership/updateMemberShipPaymentStatus/${input.id}`,input.data)
  .then((response)=>response.data)
  .catch((error)=>errorHandler(error))
}

const getPendingPaymentMembership=(input:any)=>{
  return axiosBase.get(`/membership/getPendingPaymentMembership`, {params:{mobileNumber:input.mobileNumber}})
  .then(response=>response.data)
  .catch(error=>errorHandler(error))
}

const getMembershipStatusCountByDistrict = (data:any) => {
  return axiosBase.post("/membership/getMembershipCountWithDistrict", data)
  .then((response) => response.data)
  .catch((error) => errorHandler(error))
}

const getMembershipStatusListByType = (data:any) => {
  return axiosBase.post("/membership/getMembershipListWithFilterType",data)
  .then((response) => response.data)
  .catch((error) => errorHandler(error))
}

const updateMembershipStatus = (input:any) => {
  return axiosBase.put(`/membership/updateMembershipStatus/${input.id}`, input.data)
  .then((response) => response.data)
  .catch((error) => errorHandler(error))
}

export const membershipService = {
  membership,
  getMemberShipList,
  updateMemberShipPaymentStatus,
  getPendingPaymentMembership,
  getMembershipStatusCountByDistrict,
  getMembershipStatusListByType,
  updateMembershipStatus
}

