import { districtConstants } from "./constants/districtConstant";

const createNewDistrictRequest = (state: any) => {
    return { type: districtConstants.createNewDistrictRequest, payload: state }
}

const listDistrictRequest = (tenantId: any,stateId?: any) => {
    return { type: districtConstants.listDistrictRequest, payload: { tenantId, stateId } }
}

const listPublicDistrictRequest = (tenantId:any) => {
    return { type: districtConstants.lisPublicDistrictRequest, payload: { tenantId }}
}

const viewDistrictRequest = (state: any) => {
    return ({ type: districtConstants.viewDistrictRequest, payload: state })
}

const editDistrictRequest = (id: any, state: any) => {
    return ({ type: districtConstants.editDistrictRequest, payload: { id, state } })
}

const deleteDistrictRequest = (id:string)=>{
    return({type:districtConstants.deleteDistrictRequest,payload:id})
}

export const districtAction = {
    createNewDistrictRequest,
    listDistrictRequest,
    viewDistrictRequest,
    editDistrictRequest,
    deleteDistrictRequest,
    listPublicDistrictRequest
}