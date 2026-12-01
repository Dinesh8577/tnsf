import { paymentConstant } from "./constants/paymentsConstant"

const createOrder = (input:any)=>{
    return ({type:paymentConstant.createOrderRequest,payload:input});
}
const paymentCapture = (input:any)=>{
    return ({type:paymentConstant.paymentCaptureRequest,payload:input});
}

export const paymentAction = {
    createOrder,
    paymentCapture
}