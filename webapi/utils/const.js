const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;
const AUTH_FAILED = "Authentication failed";
const ITEM_NOT_FOUND = "Item not found";
const TOKEN_NOT_FOUND = "Token not found";
const WRONG_PASSWORD = "Wrong password";
const COUNTRY_DELETION_FAILED =
  "Deletion failed; the country has one or more states";
const DISTRICT_DELETION_FAILED_DUE_TO_USER =
  "Deletion failed; the district has one or more users";
const ROUTE_NOT_FOUND = "Route does not exists";
const RECORD_NOT_FOUND = `Record not found`;
const RECORDS_NOT_FOUND = `records not found`;
const STATE_NOT_FOUND = `State not found`;
const DISTRICT_REQUIRED = `DistrictId is required`;
const PRODUCT_NOT_FOUND = `Product not found`;
const DISTRICT_NOT_FOUND = `District not found`;
const TENANT_NOT_FOUND = `Tenant not found`;
const DISTRICT_CODE_EXIST = `District code already exists.`;
const ROLE_NOT_FOUND = `Role not found`;
const SUBSCRIBE_TYPE = `subscriptionType`;
const SUBSCRIBE_MAGAZINE = `magazineId`;
const SUBSCRIBE_PRICE = `price`;
const SUBSCRIBE_AUTO_RENEWAL = `autoRenewal`;
const CANT_CREATE_MEMBER = `You cant create member`;
const CANT_CREATE_MEMBER_OR_SUPER_ADMIN = `You cant create member or super admin`;
const ONLY_MEMBER_CAN_REGISTER = `Registration only for Member`;
const ONLY_STATE_ADMIN_AND_MEMBER = `StateId assign only for state admin and member`;
const ONLY_DISTRICT_ADMIN_AND_MEMBER = `DistrictId assign only for district admin and member`;
const EMAIL_ALREADY_EXISTS = "Email already exists";
const ONLY_ONE_IDENTIFIER = "Please provide only one identifier";
const PLEASE_PROVIDE_ROLE_ID = "Please provide roleId";
const PLEASE_PROVIDE_VALID_COUNTRY = "Please provide valid country";
const PLEASE_PROVIDE_VALID_CITY = "Please provide valid city";
const PLEASE_PROVIDE_VALID_STATE = "Please provide valid state";
const PLEASE_PROVIDE_OCCUPATION = 'Please provide occupation';
const PLEASE_PROVIDE_WORK_LOCATION = 'Please provide work location';
const PLEASE_PROVIDE_VALID_POSTAL_CODE = "Please provide valid postal code";
const PLEASE_PROVIDE_POSTAL_CODE = "Please provide postal code";
const PLEASE_PROVIDE_PIN_CODE = "Please provide pin code";
const PLEASE_PROVIDE_VALID_PIN_CODE = "Please provide valid pin code";
const SOMETHING_WENT_WRONG = "Something went wrong try again later";
const OLD_PASSWORD_WRONG = "old password does not match";
const PASSWORD_CHANGED_SUCCESS = "Password changed successfully";
const PROVIDE_ID = `please provide id`;
const PROVIDE_OLD_NEW_PASSWORD = `provide old and new password`;
const PROVIDE_OLD_PASSWORD = `provide old password`;
const PROVIDE_ID_NEW_PASSWORD = `provide id and new password`;
const PROVIDE_NEW_PASSWORD = `provide new password`;
const PROVIDE_ID_OLD_NEW_PASSWORD = `provide id , old and new password`;
const PROVIDE_ID_OLD_PASSWORD = `provide id and old password`;
const USER = "User";
const PROFILE_IMAGE = 'Profile';
const LOGIN_SUCCESS = "Login successful";
const UPDATE_SUCCESS = "Updated successful";
const DELETE_SUCCESS = "Deleted successful";
const USER_ID_EXIST = "User Id already exists"
const Registered_SUCCESSFULLY = `registered successfully`;
const CREATED_SUCCESSFULLY = `created successfully`;
const RETRIEVED_SUCCESSFULLY = `retrieved successfully`;
const UPDATED_SUCCESSFULLY = `updated successfully`;
const DELETED_SUCCESSFULLY = `deleted successfully`;
const USER_ACTIVATED_SUCCESS='User Activated successfully';
const COUNTRY_CREATED = "Country created successfully";
const COUNTRY_LISTED = "Country Listed successfully";
const COUNTRY_UPDATED = "Country Updated successfully";
const COUNTRY_DELETED = "Country Deleted successfully";
const DISTRICT_CREATED = "District created successfully";
const PROFILE_UPDATED = "Profile updated successfully";
const UNAUTHORIZED_UPDATE_FIELDS="Cannot change email, state and role";
const PROFILE_CREATED = "Profile created successfully";
const DISTRICT_LISTED = "District Listed successfully";
const DISTRICT_UPDATED = "District Updated successfully";
const DISTRICT_DELETED = "District Deleted successfully";
const DISTRICT_ACTIVATED = 'District Activated successfully';
const MEMBERS_RETRIEVED = "Members retrieved successfully";
const WE_CANNOT_FIND_YOUR_TENANT = `We cannot find your tenant`;
const CREATE_PRODUCT_ONLY_FOR_YOUR_TENANT = `You can create product only for your tenant`;
const UPDATE_PRODUCT_ONLY_FOR_YOUR_TENANT = `You can update product only for your tenant`;
const CREATE_USER_ONLY_FOR_YOUR_TENANT = `You can create user only for your tenant`;
const CREATE_USER_ONLY_FOR_YOUR_COUNTRY = `You can create user only for your country`;
const CREATE_USER_ONLY_FOR_YOUR_DISTRICT = `You can create user only for your district`;
const UPDATE_USER_ONLY_FOR_YOUR_TENANT = `You can update user only for your tenant`;
const UPDATE_USER_ONLY_FOR_YOUR_COUNTRY = `You can update user only for your country`;
const UPDATE_USER_ONLY_FOR_YOUR_DISTRICT = `You can update user only for your district`;
const YOU_CANNOT_UPDATE_YOUR_OWN_ROLE = `You can't update your own role`;
const UPDATE_USER_ONLY_FOR_YOUR_STATE = `You can't edit the Roles`;
const CREATE_ONLY_DISTRICT_USER = `You can create only district user`;
const CREATE_ONLY_DISTRICT_MEMBER = `You can create only district member`;
const CREATE_ONLY_STATE_MEMBER = `You can create only state member`;
const CATEGORY_CREATED = "Category created successfully";
const CATEGORY_LISTED = "Category Listed successfully";
const CATEGORY_RETRIEVED = "Category retrieved successfully";
const CATEGORY_UPDATED = "Category Updated successfully";
const CATEGORY_DELETED = "Category Deleted successfully";
const ROLE_LISTED = "Role Listed successfully";
const USER_PAGE = "Users on page";
const SUCCESS = `| Success :`;
const MESSAGE = `| Message :`;
const USERID = `| UserId :`;
const IS_FORGET = `| IsForget :`;
const BEARER_TOKEN = `Bearer `;
const VALIDATION_ERROR = `ValidationError`;
const CAST_ERROR = `CastError`;
const ERR_ASSERTION = `ERR_ASSERTION`;
const JWT_ERROR = "JsonWebTokenError";
const INVALID_JWT = "invalid signature";
const PLEASE_PROVIDE_EMAIL = `Please provide email`;
const PLEASE_PROVIDE_VALID_EMAIL = `Please provide valid email`;
const PLEASE_PROVIDE_FIRST_NAME = `please provide first name`;
const PLEASE_PROVIDE_MOBILE_NUMBER = 'Please provide mobile number';
const PLEASE_PROVIDE_NAME = 'please provide name';
const PLEASE_PROVIDE_FULLNAME = `please provide full name`;
const PLEASE_PROVIDE_GUARDIAN_NAME ="Please provide guardian Name";
const PLEASE_PROVIDE_ADDRESS = `please provide address`;
const PLEASE_PROVIDE_CITY = `please provide city name`;
const INVALID_SCHOOL_TYPE='Invalid school type';
const INVALID_SCHOOL_NAME='Invalid school name'
const INVALID_LOCATION=`Invalid Location`;
const INVALID_REG_NO=`Invalid Registration No`;
const INVALID_GUIDE_CONTACT=`Invalid Contact Number`
const PLEASE_PROVIDE_STATE = `please provide state name`;
const PLEASE_PROVIDE_STATE_CODE = `please provide state code`;
const PLEASE_PROVIDE_STATUS = `please provide status`;
const PLEASE_PROVIDE_COUNTRY = `please provide country name`;
const PLEASE_PROVIDE_VALID_DOB = `Please Provide Valid Date of Birth`;
const PLEASE_PROVIDE_VALID_DOB_18='Date of birth should be greater than 18 years';
const PLEASE_PROVIDE_PHONE = `please provide phone number`;
const PLEASE_PROVIDE_CONTACT = `please provide contact number`;
const PLEASE_PROVIDE_DESCRIPTION = `Please Provide Description`;
const PLEASE_PROVIDE_COUNTRY_NAME = `Please Provide CountryName`;
const PLEASE_PROVIDE_DISTRICT_NAME = `Please provide districtName`;
const PLEASE_PROVIDE_DISTRICT_ID = `Please provide district id `;
const PLEASE_PROVIDE_TITLE = `Please Provide title`;
const PLEASE_PROVIDE_COVER_IMAGE_URL = `Please Provide cover image url`;
const PLEASE_PROVIDE_PRICE = `Please Provide price`;
const PLEASE_PROVIDE_BULK_SUBSCRIPTION_COUNT = `Please Provide bulk subscription count`;
const PLEASE_PROVIDE_SINGLE_SUBSCRIPTION_COUNT = `Please Provide single subscription count`;
const PLEASE_PROVIDE_NO_OF_SUBSCRIPTION = `Please Provide numberOfSubscription`;
const PLEASE_PROVIDE_VALID_PRICE = `Please Provide valid price`;
const PLEASE_PROVIDE_STOCK_QUANTITY = `Please Provide valid stock quantity`;
const PLEASE_PROVIDE_VALID_STOCK_QUANTITY = `Please Provide stock quantity`;
const PLEASE_PROVIDE_LANGUAGE = `Please Provide language`;
const PROVIDE_VALID_SUB_FREQUENCY = `Please Provide valid sub frequency`;
const PLEASE_PROVIDE_AVAILABILITY = `Please Provide availability`;
const PLEASE_PROVIDE_VALID_AVAILABILITY = `Please Provide valid availability`;
const PLEASE_PROVIDE_AGE_GROUP = `Please Provide age group`;
const PLEASE_PROVIDE_AGE = 'Please provide age';
const PLEASE_PROVIDE_CATEGORY_ID = `Please Provide category id of category type`;
const PLEASE_PROVIDE_CATEGORY_ID_OF_CATEGORY_GENRE_TYPE = `Please Provide category id of category's genre type`;
const PLEASE_PROVIDE_ISBN = `Please Provide IBSN`;
const PLEASE_PROVIDE_AUTHOR_NAME = `Please Provide author name`;
const PLEASE_PROVIDE_PUBLISHER_NAME = `Please Provide publisher name`;
const PLEASE_PROVIDE_TYPE = `Please Provide type`;
const PLEASE_PROVIDE_VALID_PUBLISHED_DATE = `Please provide valid published date`;
const PLEASE_PROVIDE_INTERESTED_AREA = 'Please select the interested area';
const PLEASE_PROVIDE_REGISTRATION_DETAILS = 'Please provide Registration Fee Details';
const PLEASE_PROVIDE_REGISTRATION_BANK_DETAILS = 'Please provide the date of Registration and bank details';
const PLEASE_PROVIDE_PARTICIPATION = 'Please provide the participation details';
const PLEASE_SELECT_THE_OPTION = 'Please select to join in TNSF';
const PLEASE_PROVIDE_DISCOUNT_PERCENTAGE = `Please Provide discount percentage`;
const PLEASE_PROVIDE_TOTAL_AMOUNT = `Please Provide total amount`;
const INVALID_ROLE_NAME = `Please Provide Valid RoleName`;
const INVALID_COUNTRY_NAME = `Please Provide Valid CountryName`;
const INVALID_STATE_NAME = `Please Provide Valid StateName`;
const INVALID_DISTRICT_NAME = `Please Provide Valid DistrictName`;
const INVALID_CATEGORY_NAME = `Please Provide Valid CategoryName`;
const PLEASE_PROVIDE_CATEGORY_NAME = `Please Provide CategoryName`;
const PLEASE_PROVIDE_CATEGORY_TYPE = `Please Provide CategoryType`;
const PLEASE_PROVIDE_CATEGORY = `Please Provide Category`;
const INVALID_CATEGORY_ID = `Invalid category`;
const PRODUCT_IMAGE_UPLOAD_LIMIT = `Please ensure you upload at least one image and no more than five`;
const IMAGES_UPLOAD_TYPE_ERROR = `Unsupported file format. Please upload a PNG, JPG, or JPEG file`;
const IMAGES_UPLOAD_SIZE_LIMIT_EXCEED = `Please ensure each image is no larger than 500KB`;
const INVALID_IMAGES_ID_FOR_PRODUCT = `Invalid id for recovered or removed images`;
const CANNOT_UPLOAD_PRODUCT_IMAGES = `You cannot upload any new images`;
const CANT_SUBSCRIBE_BOOK = `You cannot subscribe book`;
const PRODUCT_LISTED = "Product Listed successfully";
const DOES_NOT_BELONGS_TO_YOU = "Does not belongs to you";
const DISTRICT_WITH_STATE_INACTIVE = `The district could not be found or is linked to an inactive state`
const PLEASE_PROVIDE_OLD_PASSWORD = 'Please provide your old password'
const PLEASE_PROVIDE_NEW_PASSWORD = 'Please provide a new password'
const PLEASE_PROVIDE_CONFIRM_PASSWORD = 'Please confirm your new password'
const PASSWORD_MISMATCH = 'New password and confirm password do not match'
const SAME_PASSWORD_ERROR = 'New password cannot be the same as the old password'
const INCORRECT_PASSWORD = 'Old password is incorrect'
const PASSWORD_UPDATED_SUCCESS = 'Password updated successfully'
const PLEASE_PROVIDE_VILLAGE_CITY = `please provide village (or) city name`;
const PLEASE_PROVIDE_LOCATION = `please provide home location`;
const PLEASE_PROVIDE_ILLAM_NAME = `please provide home Name`;
const PLEASE_PROVIDE_REG_NO = `please provide registration number`;
const PLEASE_PROVIDE_REG_DATE = `please provide registration date`;
const PLEASE_PROVIDE_GUIDE_NAME = `please provide guide teacher name`;
const PLEASE_PROVIDE_GUIDE_CONTACT = `please provide guide contact`;
const PLEASE_PROVIDE_CHILD_COORDINATOR = `please provide child coordinator name`;
const PLEASE_PROVIDE_DIST_COORDINATOR_NAME = `please provide district coordinator name`;
const PLEASE_PROVIDE_PAYMENT_PROOF=`please provide payment proof`;

