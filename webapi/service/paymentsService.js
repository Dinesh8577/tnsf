
const RazorPay = require("razorpay");
const crypto = require('crypto');
const thulirRepository = require("../repository/thulirRepository");
const membershipRepository = require("../repository/membershipRepository");
const CONSTANT = require("../utils/const");

const razorpay = new RazorPay({
    key_id:process.env.RAZORPAY_KEY_ID,
    key_secret:process.env.RAZORPAY_KEY_SECRET
})
const createOrder = async (req) => {
  const { amount, email, form_type, mobileNumber } = req.body;
  const options = {
    amount: amount * 100,
    currency: "INR",
    receipt: `MEM_${Date.now()}`,
  };

  const order = await razorpay.orders.create(options);
  if (!order) throw new Error("Failed to create Order");

  let repository, query;

  if (form_type === "Thulir") {
    repository = thulirRepository;
    query = { email };
  } else if (form_type === "Member") {
    repository = membershipRepository;
    query = { mobileNumber };
  }

  if (repository && query) {
    const user = await repository.findOne(query);

    if (user) {
      const updateParams = {
        body: {
          razorpayOrderId: order.id,
        },
      };

      if (form_type === "Thulir") {
        updateParams._id = user._id;
      } else {
        updateParams.id = user._id;
      }

        await repository.findOneAndUpdate(updateParams);
    }
  }

  return order;
};



const paymentCapture = async (req)=>{
    const {razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;
    const razorSecretKey = process.env.RAZORPAY_KEY_SECRET;

    const hmac = crypto.createHmac('sha256', razorSecretKey);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);

    const generatedSignature = hmac.digest('hex');
    if(generatedSignature !== razorpay_signature)
        throw new Error("Invalid signature");
    return {
        razorpay_payment_id, 
        razorpay_order_id, 
        razorpay_signature 
    };

}

const razorpayWebhook = async (req) => {
  const secret = process.env.RAZORPAY_WEB_HOOK;
  const signature = req.headers["x-razorpay-signature"];
  const body = JSON.stringify(req.body);

  const generatedSignature = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");

  if (generatedSignature !== signature) {
    throw new Error("Invalid signature");
  }

  const { event, payload } = req.body;
  const paymentEntity = payload.payment.entity;
  const razorpayOrderId = paymentEntity.order_id;
  const paymentId = paymentEntity.id;
  const isSuccess = event === "payment.captured";
  const status = isSuccess ? CONSTANT.COMPLETED : CONSTANT.PENDING;

  const updatePayment = async (repo, orderId) => {
    const record = await repo.findOne({ razorpayOrderId: orderId });
    if (record) {
      await repo.findOneAndUpdate({
        _id: record._id,
        body: {
          razorpayPaymentId: paymentId,
          paymentStatus: status,
          updatedAt: new Date()
        }
      });
      return true;
    }
    return false;
  };

  const thulirUpdated = await updatePayment(thulirRepository, razorpayOrderId);
  if (thulirUpdated) return CONSTANT.MEMBERSHIP_PAYMENT_STATUS_PAYMENT_SUCCESS;

  const memberUpdated = await updatePayment(membershipRepository, razorpayOrderId);
  if (memberUpdated) return CONSTANT.MEMBERSHIP_PAYMENT_STATUS_PAYMENT_SUCCESS;

  return CONSTANT.ITEM_NOT_FOUND;
};


module.exports ={
    createOrder,
    paymentCapture,
    razorpayWebhook
}