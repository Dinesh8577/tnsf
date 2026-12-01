const ACCOUNT_LOGIN_API = "/api/v1/account/login";
const ACCOUNT_FORGOT_PASSWORD_API = "/api/v1/account/forgot-password";
const ACCOUNT_RESEND_PASSWORD_API = "/api/v1/account/resend-password";
const ACCOUNT_VERIFY_TOKEN_API = "/api/v1/account/verify-reset-token";
const ACCOUNT_RESET_PASSWORD_API = "/api/v1/account/reset-password";
const ACCOUNT_USER_REGISTER_API = "/api/v1/account/register";
const ACCOUNT_RENEW_TOKEN_API = "/api/v1/account/renewToken";
const COUNTRY_CREATE_API = "/api/v1/country/createCountry/";
const COUNTRY_LIST_API = "/api/v1/country/listCountry/";
const COUNTRY_UPDATE_API = "/api/v1/country/updateCountry/";
const COUNTRY_DELETE_API = "/api/v1/country/deleteCountry/";
const DISTRICT_CREATE_API = "/api/v1/district/createDistrict/";
const DISTRICT_LIST_API = "/api/v1/district/listDistrict/";
const PUBLIC_DISTRICT_LIST_API = "/api/v1/district/publicListDistrict/";
const DISTRICT_UPDATE_API = "/api/v1/district/updateDistrict/";
const DISTRICT_DELETE_API = "/api/v1/district/deleteDistrict/";
const DISTRICT_VIEW_API = "/api/v1/district/viewDistrict/";
const STATE_CREATE_API = "/api/v1/state/createState";
const STATE_VIEW_API = "/api/v1/state/viewState";
const STATE_EDIT_API = "/api/v1/state/editState";
const STATE_DELETE_API = "/api/v1/state/deleteState";
const STATE_LIST_STATE_API = "/api/v1/state/listState";
const PRODUCT_CREATE_API = "/api/v1/product/createProduct";
const PRODUCT_UPDATE_API = "/api/v1/product/editProduct";
const PRODUCT_DELETE_API = "/api/v1/product/deleteProduct";
const PRODUCT_LIST_API = "/api/v1/product/listProduct";
const PRODUCT_FILTER_BY_STATE_API = "/api/v1/product/filterProducts";
const CATEGORY_CREATE_API = "/api/v1/category/createCategory";
const CATEGORY_VIEW_API = "/api/v1/category/viewCategory/";
const CATEGORY_UPDATE_API = "/api/v1/category/updateCategory/";
const CATEGORY_DELETE_API = "/api/v1/category/deleteCategory/";
const CATEGORY_LIST_API = "/api/v1/category/listCategory";
const USER_LIST_API = "/api/v1/users/listUser";
const USER_CREATE_API = "/api/v1/users/createUser";
const MEMBER_LIST_API = "/api/v1/users/listMembers";
const USER_PROFILE_UPLOAD_API = "/api/v1/users/profileUpload";
const USER_PROFILE_API = "/api/v1/users/profile";
const USER_PROFILE_UPDATE_API = "/api/v1/users/profileUpdate";
const UPDATE_PASSWORD_API = "/api/v1/users/updatePassword";
const USER_DELETE_API="/api/v1/users/deleteUser/";
const GET_ROLE_API = "/api/v1/role/getRole";

const SUBSCRIPTION_CREATE_API = "/api/v1/subscription/createSubscription";
const BULK_SUBSCRIPTION_CREATE_API = "/api/v1/subscription/bulkSubscribe";
const SUBSCRIPTION_VIEW_API = "/api/v1/subscription/viewSubscription";
const SUBSCRIPTION_UPDATE_API = "/api/v1/subscription/updateSubscription";
const SUBSCRIPTION_DELETE_API = "/api/v1/subscription/deleteSubscription";
const SUBSCRIPTION_ACTIVE_API = "/api/v1/subscription/activeCount";
const SUBSCRIPTION_UPCOMING_API = "/api/v1/subscription//upcomingExpire";
const SUBSCRIPTION_LIST_API="/api/v1/subscription/listSubscribe";
const UPDATE_SUBSCRIPTION_STATUS = "/api/v1/subscription/updateSubscriptionStatus";
const CREATE_SUBSCRIPTION_MODE = "/api/v1/product/createSubscriptionMode";
const SUBSCRIPTION_COUNT_BY_TOPIC = "/api/v1/subscription/get-topicwise-subscription-counts"


const GET_SUBSCRIPTION_STATUS_COUNT_BY_DISTRICT =
  "/api/v1/subscription/getSubscriptionStatusCountByDistrict";
const GET_SUBSCRIPTION_STATUS_BY_DISTRICT =
  "/api/v1/subscription/getSubscriptionStatusByDistrict";
const GET_SUBSCRIPTION_STATUS_COUNT_BY_STATE =
  "/api/v1/subscription/getSubscriptionStatusCountByState";
const GET_SUBSCRIPTION_STATUS_BY_STATE =
  "/api/v1/subscription/getSubscriptionStatusByState";
const LIST_EXPIRING_SUBSCRIPTION_COUNT_BY_NEXT_SIX_MONTHS =
  "/api/v1/subscription/listExpiringSubscriptionCountByNextSixMonths";
const LIST_EXPIRING_SUBSCRIPTION_DETAILS_BY_NEXT_SIX_MONTHS =
  "/api/v1/subscription/listExpiringSubscriptionDetailsByNextSixMonths";
const SUBSCRIPTION_COUNT_BY_DISTRICT =
  "/api/v1/subscription/countsByDistrict";