//Subscription
const PLEASE_PROVIDE_SUBSCRIPTION_ID = `Please provide subscription id`;
const PLEASE_PROVIDE_SUBSCRIPTION_TYPE = `Please provide subscription type`;
const PLEASE_PROVIDE_SUBSCRIPTION_CATEGORY = `Please provide subscriptionCategory id`;
const PLEASE_PROVIDE_TEST_TYPE = `Please provide test type`;
const TEST_TYPE_MUST_BE_EMPTY = `testType not allowed`;
const CLASS_TYPE_MUST_BE_EMPTY = `class not allowed`;
const NAME_OF_INSTITUTION_MUST_BE_EMPTY = `nameOfInstitution not allowed`;
const HEAD_OF_INSTITUTION_MUST_BE_EMPTY = `headOfInstitution not allowed`;
const PLEASE_PROVIDE_GENDER = `Please provide gender`;
const PLEASE_PROVIDE_USER_ID = `Please provide user id`;
const PLEASE_PROVIDE_AUTO_RENEWAL = `Please provide auto renewal`;
const PLEASE_PROVIDE_SUBSCRIPTION_STATUS = `Please provide subscription status`;
const PLEASE_PROVIDE_PUBLIC_USER = `Please provide public user`;
const WE_CANNOT_FIND_THE_PRODUCT = `Sorry, we can't find the product`;
const WE_CANNOT_FIND_THE_STATE = `Sorry, we can't find the state`;
const SUBSCRIPTION_TYPE_YEARLY = `Yearly`;
const SUBSCRIPTION_TYPE_LIFE = `Life`;
const SUBSCRIPTION_CREATED = `Subscription created successfully`;
const SUBSCRIPTION_RETRIEVED = `Subscription retried successfully`;
const SUBSCRIPTION_UPDATED = `Subscription Updated Successfully`;
const SUBSCRIPTION_DELETED = `Subscription Deleted Successfully`;
const SUBSCRIPTION_COUNT = `retrieved successfully`;
const SUBSCRIPTION_DISTRICT_REQUIRED = "DistrictId is required";
const WE_CANNOT_FIND_YOUR_SUBSCRIPTION = `Sorry, we can't find your subscription`;
const INVALID_DISTRICT_ID = 'Please provide valid District Id';
const PLEASE_PROVIDE_MAGAZINE_ID = `Please provide magazine Id`;
const PLEASE_PROVIDE_PRODUCT_ID = `Please provide product Id`;
const PLEASE_PROVIDE_CLASS = `Please provide class`;
const PLEASE_PROVIDE_NAME_OF_INSTITUTION = `Please provide nameOfInstitution`;
const PLEASE_PROVIDE_HEAD_OF_INSTITUTION = `Please provide headOfInstitution`;
const SUBSCRIPTION = `Subscription`;
const TENANT_ID_REQUIRED = `Tenant Id is required`;
const STATE_ID_REQUIRED = `State ID is required.`;
const MAGAZINE_ID_REQUIRED = `Magazine ID is required.`;
const BOTH_OFFLINE_ONLINE_CANNOT_FALSE = `Both offline and online cannot be false.`;
const BOTH_OFFLINE_ONLINE_CANNOT_TRUE = `Both offline and online cannot be true.`;
const TYPE_CONTAIN_INVALID = `type contains an invalid value`;
const AT_LEAST_ONE_OF_OFFLINE_OR_ONLINE_MUST_TRUE = `At least one of offline or online must be true.`;
const TEST_TYPE_REQUIRED = `TestType is required.`;
const PLEASE_PROVIDE_REMARKS = `Please Provide Remarks`;
const SUBSCRIPTION_STATUS_UPDATED_SUCCESSFULLY = `Subscription Status Updated Successfully`;
const THULIR_FORM_CREATED_SUCCESSFULLY = `ThulirForm created successfully`;
const MEMBERSHIP_CREATED = "Membership Form created successfully";
const MEMBERSHIP_PAYMENT_STATUS_PAYMENT_SUCCESS = `Membership payment status updated successfully`
const MEMBERSHIP_NOT_FOUND = `Member not found`
const INVALID_PAYMENT_STATUS = `Invalid payment status`;
const PENDING = `Pending`;
const COMPLETED = `Completed`;
const MEMBERSHIP_RETRIEVED_SUCCESSFULLY = `Membership retrieved successfully`;
const MOBILE_NUMBER_ALREADY_REGISTERED = `Mobile number already registered`;
const THULIR_FORM_NOT_FOUND = `ThulirForm not found`;
const THULIR_FORM_PAYMENT_STATUS_UPDATED_SUCCESSFULLY = `ThulirForm payment status updated successfully`;
const THULIR_MEMBERS_lISTED_SUCCESSFULLY = `Thulir member Listed successfully`
const THULIR_MEMBERS_RETRIEVED_SUCCESSFULLY = `Thulir member retrieved successfully`

