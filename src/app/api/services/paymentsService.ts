import crypto from "crypto";
import CONSTANT from "../utils/const";
import { ShopOrderService } from "./shopOrderService";

/**
 * Razorpay's server-to-server notification for a shop payment (POST /api/payments/webhooks-razorpay). It is the safety
 * net if the buyer closes the tab before the browser reports the payment. The signature is checked against the raw
 * body, so nothing unsigned can mark an order as paid.
 */
const razorpayWebhook = async (req: any) => {
  const secret = process.env.RAZORPAY_WEB_HOOK as string;
  const signature = req.headers["x-razorpay-signature"];
  const body = JSON.stringify(req.body);

  const generatedSignature = crypto.createHmac("sha256", secret).update(body).digest("hex");
  if (generatedSignature !== signature) {
    throw new Error("Invalid signature");
  }

  const { event, payload } = req.body;
  const paymentEntity = payload.payment.entity;
  if (event === "payment.captured") {
    const shop = await ShopOrderService.markPaid(paymentEntity.order_id, paymentEntity.id);
    if (shop) return CONSTANT.MEMBERSHIP_PAYMENT_STATUS_PAYMENT_SUCCESS;
  }
  return CONSTANT.ITEM_NOT_FOUND;
};

export { razorpayWebhook };
