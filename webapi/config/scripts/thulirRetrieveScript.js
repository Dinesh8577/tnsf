const {
  getLastCreatedDate,
} = require("../../repository/subscriptionRepository");
const { fetchOrders } = require("../../utils/helperMethods");
const subscriptionService = require("../../service/subscriptionService");
const CONSTANT = require("../../utils/const");

const ThulirCompareMissedData = async () => {
  try {
    const lastDate = await getLastCreatedDate({});
    if (!lastDate) {
      console.log("No Thulir Talent Test documents found");
    }
    
    const orders = await fetchOrders({
      id: CONSTANT.TNSF_PRODUCT_ID,
      status: "completed",
      date: lastDate,
    });
    
    if (orders.length > 0) {
      for (const order of orders) {
        if (!order || typeof order !== "object") return null;
        await subscriptionService.subscriptionWebhook(order);
      }
      console.log("Thulir Talent Test data retrieval and processing completed.");
    } else {
      console.log("No new Thulir Talent Test orders found since last date");
    }
  } catch (error) {
    console.error(
      "Error during Thulir Talent Test data retrieving",
      error.message
    );
  }
};

module.exports = ThulirCompareMissedData;
