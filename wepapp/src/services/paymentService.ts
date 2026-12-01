import { errorHandler,axiosBase } from "./axios";

const createOrder = (input:any)=>{
    return axiosBase.post("/payments/createOrder",input)
    .then((res)=>res.data).catch(err=>errorHandler(err));
}
const paymentCapture = (input:any)=>{
    return axiosBase.post("/payments/paymentCapture",input)
    .then((res)=>res.data).catch(err=>errorHandler(err));
}

export const paymentService={
    paymentCapture,
    createOrder
}