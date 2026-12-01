import { productConstants } from "./constants/productConstant";

const listProductRequest = (input: any) => {
    return { type: productConstants.listProductRequest, payload: input }
}

const productGetRequest=() => {
    return { type: productConstants.productGetRequest }
}
const createSubscriptionModeRequest = (payload: any) => {
    return { type: productConstants.createSubscriptionModeRequest, payload }
}

export const productAction = {
    listProductRequest,
    productGetRequest,
    createSubscriptionModeRequest
}