import { axiosBase, errorHandler } from "./axios";

const createDistrict = (state: any) => {
    return axiosBase.post("/district/createDistrict", state)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const listDistrict = (input: any) => {
    return axiosBase.get(`/district/listDistrict`,{  params: { tenantId: input.tenantId, ...(input.stateId && { stateId: input.stateId })}})
        .then((response) => response.data)
        .catch((error) => errorHandler(error));
};

const listPublicDistrict = (tenantId:any) => {
    return axiosBase.get(`/district/publicListDistrict`, { params: { ...tenantId }})
         .then((response) => response.data)
         .catch((error) => errorHandler(error))
}

const viewDistrict = (id: any) => {
    return axiosBase.get("/district/viewDistrict/" + id)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const editDistrict = (state: any) => {
    return axiosBase.put("/district/updateDistrict/" + state.id, state.state)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}
const deleteDistrict = (districtId:string)=>{
    return axiosBase.delete(`/district/deleteDistrict/${districtId}`)
        .then((response)=>response.data)
        .catch((error)=>errorHandler(error));
}

export const districtService = {
    createDistrict,
    listDistrict,
    listPublicDistrict,
    viewDistrict,
    editDistrict,
    deleteDistrict,
}