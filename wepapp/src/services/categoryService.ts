import { axiosBase, errorHandler } from "./axios";



const listCategory = (input: any) => {
    return axiosBase.get(`/category/listCategory/?categoryType=${input}`)
        .then((response) => response.data)
        .catch((error) => errorHandler(error));
};

const addCategory = (input:any) => {
    return axiosBase.post(`/category/createCategory`,input)
        .then((response) => response.data)
        .catch((error) => errorHandler(error));
};

const editCategory = (input: any) => {
    return axiosBase.put(`/category/updateCategory?id=${input.id}&tenantId=${input.tenantId}`, input.data)
        .then((response) => response.data)
        .catch((error) => errorHandler(error));
};


export const categoryService = {
    listCategory,
    addCategory,
    editCategory
}