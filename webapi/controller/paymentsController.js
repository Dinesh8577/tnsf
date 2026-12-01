const paymentsService = require('../service/paymentsService')
const { isAuthFailed, sendSuccessResponse, sendErrorResponse } = require('../utils/helperMethods');
const { StatusCodes } = require('http-status-codes');
const CONSTANT = require("../utils/const");

const createOrder = async( req, res ) => {
  try{
    isAuthFailed(res.error)
    const order = await paymentsService.createOrder(req);
    sendSuccessResponse(req,res,order,"Order Create",StatusCodes.OK)       
  }catch(error){
    sendErrorResponse(error, req, res)
  }
}

const paymentCapture = async(req,res)=>{
  try{
    isAuthFailed(res.error)
    const payment = await paymentsService.paymentCapture(req)
    sendSuccessResponse(req,res,payment,"Payment Captured",StatusCodes.OK)    
  }catch(error){      
    sendErrorResponse(error, req, res)
  }
}

const razorpayWebhook = async( req, res ) => {
  try{
    isAuthFailed(res.error)
    const payment = await paymentsService.razorpayWebhook(req)
    sendSuccessResponse(req,res,payment,CONSTANT.PAYMENT_WEBHOOK_RECEIVED_SUCCESSFULLY,StatusCodes.OK)    
  }catch(error){      
    sendErrorResponse(error, req, res)
  }  
}

module.exports = {
  createOrder,
  paymentCapture,
  razorpayWebhook
}