import { axiosBase, errorHandler } from "./axios"


const createState = (state: any) => {
    return axiosBase.post("/state/createState", state)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const listState = (id: any) => {
    return axiosBase.get("/state/listState")
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const viewState = (id: any) => {
    return axiosBase.get("/state/viewState/" + id)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const editState = (state: any) => {
    return axiosBase.put("/state/editState/" + state.id, state.state)
        .then((response) => response.data)
        .catch((error) => errorHandler(error))
}

const deleteState = (id:string) =>{
    return axiosBase.delete(`/state/deleteState/${id}`)
        .then(res=>res.data)
        .catch(err=>errorHandler(err));
}
export const stateServices = {
    createState,
    listState,
    viewState,
    editState,
    deleteState
}