const PLEASE_PROVIDE_COUNTRY_CODE = `Please Provide CountryCode`;
const PLEASE_PROVIDE_DISTRICT_CODE = `Please Provide DistrictCode`;
const CANT_EDIT_TENANT_ID = `Can't Edit TenantId`;
const CANT_EDIT_IS_ACTIVE = `Can't Edit isActive field`;
const CANT_EDIT_COUNTRY_ID = `Can't Edit CountryId`;
const INVALID_COUNTRY_CODE = `Please Provide Valid CountryCode`;
const INVALID_DISTRICT_CODE = `Please Provide Valid DistrictCode`;
const INVALID_STATE_CODE = `Please Provide Valid StateCode`;
const PLEASE_PROVIDE_TENANT_ID = `Please Provide TenantId`;
const PLEASE_PROVIDE_COUNTRY_ID = `Please Provide CountryId`;
const PLEASE_PROVIDE_STATE_ID = `Please Provide StateId`;
const NUMBERS_ONLY = `Number should only have digits`;
const PLEASE_PROVIDE_PASSWORD = `please provide password`;
const PLEASE_PROVIDE_VALID_PHONE_NUMBER = `Please Fill a valid Phone Number`;
const PLEASE_PROVIDE_VALID_LANDLINE_NUMBER = `Please Fill a valid contact Number`;
const PLEASE_PROVIDE_CONTACT_OR_LANDLINE = `Please Provide Phone number or Landline`;
const PLEASE_PROVIDE_STRONG_PASSWORD = `The Password must contain at least 6 characters, including uppercase, lowercase, numbers and special characters`;
const PLEASE_PROVIDE_VALID_DATE = `Please Provide Valid Date`;
const PLEASE_PROVIDE_UPDATED_BY = `Please Provide UpdatedBy`;
const PLEASE_PROVIDE_UPDATED_DATE = `Please Provide Updated Date`;
const PLEASE_PROVIDE_CREATED_DATE = `Please Provide Created Date`;
const PLEASE_PROVIDE_START_DATE = `Please Provide start Date`;
const PLEASE_PROVIDE_END_DATE = `Please Provide end Date`;
const PLEASE_PROVIDE_RECOVERED_IMAGES =
  "Please provide the recovered images' IDs.";
const PLEASE_PROVIDE_VALID_RECOVERED_IMAGES =
  "Recovered images must be an array of valid IDs.";
const PLEASE_PROVIDE_REMOVED_IMAGES = "Please provide the removed images' IDs.";
const PLEASE_PROVIDE_VALID_REMOVED_IMAGES =
  "Removed images must be an array of valid IDs.";
