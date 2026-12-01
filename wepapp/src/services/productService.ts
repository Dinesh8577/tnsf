import { axiosBase, axiosTnsf, errorHandler } from "./axios";

const listCategory = (input: any) => {
    return axiosBase.get(`/product/listProduct/${Object.keys(input).length === 0?"":`?categoryId=${input}`}`)
        .then((response) => response.data)
        .catch((error) => errorHandler(error));
};


const listProducts = () => {
    return axiosTnsf.get(`products/categories?consumer_key=${process.env.CONSUMER_KEY}&consumer_secret=${process.env.CONSUMER_SECRET}`)
        .then((response) => response.data)
        .catch((error) => errorHandler(error));
};

const createSubscriptionMode = (payload: any) => {
    return axiosBase.post('/product/createSubscriptionMode', payload)
        .then((response) => response.data)
        .catch((error) => errorHandler(error));
}


export const productService = {
    listCategory,
    listProducts,
    createSubscriptionMode
}