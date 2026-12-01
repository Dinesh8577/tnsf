import { categoryConstants } from "./constants/categoryConstant";

const listCategoryRequest = (input: any) => {
    return { type: categoryConstants.listCategoryRequest, payload: input }
}

const addCategoryRequest = (input: any)=>{
    return { type: categoryConstants.addCategoryRequest, payload: input}
}

const editCategoryRequest = (input: any) => {
    return { type: categoryConstants.editCategoryRequest, payload: input }
}

export const categoryAction = {
    listCategoryRequest,
    addCategoryRequest
    ,editCategoryRequest
}