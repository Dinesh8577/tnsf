require("dotenv").config({ path: "../../.env" });
const connect = require("../db/connectDb");
const subscription = require("../../model/subscription");
const { generateUniqueCode } = require("../../utils/helperObject");
const districtRepository = require("../../repository/districtRepository");

const start = async (url) => {
  try {
    await connect(url);
    const subscriptions = await subscription.find({}).sort({ createdAt: 1 });

    for (let i = 0; i < subscriptions.length; i++) {
      const sub = subscriptions[i];
      const districtId = sub.districtId;
      const districtRepo = await districtRepository.findOne({ _id: districtId });
      
      if (!districtRepo) {
        console.log(`District not found for subscription ${sub._id}`);
        continue;
      }

      const districtCode = districtRepo.districtCode;
      const subUniqueId = await generateUniqueCode(districtId, districtCode);

      if (subUniqueId) {
        const updatedSubscription = await subscription.findByIdAndUpdate(
          sub._id,
          { subUniqueId: subUniqueId },
          { new: true }
        );
        
        if (updatedSubscription) {
          console.log(`Successfully updated subscription ${sub._id} with subUniqueId: ${subUniqueId}`);
        } else {
          console.log(`Failed to update subscription ${sub._id}`);
        }
      }
    }
  } catch (error) {
    console.error('Error updating subscriptions:', error);
  }
};


const db = process.env.MONGODB;

if (!db) {
  console.error('MongoDB URI is not defined in the environment');
  process.exit(1);
}

start(db);