const THULIR_FORM_CREATE_API = "/api/v1/thulir/thulirFormCreate";
const MEMBERSHIP_FORM_CREATE_API = '/api/v1/membership/createMembership';
const MEMBERSHIP_FORM_LIST_API='/api/v1/membership/memberShipList'
const MEMBERSHIP_FORM_UPDATE_PAYMENT_STATUS_API='/api/v1/membership/updateMemberShipPaymentStatus';
const GET_PENDING_PAYMENTS_MEMBERSHIP = '/api/v1/membership/getPendingPaymentMembership';
const THULIR_FORM_UPDATE_PAYMENT_STATUS_API='/api/v1/thulir/updateThulirFormPaymentStatus'; 
const THULIR_FORM_LIST_API='/api/v1/thulir/getThulirMembersList';
const GET_PENDING_PAYMENTS_THULIR_MEMBER = '/api/v1/thulir/getPendingPaymentsThulirMember';
const MEMBERSHIP_GET_COUNT_DISTRICT_API= "/api/v1/membership/getMembershipCountWithDistrict";
const MEMBERSHIP_GET_LIST_WITH_TYPE_API= "/api/v1/membership/getMembershipListWithFilterType";
const THULIR_MEMBER_COUNT_BY_STATUS = '/api/v1/thulir/getThulirMembersCountByStatus'; 
const THULIR_MEMBER_DETAILS_BY_STATUS = '/api/v1/thulir/getThulirMembersDetailsByStatus';
const UPDATE_THULIR_MEMBER_STATUS = '/api/v1/thulir/updateThulirMemberStatus';
const UPDATE_MEMBERSHIP_STATUS = '/api/v1/membership/updateMembershipStatus';
module.exports = {
  ACCOUNT_LOGIN_API,
  ACCOUNT_RESEND_PASSWORD_API,
  ACCOUNT_FORGOT_PASSWORD_API,
  ACCOUNT_VERIFY_TOKEN_API,
  SUBSCRIPTION_ACTIVE_API,
  SUBSCRIPTION_UPCOMING_API,
  ACCOUNT_RESET_PASSWORD_API,
  ACCOUNT_USER_REGISTER_API,
  ACCOUNT_RENEW_TOKEN_API,
  COUNTRY_CREATE_API,
  COUNTRY_LIST_API,
  USER_PROFILE_API,
  USER_PROFILE_UPDATE_API,
  UPDATE_PASSWORD_API,
  COUNTRY_UPDATE_API,
  COUNTRY_DELETE_API,
  STATE_CREATE_API,
  STATE_VIEW_API,
  STATE_EDIT_API,
  STATE_DELETE_API,
  STATE_LIST_STATE_API,
  DISTRICT_VIEW_API,
  DISTRICT_DELETE_API,
  DISTRICT_UPDATE_API,
  DISTRICT_LIST_API,
  DISTRICT_CREATE_API,
  PRODUCT_CREATE_API,
  PRODUCT_UPDATE_API,
  PRODUCT_DELETE_API,
  PRODUCT_LIST_API,
  PRODUCT_FILTER_BY_STATE_API,
  USER_LIST_API,
  USER_DELETE_API,
  CATEGORY_CREATE_API,
  CATEGORY_VIEW_API,
  CATEGORY_UPDATE_API,
  CATEGORY_DELETE_API,
  CATEGORY_LIST_API,
  GET_ROLE_API,
  USER_CREATE_API,
  MEMBER_LIST_API,
  SUBSCRIPTION_CREATE_API,
  BULK_SUBSCRIPTION_CREATE_API,
  SUBSCRIPTION_UPDATE_API,
  SUBSCRIPTION_DELETE_API,
  UPDATE_SUBSCRIPTION_STATUS,
  SUBSCRIPTION_VIEW_API,
  SUBSCRIPTION_LIST_API,
  GET_SUBSCRIPTION_STATUS_COUNT_BY_DISTRICT,
  GET_SUBSCRIPTION_STATUS_BY_DISTRICT,
  GET_SUBSCRIPTION_STATUS_COUNT_BY_STATE,
  GET_SUBSCRIPTION_STATUS_BY_STATE,
  LIST_EXPIRING_SUBSCRIPTION_COUNT_BY_NEXT_SIX_MONTHS,
  LIST_EXPIRING_SUBSCRIPTION_DETAILS_BY_NEXT_SIX_MONTHS,
  USER_PROFILE_UPLOAD_API,
  SUBSCRIPTION_COUNT_BY_DISTRICT,
  THULIR_FORM_CREATE_API,
  MEMBERSHIP_FORM_CREATE_API,
  MEMBERSHIP_FORM_LIST_API,
  MEMBERSHIP_FORM_UPDATE_PAYMENT_STATUS_API,
  THULIR_FORM_UPDATE_PAYMENT_STATUS_API,
  THULIR_FORM_LIST_API,
  GET_PENDING_PAYMENTS_THULIR_MEMBER,
  GET_PENDING_PAYMENTS_MEMBERSHIP,
  MEMBERSHIP_GET_COUNT_DISTRICT_API,
  MEMBERSHIP_GET_LIST_WITH_TYPE_API,
  THULIR_MEMBER_COUNT_BY_STATUS,
  THULIR_MEMBER_DETAILS_BY_STATUS,
  UPDATE_THULIR_MEMBER_STATUS,
  UPDATE_MEMBERSHIP_STATUS,
  CREATE_SUBSCRIPTION_MODE,
  PUBLIC_DISTRICT_LIST_API,
  SUBSCRIPTION_COUNT_BY_TOPIC
};
