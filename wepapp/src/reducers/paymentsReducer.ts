import { paymentConstant } from "../actions/constants/paymentsConstant";

export const createOrderReducer = (state={},action:any)=>{
    switch(action.type){
        case paymentConstant.createOrderRequest:
            return{
                isSuccess:false,
                isFailure:false,
                isLoading:true
            }
        case paymentConstant.createOrderSuccess:
            return{
                isSuccess:true,
                isFailure:false,
                isLoading:false,
                newOrder:action.payload
            }
        case paymentConstant.createOrderFailure:
            return{
                isSuccess:false,
                isFailure:true,
                isLoading:false,
            }
        default:
            return state;
    }

}

export const paymentCaptureReducer = (state={},action:any)=>{
    switch(action.type){
        case paymentConstant.paymentCaptureRequest:
            return{
                isSuccess:false,
                isFailure:false,
                isLoading:true
            }
        case paymentConstant.paymentCaptureSuccess:
            return{
                isSuccess:true,
                isFailure:false,
                isLoading:false,
                paymentId:action.payload
            }
        case paymentConstant.paymentCaptureFailure:
            return{
                isSuccess:false,
                isFailure:true,
                isLoading:false,
            }
        default:
            return state;
    }

}