const DUPLICATE_VALUE = `Duplicate value entered for`;
const CHOOSE_ANOTHER_FIELD = `field, choose another value`;
const IS_NOT_SUPPORTED = `is not supported`;
const INVALID_GENDER_TYPE =`Invalid gender type`;
const HAS_VALID_INPUT = "has invalid input";
const ALREADY_EXISTS = "already exists";
const CATEGORY_ALREADY_EXISTS= " categoryName: already exists";
const RECORD_DOES_NOT_FOUND = "record does not found";
const RECORD_DOES_NOT_BELONGS_TO_YOU = `Record does not belongs to you`;
const RECORD_DOES_NOT_BELONGS_TO_THE_SPECIFIED_STATE_ID = 'Record does not belongs to the specified state id';
const RECORD_DOES_NOT_BELONGS = `Record does not belongs to`;
const MAY_INACTIVE = `or it may inactive`;
const INVALID_PRODUCT_ID = `Invalid product id`;
const INVALID_STATE_ID = `Invalid state id`;
const INVALID_TYPE = `Invalid type`;
const MAIL = `gmail`;
const MALE = `Male`;
const IN_ACTIVE = `InActive`;
const ACTIVE = `Active`;
const EXPIRED = `Expired`;
const ON_HOLD = `OnHold`;
const APPROVED = `Approved`;
const NEW = `New`;
const FEMALE = `Female`;
const TRANSGENDER = `Transgender`;
const MONTHLY = `Monthly`;
const WEEKLY = `Weekly`;
const YEARLY = `Yearly`;
const PRODUCT_TYPE = `PRODUCT_TYPE`;
const GENRE = `GENRE`;
const TEST_TYPE = `TEST`;
const BOOK = `BOOK`;
const MAGAZINE = `MAGAZINE`;
const TRANSPORTER_HOST = `smpt.gmail.com`;
const SENDER_MAIL_ADDRESS = `contact@apsilabs.com`;
const SENDER_MAIL_PASSWORD = `vlir dpsv hhbt ufgl`;
const WELCOME_TEMPLATE_FILE_NAME = `../utils/templates/welcome.html`;
const FORGOT_PASSWORD_HTML_TEMPLATE = `../utils/templates/forgot-password.html`;
const MAIL_SUBJECT = `Hello `;
const MAIL_TEXT = `Nodemailer Sample`;
const HIT_THE_SERVER = `Hit the server`;
const TEST = "test";
const OPEN_API_VERSION = `3.0.0`;
const APP_NAME = `User Management API`;
const APP_DESCRIPTION = `A Simple Express User Management API`;
const APP_VERSION = `1.0.0`;
const HTTP = `http`;
const BEARER = `bearer`;
const JWT = `JWT`;
const URL = `http://localhost:8000`;
const LOCAL_DOMAIN = `http://localhost:3000`;
const PASSWORD_SETUP_ROUTE = `/passwordsetup?token=`;
const EMAIL_SEND = `Email sent successfully:`;
const REPLACE_EMAIL_USERNAME = `z1z`;
const INFO_LOG_FILE_PATH = `/../logs/infoLog.log`;
const ERROR_LOG_FILE_PATH = `/../logs/errorLog.log`;
const INFO = `info`;
const ERROR = `error`;
const DEBUG = `debug`;
const FIELD_USER_ROLE_ID = `userRoleId`;
const STATE = `State`;
const DISTRICT = `District`;
const COUNTRY = `Country`;
const TENANT = `Tenant`;
const PRODUCT = `Product`;
const THULIR_FORM=`ThulirForm`;
const ARASUPALLI=`arasupalli`;
const ARASUTHAVIPALLI=`arasudhaviPalli`;
const THANIYARPALLI=`thaniyarPalli`;
const SCHOOL='school';
const VILLAGE=`village`;
const ORUNGINAIPALAR='organizer';
const ARASUVELAI = 'arasuvelai';
const THANIYARPANI = 'thaniyarpani';
const ARASUPALLI_AASIRIYAR = 'arasupalli aasiriyar';
const THANIYARPALLI_AASIRIYAR = 'thaniyarpalli aasiriyar';
const ARASUKALOORI_AASIRIYAR = 'arasukaloori aasiriyar';
const THANIYARKALOORI_AASIRIYAR = 'thaniyarkaloori aasiriyar';
const KALAI_ARIVIYAL_KALOORI_MAANAVAR = 'kalai ariviyal kaloori maanavar';
const PORIYIYAL_MAANAVAR = 'poriyiyal maanavar';
const AAIVU_MAANAVAR = 'aaivu maanavar';
const MARUTHUVA_MAANAVAR = 'maruthuva maanavar';
const SATTA_KALOORI_MAANAVAR ='satta kaloori maanavar'
const PALLI_MAANAVAR = 'palli maanavar';
const SUYATHOZHIL = 'suyathozhil';
const OOVIYAM = 'ooviyam'
const KATTURAI = 'katturai'
const ELIYA_PARISODHANAIGAL ='eliya parisodhanaigal'
const KAVIDHAI = 'kavidhai'
const THUNUKUGAL = 'thunukugal'
const KADHAIGAL = 'kadhaigal'
const PUGAIPADANGAL = 'pugaipadangal'
const PUTHAGANGAL_VASITHAL = 'puthagangal vasithal'
const URAIYATRUDHAL = 'uraiyatrudhal'
const NAADAKA_KALAIGNAR = 'naadaka kalaignar'
const KARUTHARANGUGAL = 'karutharangugal'
const PAYIRCHI_PATTARAIGAL = 'payirchi pattaraigal'
const THULIR_VINADI_VINA = 'thulir vinadi vina'
const DHESIYA_KULANTHAIGAL_ARIVIYAL_MAANADU = 'dhesiya kulanthaigal ariviyal maanadu'
const THULIR_KULANDHAIGAL_ARIVIYAL_THIRUVIZHA = 'thulir kulandhaigal ariviyal thiruvizha'
const THULIR_THIRANARIDHAL_THERVU = 'thulir thiranaridhal thervu'
const KARUTHARANGUGAL_PAYIRCHIGAL_VAASIPU_MUGAAMGAL = 'karutharangugal, payirchigal, vaasipu mugaamgal'
const ITHUVARAI_NIGALVUGALIL_PANGERKAVILLAI = 'ithuvarai nigalvugalil pangerkavillai'
const PAYMENT_STATUS_REQUIRED = `PaymentStatus is required`
const THULIR_MEMBER_NOT_FOUND = `Thulir member not found`
const THULIR_MEMBER_STATUS_UPDATED = `Thulir member status Updated successfully`
const INVALID_PAYMENT_REFERENCE_ID = `Provide valid payment reference ID`
const PAYMENT_ID_REQUIRED_TO_ACTIVATE = `Payment details required to activate member.`
const MEMBERSHIP_STATUS_UPDATED_SUCCESSFULLY = `Membership status updated successfully`
const PAYMENT_WEBHOOK_RECEIVED_SUCCESSFULLY = `Webhook received`
const CANNOT_CREATE_SUBSCRIPTION_FOR_THIS_DISTRICT = `Cannot create subscription for this district`;
const YOU_CANNOT_DELETED_THIS_SUBSCRIPTION = `You cannot delete this subscription`;
const YOU_CANNOT_MODIFY_THIS_SUBSCRIPTION = `You cannot modify this subscription`;



//fields
const FIELD_STATE_ID = `stateId`;
const FIELD_CATEGORY_ID = `categoryId`;

const CATEGORY = `Category`;
//Collections
const COLLECTION_USERS = `user`;
const COLLECTION_USER_ROLE = `userRole`;
const COLLECTION_ROLE = `role`;
const COLLECTION_USER_ADDRESS = `userAddress`;
const COLLECTION_TENANT = `tenant`;
const COLLECTION_COUNTRY = `country`;
const COLLECTION_STATE = `state`;
const COLLECTION_DISTRICT = `district`;
const COLLECTION_MEMBERSHIP = 'membership';
const COLLECTION_SUBSCRIPTION = `subscription`;
const COLLECTION_SUBSCRIBER = `subscriber`;
const COLLECTION_MAGAZINE = `magazine`;
const COLLECTION_CATEGORY = `category`;
const COLLECTION_PRODUCT = `product`;
const COLLECTION_REVIEW = `review`;
const COLLECTION_CART = `cart`;
const COLLECTION_ORDER = `order`;
const COLLECTION_ORDER_ITEM = `orderItem`;
const COLLECTION_PRODUCT_IMAGE = `productImage`;
const COLLECTION_PROFILE_IMAGE = `profileImage`;
const COLLECTION_THULIR_FORM='thulirForm';
const COLLECTION_SEQUENCE="sequence";
const COLLECTION_THULIR_TALENT_TEST="thulirTalentTest"

//error message
const INVALID_PAYLOAD = `Invalid payload received`;
const SOME_SUBSCRIPTION_FAILED = "Some subscription requests failed due to invalid data"
const INVALID_IMAGE = `upload at least one image`;
const INVALID_PROFILE_IMAGE = 'Multiple uploads are not allowed. Upload one image.';
const MULTIPLE_IMAGE = `Upload is limited to one image at a time`;
const INVALID_FILE_TYPE ='Invalid file type! Only JPEG and PNG are allowed';
const USER_NOT_FOUND_OR_INVALID = `User not found or invalid user`;
const INVALID_TOKEN = `Invalid token`;
const TOKEN_REQUIRED = "A token is required for authentication";
const PASSWORD_RESET_LINK_INVALID = `Reset link is invalid or expired`;
const INVALID_CREDENTIAL = `Invalid Email or Password`;
const BLACKLISTED = `You are blacklisted, Try again after one minute.`;
const NOT_AUTHORIZE = `Not authorize to access this route`;
const INVALID_TENANT = `The tenant record does not found`;
const TENANT_NOT_RELATED = `The tenant does not related to you`;
const PRODUCT_NOT_RELATED_TENANT = `The product does not related to your tenant`;
const PRODUCT_NOT_RELATED_STATE = `The product does not related to your state`;
const CANT_UPDATE_SUBSCRIPTION = `Cant update approved or onHold subscription`;
const DISTRICT_NOT_RELATED = `District not related to you`;
const CANT_CREATE_DISTRICT = `Cant create other state district`;
const CANT_UPDATE_DISTRICT = `Cant update other state district`;
const CANT_DELETE_DISTRICT = `Cant delete other state district`;
const CANT_LIST_DISTRICT = `Cant list other state district`;
const CANT_VIEW_DISTRICT = `Cant view other state district`;
const CANT_VIEW_CATEGORY = `Cant view category for other tenant`;
const PERMISSION_DENIED = `Category only for super admin and state admin`;
const CATEGORY_ASSOCIATED_WITH_OTHERS = `Can't delete associated category`;
const CATEGORY_ASSOCIATED_WITH_PRODUCTS = `Category associated with product`;
const COULD_NOT_DELETE_STATES_BECAUSE_OF_DISTRICTS = `Districts associated with states, so couldn't delete state`;
const COULD_NOT_DELETE_STATES_BECAUSE_OF_USERS = `Users associated with states, so couldn't delete state`;
const COULD_NOT_DELETE_STATES_BECAUSE_OF_SUBSCRIPTION = `Subscription associated with states, so couldn't delete state`;
const COULD_NOT_DELETE_PRODUCT_BECAUSE_OF_CARTS = `Carts associated with product, so couldn't delete product`;
const COULD_NOT_DELETE_PRODUCT_BECAUSE_OF_ORDERS = `Orders associated with product, so couldn't delete product`;
const COULD_NOT_DELETE_PRODUCT_BECAUSE_OF_ORDER_ITEMS = `Order items associated with product, so couldn't delete product`;
const PRODUCT_ASSOCIATED_REVIEWS_DELETION_FAILED = `Product associated reviews deletion failed`;
const USER_NOT_FOUND = `User Not Found`;
const CANNOT_DEACTIVATE_SELF='User cannot deleted self';
const USER_ALREADY_DELETED='User already soft deleted';
const CANNOT_DELETE_USER='Cannot delete this user'
const INVALID_CATEGORY = `The category record does not found`;
const NOT_AUTHORIZED_TO_ACCESS_THIS_ROUTE = `Not authorize to access this route`;
const INVALID_COMPLAINT_STATUS = `Invalid complaint status`;
//response message
const FORGOT_PASSWORD_RESPONSE = `Forgot password mail sent successfully, please check the email`;
const PASSWORD_ALREADY_UPDATED = `Password already updated`;
const TOKEN_VERIFICATION_MESSAGE = `Token verified successfully`;
const VALID_TOKEN = `Token is Valid`;
const USER_LISTED = `User listed successfully`;
const MEMBERSHIP_LISTED = `MemberShip User listed successfully`;
const PROFILE_LISTED = `User profile listed successfully`
const REQUEST_SEND_CHECK_EMAIL = `Request Send Check Your Email`;
const COMPLAIN_RAISED_SUCCESSFULLY = `Complaint raised Successfully`;
const COMPLAIN_RESOLVED_SUCCESSFULLY = `Complaint resolved Successfully`;
//mail subject
const WELCOME_EMAIL_SUBJECT = `Ready to dive in? Let’s get started with TNSF!`;
const FORGOT_PASSWORD_SUBJECT = `Forgot Your Password? Let's Get You a New One`;


