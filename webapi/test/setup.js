const { MongoMemoryServer } = require("mongodb-memory-server");
const mongoose = require("mongoose");
const data = require("./data");
const tenant = require("../model/tenant");
const country = require("../model/country");
const state = require("../model/state");
const role = require("../model/role");
const user = require("../model/user");
const district = require("../model/district");
const subscription = require("../model/subscription");
const userAddress = require("../model/userAddress");
const userRole = require("../model/userRole");
const category = require("../model/category");
const product = require("../model/product");
const order = require("../model/order");
const orderItem = require("../model/orderItem");
const cart = require("../model/cart");
const review = require("../model/review");
const productImage = require("../model/productImage");
const profileImage = require("../model/profileImage");
const thulirForm = require("../model/thulirForm");
const subscriber = require("../model/subscriber");
const membership = require("../model/membership");
let mongoServer;

async function setup() {
  await mongoose.disconnect();
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  process.env.MONGODB_URI = mongoUri;
  await mongoose.connect(process.env.MONGODB_URI);
}

async function teardown() {
  await mongoose.disconnect();
  await mongoServer.stop();
}

const seedDatabase = async () => {
  await role.insertMany(data.ROLE_DATA);
  await tenant.insertMany([
    data.TENANT_DATA.dataOne,
    data.TENANT_DATA.tenantTwo,
    data.TENANT_DATA.falseTenant,
  ]);
  await country.insertMany([
    data.COUNTRY_DATA.dataOne,
    data.COUNTRY_DATA.secondTenantCountryOne,
  ]);
  await subscription.insertMany([
    data.SUBSCRIPTION_DATA.stateOne,
    data.SUBSCRIPTION_DATA.stateTwo,
    data.SUBSCRIPTION_DATA.stateThree,
    data.SUBSCRIPTION_DATA.stateFour,
    data.SUBSCRIPTION_DATA.stateFive,
    data.SUBSCRIPTION_DATA.stateSix,
  ]);
  await district.insertMany([
    data.DISTRICT_DATA.districtOne,
    data.DISTRICT_DATA.districtTwo,
    data.DISTRICT_DATA.districtThree,
    data.DISTRICT_DATA.districtFour,
    data.DISTRICT_DATA.districtFive,
    data.DISTRICT_DATA.districtSix,
  ]);
  await state.insertMany([
    data.STATE_DATA.dataOne,
    data.STATE_DATA.stateTwo,
    data.STATE_DATA.stateThree,
    data.STATE_DATA.stateFour,
    data.STATE_DATA.stateFive,
    data.STATE_DATA.stateSix,
    data.STATE_DATA.stateSeven,
  ]);
  await user.insertMany([
    data.USER_DATA.dataOne,
    data.USER_DATA.superAdminData,
    data.USER_DATA.otherStateAdminOne,
    data.USER_DATA.districtAdminOne,
    data.USER_DATA.falseTenantSuperAdminData,
    data.USER_DATA.stateFourAdmin,
    data.USER_DATA.districtAdminForDistrictFour,
  ]);
  await userAddress.insertMany([
    data.USER_ADDRESS_DATA.dataOne,
    data.USER_ADDRESS_DATA.otherStateAdminOneAddress,
  ]);
  await userRole.insertMany([
    data.USER_ROLE_DATA.dataOne,
    data.USER_ROLE_DATA.superAdminOne,
    data.USER_ROLE_DATA.otherStateAdminOne,
    data.USER_ROLE_DATA.districtAdminOne,
    data.USER_ROLE_DATA.falseTenantSuperAdminOne,
    data.USER_ROLE_DATA.stateFourData,
    data.USER_ROLE_DATA.districtAdminForDistrictFour,
  ]);
  await category.insertMany([
    data.CATEGORY_DATA.categoryFive,
    data.CATEGORY_DATA.categoryOne,
    data.CATEGORY_DATA.categoryTwo,
    data.CATEGORY_DATA.categoryThree,
  ]);
  await product.insertMany([
    data.PRODUCT_DATA.productDataOne,
    data.PRODUCT_DATA.productDataTwo,
    data.PRODUCT_DATA.productDataFive,
    data.PRODUCT_DATA.OtherTenantProductDataOne,
    data.PRODUCT_DATA.productWithOrderItemData,
    data.PRODUCT_DATA.productWithCartData,
    data.PRODUCT_DATA.deleteProductData,
  ]);
  await order.insertMany([
    data.ORDER_DATA.orderOne,
    data.ORDER_DATA.orderFalseOne,
    data.ORDER_DATA.orderFalseTwo,
  ]);
  await orderItem.insertMany([
    data.ORDER_ITEM_DATA.orderItemOne,
    data.ORDER_ITEM_DATA.orderItemFalseOne,
    data.ORDER_ITEM_DATA.orderItemFalseTwo,
  ]);
  await cart.insertMany([
    data.CART_DATA.cartOne,
    data.CART_DATA.cartFalseOne,
    data.CART_DATA.cartFalseTwo,
  ]);
  await review.insertMany([data.REVIEW_DATA.deleteProductReview]);
  await productImage.insertMany([
    data.MOCK_IMAGES_SET_1.image1,
    data.MOCK_IMAGES_SET_1.image2,
  ]);
  await profileImage.insertMany([data.PROFILE_IMAGE.image1]);
  await subscriber.insertMany([data.SUBSCRIBER_DATA.subscriberOne,data.SUBSCRIBER_DATA.subscriberTwo]);
  await membership.insertMany( 
    [data.MEMBERSHIP_FORM_DATA.dataOne,
    data.MEMBERSHIP_FORM_DATA.dataTwo,
    data.MEMBERSHIP_FORM_DATA.dataThree,
    data.MEMBERSHIP_FORM_DATA.dataFive,
  ]);
  await thulirForm.insertMany(
    [data.THULIR_FORM_DATA.dataThree,]
  );
};

module.exports = { seedDatabase, setup, teardown };
