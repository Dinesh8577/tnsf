const app = require("express");
const router = app.Router();
const {defaultAuthentication} = require('../middleware/authentication.js')
const {createOrder,paymentCapture, razorpayWebhook }=require('../controller/paymentsController.js');


router.route('/createOrder').post(defaultAuthentication,createOrder);
router.route("/paymentCapture").post(defaultAuthentication,paymentCapture);
router.route("/webhooks-razorpay").post(razorpayWebhook);
module.exports = router;