//fields
const REMOVE_FIELDS_FOR_TEST_PRODUCT = [
  "isbn",
  "author",
  "publisher",
  "publishedDate",
];

//Role and Role Name
const SUPER_ADMIN_ROLE = `SUPER_ADMIN`;
const STATE_ADMIN_ROLE = `STATE_ADMIN`;
const DISTRICT_ADMIN_ROLE = `DISTRICT_ADMIN`;
const SUPER_ADMIN_ROLE_NAME = `SUPER ADMIN`;
const STATE_ADMIN_ROLE_NAME = `STATE ADMIN`;
const DISTRICT_ADMIN_ROLE_NAME = `DISTRICT ADMIN`;
const STATE_MEMBER_ROLE = `STATE_MEMBER`;
const STATE_MEMBER_ROLE_NAME = `STATE MEMBER`;
const DISTRICT_MEMBER_ROLE = `DISTRICT_MEMBER`;
const DISTRICT_MEMBER_ROLE_NAME = `DISTRICT MEMBER`;
const MEMBER_ROLE = `MEMBER`;
const MEMBER_ROLE_NAME = `MEMBER`;

//Access
const CREATE_ACCESS = "create";
const EDIT_ACCESS = "edit";
const VIEW_ACCESS = "view";
const DELETE_ACCESS = "delete";
const COMMON_ACCESS = "common_access";
const APPROVE_ACCESS = "approve";

//magazine type
const THULIR_MAGAZINE = "Thulir";
const JANTAR_MANTAR_MAGAZINE = 'Jantar_mantar';
const BOTH = 'both';

const THULIR_CHILDREN_ROLE1 = "captain";
const THULIR_CHILDREN_ROLE2 = "vice_captain";
const THULIR_CHILDREN_ROLE3 = "member";

const RAISED = "Raised";
const RESOLVED = "Resolved";

const WEBSITE = "Website";
const PORTAL = "Portal";

//Seeding data
const TENANT_DATA = {
  tenantId: "T001",
  email: "tnsftest@gmail.com",
  streetAddress: "No:45 , Gowrivakkam",
  country: "India",
  city: "Chennai",
  state: "Tamil Nadu",
  postalCode: 600125,
  description: "TNSF Tenant",
};

const COUNTRY_ID = new ObjectId();
const COUNTRY_DATA = {
  _id: COUNTRY_ID,
  countryCode: "IN",
  countryName: "India",
  tenantId: TENANT_DATA.tenantId,
};

const STATE_ID = new ObjectId();
const STATE_DATA = {
  _id: STATE_ID,
  stateCode: "TN",
  stateName: "Tamil Nadu",
  countryId: COUNTRY_ID,
  tenantId: TENANT_DATA.tenantId,
};

// const STATE_ID = new ObjectId();
const SUPER_ADMIN_ROLE_ID = new ObjectId();
const STATE_ADMIN_ROLE_ID = new ObjectId();
const DISTRICT_ADMIN_ROLE_ID = new ObjectId();
const STATE_MEMBER_ROLE_ID = new ObjectId();
const DISTRICT_MEMBER_ID = new ObjectId();
const MEMBER_ROLE_ID = new ObjectId();
const ROLE_DATA = [
  {
    _id: SUPER_ADMIN_ROLE_ID,
    role: SUPER_ADMIN_ROLE,
    roleName: SUPER_ADMIN_ROLE_NAME,
    tenantId: TENANT_DATA.tenantId,
  },
  {
    _id: STATE_ADMIN_ROLE_ID,
    role: STATE_ADMIN_ROLE,
    roleName: STATE_ADMIN_ROLE_NAME,
    tenantId: TENANT_DATA.tenantId,
  },
  {
    _id: DISTRICT_ADMIN_ROLE_ID,
    role: DISTRICT_ADMIN_ROLE,
    roleName: DISTRICT_ADMIN_ROLE_NAME,
    tenantId: TENANT_DATA.tenantId,
  },
  {
    _id: STATE_MEMBER_ROLE_ID,
    role: STATE_MEMBER_ROLE,
    roleName: STATE_MEMBER_ROLE_NAME,
    tenantId: TENANT_DATA.tenantId,
  },
  {
    _id: DISTRICT_MEMBER_ID,
    role: DISTRICT_MEMBER_ROLE,
    roleName: DISTRICT_MEMBER_ROLE_NAME,
    tenantId: TENANT_DATA.tenantId,
  },
  {
    _id: MEMBER_ROLE_ID,
    role: MEMBER_ROLE,
    roleName: MEMBER_ROLE_NAME,
    tenantId: TENANT_DATA.tenantId,
  },
];

const STATE_ADMIN_USER_ID = new ObjectId();
const SUPER_ADMIN_USER_ID = new ObjectId();
const USER_ADDRESS_ID = new ObjectId();
const STATE_ADMIN_USER_ROLE_ID = new ObjectId();
const SUPER_ADMIN_USER_ROLE_ID = new ObjectId();
const STATE_ADMIN_USER_DATA = {
  _id: STATE_ADMIN_USER_ID,
  email: "stateadmin@gmail.com",
  firstName: "state",
  lastName: "admin",
  gender: "Male",
  phoneNumber: "7890527891",
  contactNumber: "7890527891",
  dateOfBirth: "2003-02-28",
  password: "Apsi@123",
  userRoleId: STATE_ADMIN_USER_ROLE_ID,
  userAddressId: USER_ADDRESS_ID,
  tenantId: TENANT_DATA.tenantId,
};

const SUPER_ADMIN_USER_DATA = {
  _id: SUPER_ADMIN_USER_ID,
  email: "superadmin@gmail.com",
  firstName: "super",
  lastName: "admin",
  gender: "Male",
  phoneNumber: "7890527891",
  contactNumber: "7890527891",
  dateOfBirth: "2003-02-28",
  password: "Apsi@123",
  userRoleId: SUPER_ADMIN_USER_ROLE_ID,
};

const USER_ADDRESS_DATA = {
  _id: USER_ADDRESS_ID,
  userId: STATE_ADMIN_USER_ID,
  fullName: "state admin",
  phoneNumber: "7890527891",
  contactNumber: "7890527891",
  streetAddress: "No:2 , nandhivaram",
  city: "Chennai",
  state: "Tamil Nadu",
  postalCode: 602303,
  country: "India",
  tenantId: TENANT_DATA.tenantId,
};

const USER_ROLE_DATA = {
  _id: STATE_ADMIN_USER_ROLE_ID,
  userId: STATE_ADMIN_USER_ID,
  roleId: STATE_ADMIN_ROLE_ID,
  stateId: STATE_ID,
};

const USER_ROLE_DATA_TWO = {
  _id: SUPER_ADMIN_USER_ROLE_ID,
  userId: SUPER_ADMIN_USER_ID,
  roleId: SUPER_ADMIN_ROLE_ID,
};

