import { stateConstants } from "./constants/stateConstant";

const createStateRequest = (state: any) => {
    return ({ type: stateConstants.createNewStateRequest, payload: state })
}

const listStateRequest = (state: any) => {
    return ({ type: stateConstants.listStateRequest, payload: state })
}

const viewStateRequest = (state: any) => {
    return ({ type: stateConstants.viewStateRequest, payload: state })
}

const editStateRequest = (id: any, state: any) => {
    return ({ type: stateConstants.editStateRequest, payload: { id, state } })
}

const deleteStateRequest = (id:string)=>{
    return ({type:stateConstants.deleteStateRequest,payload:id})
}
export const stateAction = {
    createStateRequest,
    listStateRequest,
    viewStateRequest,
    editStateRequest,
    deleteStateRequest
}