const POSSIBLE_STATUSES = ["OnHold", "Approved", "New"];
const TNSF_PRODUCT_ID = [4116,3254,7078,2888,2705,2706,3576];

module.exports = {
  AUTH_FAILED,
  CREATE_ONLY_DISTRICT_MEMBER,
  SOMETHING_WENT_WRONG,
  COLLECTION_PROFILE_IMAGE,
  MULTIPLE_IMAGE,
  USER_ID_EXIST,
  PROFILE_IMAGE,
  ITEM_NOT_FOUND,
  TOKEN_NOT_FOUND,
  ROUTE_NOT_FOUND,
  DISTRICT_REQUIRED,
  DISTRICT_CODE_EXIST,
  SUBSCRIPTION_COUNT,
  SUBSCRIPTION_DISTRICT_REQUIRED,
  SUBSCRIBE_AUTO_RENEWAL,
  SUBSCRIBE_MAGAZINE,
  SUBSCRIBE_PRICE,
  SUBSCRIBE_TYPE,
  EMAIL_ALREADY_EXISTS,
  PLEASE_PROVIDE_ROLE_ID,
  PLEASE_PROVIDE_VALID_COUNTRY,
  PLEASE_PROVIDE_VALID_STATE,
  PLEASE_PROVIDE_OCCUPATION,
  PLEASE_PROVIDE_WORK_LOCATION,
  PLEASE_PROVIDE_VALID_CITY,
  PLEASE_PROVIDE_POSTAL_CODE,
  PLEASE_PROVIDE_VALID_POSTAL_CODE,
  PLEASE_PROVIDE_PIN_CODE,
  PLEASE_PROVIDE_VALID_PIN_CODE,
  ONLY_ONE_IDENTIFIER,
  WRONG_PASSWORD,
  OLD_PASSWORD_WRONG,
  DISTRICT_DELETION_FAILED_DUE_TO_USER,
  DISTRICT_DELETION_FAILED_DUE_TO_USER,
  COUNTRY_DELETION_FAILED,
  PASSWORD_CHANGED_SUCCESS,
  PROVIDE_ID,
  PROVIDE_OLD_NEW_PASSWORD,
  PROVIDE_OLD_PASSWORD,
  PROVIDE_ID_NEW_PASSWORD,
  PROVIDE_NEW_PASSWORD,
  PROVIDE_ID_OLD_NEW_PASSWORD,
  BLACKLISTED,
  INVALID_CREDENTIAL,
  PROVIDE_ID_OLD_PASSWORD,
  USER,
  LOGIN_SUCCESS,
  UPDATE_SUCCESS,
  DELETE_SUCCESS,
  DELETED_SUCCESSFULLY,
  USER_ACTIVATED_SUCCESS,
  UPDATED_SUCCESSFULLY,
  CANT_VIEW_DISTRICT,
  INVALID_PROFILE_IMAGE,
  CANT_LIST_DISTRICT,
  CANT_DELETE_DISTRICT,
  CANT_UPDATE_DISTRICT,
  CANT_CREATE_DISTRICT,
  DISTRICT_NOT_RELATED,
  INVALID_TENANT,
  TENANT_NOT_RELATED,
  PRODUCT_NOT_RELATED_TENANT,
  PRODUCT_NOT_RELATED_STATE,
  CANT_UPDATE_SUBSCRIPTION,
  RETRIEVED_SUCCESSFULLY,
  CREATED_SUCCESSFULLY,
  USER_PAGE,
  SUCCESS,
  NOT_AUTHORIZE,
  PROFILE_CREATED,
  INVALID_IMAGE,
  INVALID_FILE_TYPE,
  USER_NOT_FOUND,
  CANNOT_DEACTIVATE_SELF,
  USER_ALREADY_DELETED,
  CANNOT_DELETE_USER,
  COULD_NOT_DELETE_STATES_BECAUSE_OF_SUBSCRIPTION,
  COULD_NOT_DELETE_STATES_BECAUSE_OF_USERS,
  COULD_NOT_DELETE_STATES_BECAUSE_OF_DISTRICTS,
  COULD_NOT_DELETE_PRODUCT_BECAUSE_OF_ORDER_ITEMS,
  COULD_NOT_DELETE_PRODUCT_BECAUSE_OF_ORDERS,
  COULD_NOT_DELETE_PRODUCT_BECAUSE_OF_CARTS,
  PRODUCT_ASSOCIATED_REVIEWS_DELETION_FAILED,
  PRODUCT_LISTED,
  MESSAGE,
  USERID,
  IS_FORGET,
  VALIDATION_ERROR,
  JWT_ERROR,
  INVALID_JWT,
  VALID_TOKEN,
  CAST_ERROR,
  PROFILE_UPDATED,
  UNAUTHORIZED_UPDATE_FIELDS,
  ERR_ASSERTION,
  PLEASE_PROVIDE_EMAIL,
  PLEASE_PROVIDE_FIRST_NAME,
  PLEASE_PROVIDE_MOBILE_NUMBER,
  PLEASE_PROVIDE_NAME,
  PLEASE_PROVIDE_FULLNAME,
  PLEASE_PROVIDE_GUARDIAN_NAME,
  PLEASE_PROVIDE_ADDRESS,
  PLEASE_PROVIDE_CITY,
  INVALID_SCHOOL_TYPE,
  INVALID_SCHOOL_NAME,
  INVALID_LOCATION,
  INVALID_REG_NO,
  INVALID_GUIDE_CONTACT,
  PLEASE_PROVIDE_STATE_CODE,
  PLEASE_PROVIDE_STATUS,
  PLEASE_PROVIDE_STATE,
  PLEASE_PROVIDE_COUNTRY,
  PLEASE_PROVIDE_PHONE,
  NUMBERS_ONLY,
  SUBSCRIPTION_RETRIEVED,
  PLEASE_PROVIDE_STRONG_PASSWORD,
  PLEASE_PROVIDE_PASSWORD,
  PLEASE_PROVIDE_CONTACT_OR_LANDLINE,
  PLEASE_PROVIDE_VALID_LANDLINE_NUMBER,
  PLEASE_PROVIDE_VALID_PHONE_NUMBER,
  PLEASE_PROVIDE_UPDATED_DATE,
  PLEASE_PROVIDE_END_DATE,
  PLEASE_PROVIDE_START_DATE,
  PLEASE_PROVIDE_CREATED_DATE,
  PLEASE_PROVIDE_UPDATED_BY,
  PLEASE_PROVIDE_VALID_DATE,
  PLEASE_PROVIDE_CONTACT,
  PLEASE_PROVIDE_VALID_DOB,
  PLEASE_PROVIDE_VALID_DOB_18,
  PLEASE_PROVIDE_STATE_ID,
  PLEASE_PROVIDE_RECOVERED_IMAGES,
  PLEASE_PROVIDE_VALID_RECOVERED_IMAGES,
  PLEASE_PROVIDE_REMOVED_IMAGES,
  PLEASE_PROVIDE_VALID_REMOVED_IMAGES,
  INVALID_DISTRICT_CODE,
  PLEASE_PROVIDE_DISTRICT_CODE,
  PLEASE_PROVIDE_DESCRIPTION,
  PLEASE_PROVIDE_DISTRICT_NAME,
  PLEASE_PROVIDE_DISTRICT_ID,
  PLEASE_PROVIDE_COUNTRY_NAME,
  PLEASE_PROVIDE_TITLE,
  PLEASE_PROVIDE_COVER_IMAGE_URL,
  PLEASE_PROVIDE_PRICE,
  PLEASE_PROVIDE_SINGLE_SUBSCRIPTION_COUNT,
  PLEASE_PROVIDE_BULK_SUBSCRIPTION_COUNT,
  PLEASE_PROVIDE_NO_OF_SUBSCRIPTION,
  PLEASE_PROVIDE_VALID_PRICE,
  PLEASE_PROVIDE_VALID_STOCK_QUANTITY,
  PLEASE_PROVIDE_LANGUAGE,
  PROVIDE_VALID_SUB_FREQUENCY,
  PLEASE_PROVIDE_AVAILABILITY,
  PLEASE_PROVIDE_VALID_AVAILABILITY,
  PLEASE_PROVIDE_AGE_GROUP,
  PLEASE_PROVIDE_AGE,
  PLEASE_PROVIDE_CATEGORY_ID,
  PLEASE_PROVIDE_CATEGORY_ID_OF_CATEGORY_GENRE_TYPE,
  PLEASE_PROVIDE_ISBN,
  PLEASE_PROVIDE_AUTHOR_NAME,
  PLEASE_PROVIDE_PUBLISHER_NAME,
  PLEASE_PROVIDE_TYPE,
  PLEASE_PROVIDE_STOCK_QUANTITY,
  PLEASE_PROVIDE_VALID_PUBLISHED_DATE,
  PLEASE_PROVIDE_INTERESTED_AREA,
  PLEASE_PROVIDE_REGISTRATION_DETAILS,
  PLEASE_PROVIDE_REGISTRATION_BANK_DETAILS,
  PLEASE_PROVIDE_PARTICIPATION,
  PLEASE_SELECT_THE_OPTION,
  PLEASE_PROVIDE_CATEGORY_NAME,
  PLEASE_PROVIDE_CATEGORY_TYPE,
  PLEASE_PROVIDE_OLD_PASSWORD,
  PLEASE_PROVIDE_NEW_PASSWORD,
  PLEASE_PROVIDE_CONFIRM_PASSWORD,
  PASSWORD_MISMATCH,
  SAME_PASSWORD_ERROR,
  INCORRECT_PASSWORD,
  PASSWORD_UPDATED_SUCCESS,
  PLEASE_PROVIDE_VILLAGE_CITY,
  PLEASE_PROVIDE_LOCATION,
  PLEASE_PROVIDE_ILLAM_NAME,
  PLEASE_PROVIDE_REG_NO,
  PLEASE_PROVIDE_REG_DATE,
  PLEASE_PROVIDE_GUIDE_NAME,
  PLEASE_PROVIDE_GUIDE_CONTACT,
  PLEASE_PROVIDE_CHILD_COORDINATOR,
  PLEASE_PROVIDE_DIST_COORDINATOR_NAME,
  PLEASE_PROVIDE_PAYMENT_PROOF,

  PLEASE_PROVIDE_SUBSCRIPTION_ID,
  PLEASE_PROVIDE_SUBSCRIPTION_TYPE,
  PLEASE_PROVIDE_SUBSCRIPTION_CATEGORY,
  PLEASE_PROVIDE_TEST_TYPE,
  TEST_TYPE_MUST_BE_EMPTY,
  HEAD_OF_INSTITUTION_MUST_BE_EMPTY,
  NAME_OF_INSTITUTION_MUST_BE_EMPTY,
  CLASS_TYPE_MUST_BE_EMPTY,
  PLEASE_PROVIDE_GENDER,
  PLEASE_PROVIDE_USER_ID,
  PLEASE_PROVIDE_AUTO_RENEWAL,
  PLEASE_PROVIDE_SUBSCRIPTION_STATUS,
  PLEASE_PROVIDE_PUBLIC_USER,
  WE_CANNOT_FIND_THE_PRODUCT,
  WE_CANNOT_FIND_THE_STATE,
  SUBSCRIPTION_TYPE_YEARLY,
  SUBSCRIPTION_TYPE_LIFE,
  INVALID_DISTRICT_ID,
  SUBSCRIPTION_DELETED,
  SUBSCRIPTION_UPDATED,
  SUBSCRIPTION_CREATED,
  WE_CANNOT_FIND_YOUR_SUBSCRIPTION,
  PLEASE_PROVIDE_MAGAZINE_ID,
  PLEASE_PROVIDE_PRODUCT_ID,
  PLEASE_PROVIDE_CLASS,
  PLEASE_PROVIDE_NAME_OF_INSTITUTION,
  PLEASE_PROVIDE_HEAD_OF_INSTITUTION,
  SUBSCRIPTION,
  TENANT_ID_REQUIRED,
  TEST_TYPE_REQUIRED,
  AT_LEAST_ONE_OF_OFFLINE_OR_ONLINE_MUST_TRUE,
  BOTH_OFFLINE_ONLINE_CANNOT_TRUE,
  TYPE_CONTAIN_INVALID,
  BOTH_OFFLINE_ONLINE_CANNOT_FALSE,
  MAGAZINE_ID_REQUIRED,
  STATE_ID_REQUIRED,
  NEW,
  ON_HOLD,
  APPROVED,
  PLEASE_PROVIDE_REMARKS,
  SUBSCRIPTION_STATUS_UPDATED_SUCCESSFULLY,
  THULIR_FORM_CREATED_SUCCESSFULLY,
  MEMBERSHIP_CREATED,

  PLEASE_PROVIDE_CATEGORY_ID,
  INVALID_CATEGORY_NAME,
  INVALID_COUNTRY_CODE,
  INVALID_COUNTRY_NAME,
  PLEASE_PROVIDE_COUNTRY_CODE,
  CANT_EDIT_COUNTRY_ID,
  CANT_EDIT_IS_ACTIVE,
  CANT_EDIT_TENANT_ID,
  PLEASE_PROVIDE_COUNTRY_ID,
  PLEASE_PROVIDE_TENANT_ID,
  DUPLICATE_VALUE,
  CHOOSE_ANOTHER_FIELD,
  IS_NOT_SUPPORTED,
  INVALID_GENDER_TYPE,
  RECORD_DOES_NOT_BELONGS,
  RECORD_DOES_NOT_BELONGS_TO_YOU,
  CREATE_ONLY_STATE_MEMBER,
  RECORD_DOES_NOT_BELONGS_TO_THE_SPECIFIED_STATE_ID,
  RECORD_DOES_NOT_FOUND,
  MAY_INACTIVE,
  INVALID_PRODUCT_ID,
  INVALID_STATE_ID,
  INVALID_TYPE,
  MAIL,
  TRANSGENDER,
  FEMALE,
  NEW,
  APPROVED,
  ON_HOLD,
  EXPIRED,
  IN_ACTIVE,
  ACTIVE,
  MALE,
  YEARLY,
  WEEKLY,
  MONTHLY,
  GENRE,
  PRODUCT_TYPE,
  TEST_TYPE,
  BOOK,
  MAGAZINE,
  TRANSPORTER_HOST,
  SENDER_MAIL_ADDRESS,
  SENDER_MAIL_PASSWORD,
  INVALID_DISTRICT_NAME,
  INVALID_STATE_NAME,
  INVALID_STATE_CODE,
  WELCOME_TEMPLATE_FILE_NAME,
  MAIL_SUBJECT,
  MAIL_TEXT,
  TEST,
  USER_LISTED,
  MEMBERSHIP_LISTED,
  HIT_THE_SERVER,
  OPEN_API_VERSION,
  APP_NAME,
  APP_DESCRIPTION,
  APP_VERSION,
  HTTP,
  LOCAL_DOMAIN,
  PASSWORD_SETUP_ROUTE,
  URL,
  JWT,
  BEARER,
  EMAIL_SEND,
  REPLACE_EMAIL_USERNAME,
  INFO_LOG_FILE_PATH,
  ERROR_LOG_FILE_PATH,
  INFO,
  ERROR,
  STATE,
  DISTRICT,
  COUNTRY,
  TENANT,
  PRODUCT,
  THULIR_FORM,
  ARASUPALLI,
  ARASUTHAVIPALLI,
  THANIYARPALLI,
  SCHOOL,
  VILLAGE,
  ORUNGINAIPALAR,
  ARASUVELAI,
  THANIYARPANI,
  ARASUPALLI_AASIRIYAR,
  THANIYARPALLI_AASIRIYAR,
  ARASUKALOORI_AASIRIYAR,
  THANIYARKALOORI_AASIRIYAR,
  KALAI_ARIVIYAL_KALOORI_MAANAVAR,
  PORIYIYAL_MAANAVAR,
  AAIVU_MAANAVAR,
  MARUTHUVA_MAANAVAR,
  SATTA_KALOORI_MAANAVAR,
  PALLI_MAANAVAR,
  SUYATHOZHIL,
  OOVIYAM,
  KATTURAI,
  ELIYA_PARISODHANAIGAL,
  KAVIDHAI,
  THUNUKUGAL,
  KADHAIGAL,
  PUGAIPADANGAL,
  PUTHAGANGAL_VASITHAL,
  URAIYATRUDHAL,
  NAADAKA_KALAIGNAR,
  KARUTHARANGUGAL,
  PAYIRCHI_PATTARAIGAL,
  THULIR_VINADI_VINA,
  DHESIYA_KULANTHAIGAL_ARIVIYAL_MAANADU,
  THULIR_KULANDHAIGAL_ARIVIYAL_THIRUVIZHA,
  THULIR_THIRANARIDHAL_THERVU,
  KARUTHARANGUGAL_PAYIRCHIGAL_VAASIPU_MUGAAMGAL,
  ITHUVARAI_NIGALVUGALIL_PANGERKAVILLAI,
  FIELD_USER_ROLE_ID,
  DEBUG,
  PLEASE_PROVIDE_VALID_EMAIL,
  COLLECTION_USERS,
  PASSWORD_ALREADY_UPDATED,
  FORGOT_PASSWORD_RESPONSE,
  INVALID_PAYLOAD,
  SOME_SUBSCRIPTION_FAILED,
  USER_NOT_FOUND_OR_INVALID,
  FORGOT_PASSWORD_HTML_TEMPLATE,
  FORGOT_PASSWORD_SUBJECT,
  REMOVE_FIELDS_FOR_TEST_PRODUCT,
  REQUEST_SEND_CHECK_EMAIL,
  TOKEN_VERIFICATION_MESSAGE,
  HAS_VALID_INPUT,
  CATEGORY_ALREADY_EXISTS,
  ALREADY_EXISTS,
  DISTRICT_NOT_FOUND,
  ROLE_NOT_FOUND,
  CANT_CREATE_MEMBER,
  CANT_CREATE_MEMBER_OR_SUPER_ADMIN,
  ONLY_STATE_ADMIN_AND_MEMBER,
  ONLY_DISTRICT_ADMIN_AND_MEMBER,
  STATE_NOT_FOUND,
  PRODUCT_NOT_FOUND,
  RECORD_NOT_FOUND,
  RECORDS_NOT_FOUND,
  INVALID_TOKEN,
  BEARER_TOKEN,
  TOKEN_REQUIRED,
  COUNTRY_CREATED,
  COUNTRY_LISTED,
  DISTRICT_CREATED,
  DISTRICT_LISTED,
  DISTRICT_UPDATED,
  DISTRICT_DELETED,
  MEMBERS_RETRIEVED,
  WE_CANNOT_FIND_YOUR_TENANT,
  CREATE_PRODUCT_ONLY_FOR_YOUR_TENANT,
  UPDATE_PRODUCT_ONLY_FOR_YOUR_TENANT,
  CREATE_USER_ONLY_FOR_YOUR_TENANT,
  CREATE_USER_ONLY_FOR_YOUR_COUNTRY,
  CREATE_USER_ONLY_FOR_YOUR_DISTRICT,
  CREATE_ONLY_DISTRICT_USER,
  ROLE_LISTED,
  COUNTRY_DELETED,
  COUNTRY_UPDATED,
  PASSWORD_RESET_LINK_INVALID,
  COLLECTION_USER_ROLE,
  COLLECTION_ROLE,
  COLLECTION_USER_ADDRESS,
  COLLECTION_TENANT,
  COLLECTION_COUNTRY,
  COLLECTION_STATE,
  COLLECTION_DISTRICT,
  COLLECTION_MEMBERSHIP,
  COLLECTION_MAGAZINE,
  COLLECTION_SUBSCRIPTION,
  COLLECTION_SUBSCRIBER,
  COLLECTION_CATEGORY,
  COLLECTION_PRODUCT,
  COLLECTION_REVIEW,
  COLLECTION_CART,
  COLLECTION_ORDER,
  COLLECTION_THULIR_FORM,
  COLLECTION_ORDER_ITEM,
  COLLECTION_PRODUCT_IMAGE,
  STATE_ADMIN_USER_DATA,
  USER_ADDRESS_DATA,
  USER_ROLE_DATA,
  USER_ROLE_DATA_TWO,
  SUPER_ADMIN_USER_DATA,
  TENANT_DATA,
  COUNTRY_DATA,
  STATE_DATA,
  ROLE_DATA,
  POSSIBLE_STATUSES,
  SUPER_ADMIN_ROLE,
  STATE_ADMIN_ROLE,
  DISTRICT_ADMIN_ROLE,
  SUPER_ADMIN_ROLE_NAME,
  STATE_ADMIN_ROLE_NAME,
  DISTRICT_ADMIN_ROLE_NAME,
  STATE_MEMBER_ROLE,
  STATE_MEMBER_ROLE_NAME,
  DISTRICT_MEMBER_ROLE,
  DISTRICT_MEMBER_ROLE_NAME,
  MEMBER_ROLE,
  MEMBER_ROLE_NAME,
  CREATE_ACCESS,
  EDIT_ACCESS,
  DELETE_ACCESS,
  VIEW_ACCESS,
  FIELD_CATEGORY_ID,
  FIELD_STATE_ID,
  COLLECTION_CATEGORY,
  INVALID_CATEGORY_ID,
  PRODUCT_IMAGE_UPLOAD_LIMIT,
  IMAGES_UPLOAD_TYPE_ERROR,
  IMAGES_UPLOAD_SIZE_LIMIT_EXCEED,
  INVALID_IMAGES_ID_FOR_PRODUCT,
  CANT_SUBSCRIBE_BOOK,
  CANNOT_UPLOAD_PRODUCT_IMAGES,
  CATEGORY_CREATED,
  CATEGORY_LISTED,
  CATEGORY_UPDATED,
  CATEGORY_DELETED,
  CANT_VIEW_CATEGORY,
  PERMISSION_DENIED,
  CATEGORY_ASSOCIATED_WITH_OTHERS,
  COLLECTION_PRODUCT,
  NOT_AUTHORIZED_TO_ACCESS_THIS_ROUTE,
  CATEGORY_ASSOCIATED_WITH_PRODUCTS,
  CATEGORY_RETRIEVED,
  INVALID_CATEGORY,
  PLEASE_PROVIDE_CATEGORY,
  CATEGORY,
  INVALID_ROLE_NAME,
  ONLY_MEMBER_CAN_REGISTER,
  Registered_SUCCESSFULLY,
  WELCOME_EMAIL_SUBJECT,
  DOES_NOT_BELONGS_TO_YOU,
  UPDATE_USER_ONLY_FOR_YOUR_STATE,
  DISTRICT_WITH_STATE_INACTIVE,
  UPDATE_USER_ONLY_FOR_YOUR_TENANT,
  UPDATE_USER_ONLY_FOR_YOUR_COUNTRY,
  UPDATE_USER_ONLY_FOR_YOUR_DISTRICT,
  YOU_CANNOT_UPDATE_YOUR_OWN_ROLE,
  PROFILE_LISTED,
  PAYMENT_STATUS_REQUIRED,
  MEMBERSHIP_PAYMENT_STATUS_PAYMENT_SUCCESS,
  MEMBERSHIP_NOT_FOUND,
  INVALID_PAYMENT_STATUS,
  PENDING,  
  COMPLETED,
  MEMBERSHIP_RETRIEVED_SUCCESSFULLY,
  MOBILE_NUMBER_ALREADY_REGISTERED,
  THULIR_FORM_NOT_FOUND,
  THULIR_FORM_PAYMENT_STATUS_UPDATED_SUCCESSFULLY,
  THULIR_MEMBERS_lISTED_SUCCESSFULLY,
  THULIR_MEMBER_NOT_FOUND,
  THULIR_MEMBERS_RETRIEVED_SUCCESSFULLY,
  THULIR_MEMBER_STATUS_UPDATED,
  INVALID_PAYMENT_REFERENCE_ID,
  PAYMENT_ID_REQUIRED_TO_ACTIVATE,
  MEMBERSHIP_STATUS_UPDATED_SUCCESSFULLY,
  PAYMENT_WEBHOOK_RECEIVED_SUCCESSFULLY,
  CANNOT_CREATE_SUBSCRIPTION_FOR_THIS_DISTRICT,
  YOU_CANNOT_DELETED_THIS_SUBSCRIPTION,
  YOU_CANNOT_MODIFY_THIS_SUBSCRIPTION,
  COMMON_ACCESS,
  APPROVE_ACCESS,
  PLEASE_PROVIDE_DISCOUNT_PERCENTAGE,
  PLEASE_PROVIDE_TOTAL_AMOUNT,
  TENANT_NOT_FOUND,
  DISTRICT_ACTIVATED,
  THULIR_MAGAZINE,
  JANTAR_MANTAR_MAGAZINE,
  BOTH,
  THULIR_CHILDREN_ROLE1,
  THULIR_CHILDREN_ROLE2,
  THULIR_CHILDREN_ROLE3,
  COLLECTION_SEQUENCE,
  RESOLVED,
  RAISED,
  INVALID_COMPLAINT_STATUS,
  COMPLAIN_RAISED_SUCCESSFULLY,
  COMPLAIN_RESOLVED_SUCCESSFULLY,
  COLLECTION_THULIR_TALENT_TEST,
  WEBSITE,
  PORTAL,
  TNSF_PRODUCT_ID,
};
