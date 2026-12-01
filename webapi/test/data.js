const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;
const bcrypt = require("bcryptjs");
const CONSTANT = require("../utils/const");
const saltRounds = 10;
const password = bcrypt.hashSync("Apsi@123", saltRounds);

const TENANT_DATA = {
  dataOne: {
    tenantId: "T001",
    email: "testTenant1@gmail.com",
    streetAddress: "No:45 , Gowrivakkam",
    country: "India",
    city: "Chennai",
    state: "Tamil Nadu",
    postalCode: 600125,
    description: "Test Tenant",
  },
  tenantTwo: {
    tenantId: "T002",
    email: "testTenant2@gmail.com",
    streetAddress: "No:46 , Gowrivakkam",
    country: "India",
    city: "Chennai",
    state: "Tamil Nadu",
    postalCode: 600125,
    description: "Test Tenant",
  },
  falseTenant: {
    tenantId: "T003",
    email: "testTenant2@gmail.com",
    streetAddress: "No:46 , Gowrivakkam",
    country: "India",
    city: "Chennai",
    state: "Tamil Nadu",
    postalCode: 600125,
    description: "Test Tenant",
    isActive: false,
  },
};

const COUNTRY_ID_ONE = new ObjectId();
const SECOND_TENANT_COUNTRY_ONE = new ObjectId();
const COUNTRY_DATA = {
  dataOne: {
    _id: COUNTRY_ID_ONE,
    countryCode: "IN",
    countryName: "India",
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  secondTenantCountryOne: {
    _id: SECOND_TENANT_COUNTRY_ONE,
    countryCode: "IN",
    countryName: "India",
    tenantId: TENANT_DATA.tenantTwo.tenantId,
    isActive: true,
  },
};

const STATE_ID_ONE = new ObjectId();
const STATE_ID_TWO = new ObjectId();
const STATE_ID_THREE = new ObjectId();
const STATE_ID_FOUR = new ObjectId();
const STATE_ID_FIVE = new ObjectId();
const STATE_ID_SIX = new ObjectId();
const STATE_ID_SEVEN = new ObjectId();
const STATE_DATA = {
  dataOne: {
    _id: STATE_ID_ONE,
    stateCode: "TN",
    stateName: "Tamil Nadu",
    countryId: COUNTRY_ID_ONE,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  stateTwo: {
    _id: STATE_ID_TWO,
    stateCode: "AP",
    stateName: "Andhra Pradesh",
    countryId: COUNTRY_ID_ONE,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  stateThree: {
    _id: STATE_ID_THREE,
    stateCode: "UP",
    stateName: "Uttar Pradesh",
    countryId: COUNTRY_ID_ONE,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  stateFour: {
    _id: STATE_ID_FOUR,
    stateCode: "MP",
    stateName: "Madhya Pradesh",
    countryId: COUNTRY_ID_ONE,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  stateFive: {
    _id: STATE_ID_FIVE,
    stateCode: "AS",
    stateName: "Assam",
    countryId: COUNTRY_ID_ONE,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  stateSix: {
    _id: STATE_ID_SIX,
    stateCode: "AS",
    stateName: "Assam",
    tenantId: TENANT_DATA.tenantTwo.tenantId,
    isActive: true,
  },
  stateSeven: {
    _id: STATE_ID_SEVEN,
    stateCode: "PY",
    stateName: "Pondy",
    countryId: COUNTRY_ID_ONE,
    tenantId: TENANT_DATA.tenantTwo.tenantId,
    isActive: true,
  },
};

const DISTRICT_ID_ONE = new ObjectId();
const DISTRICT_ID_TWO = new ObjectId();
const DISTRICT_ID_THREE = new ObjectId();
const DISTRICT_ID_FOUR = new ObjectId();
const DISTRICT_ID_FIVE = new ObjectId();
const DISTRICT_ID_SIX = new ObjectId();
const DISTRICT_DATA = {
  districtOne: {
    _id: DISTRICT_ID_ONE,
    code: "CHN",
    stateId: STATE_DATA.stateFour._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  districtTwo: {
    _id: DISTRICT_ID_TWO,
    districtName: "pondiy",
    districtCode: "PY",
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  districtThree: {
    _id: DISTRICT_ID_THREE,
    districtName: "pondiy",
    districtCode: "PY",
    tenantId: TENANT_DATA.tenantTwo.tenantId,
    isActive: true,
  },
  districtFour: {
    _id: DISTRICT_ID_FOUR,
    districtName:"Coimbatoore",
    districtCode:"CV",
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  districtFive: {
    _id: DISTRICT_ID_FIVE,
    districtName:"Coimbatoores",
    districtCode:"COIM",
    stateId: STATE_DATA.stateSeven._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  districtSix: {
    _id: DISTRICT_ID_SIX,
    districtName:"Covai",
    districtCode:"COVA",
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  }
};

const CATEGORY_ID_ONE = new ObjectId();
const CATEGORY_ID_TWO = new ObjectId();
const CATEGORY_ID_THREE = new ObjectId();
const CATEGORY_ID_FOUR = new ObjectId();
const CATEGORY_ID_FIVE = new ObjectId();
const CATEGORY_DATA = {
  categoryOne: {
    _id: CATEGORY_ID_ONE,
    categoryName: CONSTANT.BOOK,
    categoryType: CONSTANT.PRODUCT_TYPE,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  categoryTwo: {
    _id: CATEGORY_ID_TWO,
    categoryName: "Fiction",
    categoryType: CONSTANT.GENRE,
    categoryId: CATEGORY_ID_ONE,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  categoryThree: {
    _id: CATEGORY_ID_THREE,
    categoryName: CONSTANT.MAGAZINE,
    categoryType: CONSTANT.PRODUCT_TYPE,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  categoryFour: {
    _id: CATEGORY_ID_FOUR,
    categoryName: "Adventure",
    categoryType: CONSTANT.GENRE,
    categoryId: CATEGORY_ID_THREE,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  categoryFive: {
    _id: CATEGORY_ID_FIVE,
    categoryName: "Thulir Journal",
    categoryType: "news",
    categoryId: new ObjectId(),
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
};

const SUPER_ADMIN_ROLE_ID = new ObjectId();
const STATE_ADMIN_ROLE_ID = new ObjectId();
const DISTRICT_ADMIN_ROLE_ID = new ObjectId();
const STATE_MEMBER_ROLE_ID = new ObjectId();
const DISTRICT_MEMBER_ID = new ObjectId();
const MEMBER_ROLE_ID = new ObjectId();

const ROLE_DATA = [
  {
    _id: SUPER_ADMIN_ROLE_ID,
    role: CONSTANT.SUPER_ADMIN_ROLE,
    roleName: CONSTANT.SUPER_ADMIN_ROLE_NAME,
    tenantId: TENANT_DATA.dataOne.tenantId,
    districtIds: [],
    isActive: true,
  },
  {
    _id: STATE_ADMIN_ROLE_ID,
    role: CONSTANT.STATE_ADMIN_ROLE,
    roleName: CONSTANT.STATE_ADMIN_ROLE_NAME,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  {
    _id: DISTRICT_ADMIN_ROLE_ID,
    role: CONSTANT.DISTRICT_ADMIN_ROLE,
    roleName: CONSTANT.DISTRICT_ADMIN_ROLE_NAME,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  {
    _id: STATE_MEMBER_ROLE_ID,
    role: CONSTANT.STATE_MEMBER_ROLE,
    roleName: CONSTANT.STATE_MEMBER_ROLE_NAME,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  {
    _id: DISTRICT_MEMBER_ID,
    role: CONSTANT.DISTRICT_MEMBER_ROLE,
    roleName: CONSTANT.DISTRICT_MEMBER_ROLE_NAME,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  {
    _id: MEMBER_ROLE_ID,
    role: CONSTANT.MEMBER_ROLE,
    roleName: CONSTANT.MEMBER_ROLE_NAME,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
];

const USER_ID_ONE = new ObjectId();
const USER_ID_STATE_FOUR = new ObjectId();
const DISTRICT_ADMIN_ID_ONE = new ObjectId();
const DISTRICT_ADMIN_ID_TWO = new ObjectId();
const USER_ADDRESS_ID_ONE = new ObjectId();
const DISTRICT_ADMIN_ROLE_ID_ONE = new ObjectId();
const DISTRICT_ADMIN_ROLE_ID_TWO = new ObjectId();
const FALSE_TENANT_SUPER_ADMIN_ID = new ObjectId();
const USER_ROLE_ID_ONE = new ObjectId();
const SUPER_ADMIN_USER_ID = new ObjectId();
const FALSE_TENANT_SUPER_ADMIN_ROLE_ID = new ObjectId();
const SUPER_ADMIN_USER_ROLE_ID = new ObjectId();
const OTHER_STATE_ADMIN_ONE_ROLE_ID = new ObjectId();
const OTHER_STATE_ADMIN_ONE_USER_ID = new ObjectId();
const OTHER_STATE_ADMIN_ONE_ADDRESS_ID = new ObjectId();
const USER_ROLE_ID_STATE_FOUR = new ObjectId();
const USER_DATA = {
  dataOne: {
    _id: USER_ID_ONE,
    email: "testuserone@gmail.com",
    firstName: "user",
    lastName: "one",
    gender: "Male",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    dateOfBirth: "2003-02-28",
    password: password,
    userRoleId: USER_ROLE_ID_ONE,
    userAddressId: USER_ADDRESS_ID_ONE,
    isActive: true,
    isPasswordUpdated: true,
    tenantId: TENANT_DATA.dataOne.tenantId
  },
  stateFourAdmin: {
    _id: USER_ID_STATE_FOUR,
    email: "stateAdminFour@gmail.com",
    firstName: "user",
    lastName: "one",
    gender: "Male",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    dateOfBirth: "2003-02-28",
    password: password,
    userRoleId: USER_ROLE_ID_STATE_FOUR,
    isActive: true,
    isPasswordUpdated: true,
    tenantId: TENANT_DATA.dataOne.tenantId,
  },
  otherStateAdminOne: {
    _id: OTHER_STATE_ADMIN_ONE_USER_ID,
    email: "otherStateAdminOne@gmail.com",
    firstName: "user",
    lastName: "one",
    gender: "Male",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    dateOfBirth: "2003-02-28",
    password: password,
    userRoleId: OTHER_STATE_ADMIN_ONE_ROLE_ID,
    userAddressId: OTHER_STATE_ADMIN_ONE_ADDRESS_ID,
    isActive: true,
    isPasswordUpdated: true,
    tenantId: TENANT_DATA.dataOne.tenantId,
  },
  superAdminData: {
    _id: SUPER_ADMIN_USER_ID,
    email: "superAdmin@gmail.com",
    firstName: "user",
    lastName: "one",
    gender: "Male",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    dateOfBirth: "2003-02-28",
    password: password,
    isActive: true,
    tenantId: TENANT_DATA.dataOne.tenantId,
    userRoleId: SUPER_ADMIN_USER_ROLE_ID,
    tenantId: TENANT_DATA.dataOne.tenantId,
  },
  falseTenantSuperAdminData: {
    _id: FALSE_TENANT_SUPER_ADMIN_ID,
    email: "falseTenantsuperAdmin@gmail.com",
    firstName: "user",
    lastName: "one",
    gender: "Male",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    dateOfBirth: "2003-02-28",
    password: password,
    isActive: true,
    userRoleId: FALSE_TENANT_SUPER_ADMIN_ROLE_ID,
    tenantId: TENANT_DATA.falseTenant.tenantId,
  },
  districtAdminOne: {
    _id: DISTRICT_ADMIN_ID_ONE,
    email: "districtAdminOne@gmail.com",
    firstName: "user",
    lastName: "one",
    gender: "Male",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    dateOfBirth: "2003-02-28",
    password: password,
    isActive: true,
    userRoleId: DISTRICT_ADMIN_ROLE_ID_ONE,
    tenantId: TENANT_DATA.dataOne.tenantId,
  },
  districtAdminForDistrictFour: {
    _id: DISTRICT_ADMIN_ID_TWO,
    email: "districtAdminForDistrictFour@gmail.com",
    firstName: "user",
    lastName: "one",
    gender: "Male",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    dateOfBirth: "2003-02-28",
    password: password,
    isActive: true,
    userRoleId: DISTRICT_ADMIN_ROLE_ID_TWO,
    tenantId: TENANT_DATA.dataOne.tenantId,
  },
  createDistrictUserDataOne: {
    email: "createDistrictUserDataOne@gmail.com",
    firstName: "district",
    lastName: "one",
    gender: "Male",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    dateOfBirth: "2003-02-28",
    password: password,
    roleId:ROLE_DATA[2]._id,
    districtIds:[DISTRICT_DATA.districtOne._id],
    streetAddress:'ok street',
    city:'chennai',
    state:"Tamil nadu",
    country:"India",
    postalCode:"123123"
  },
  createStateUserDataOne: {
    email: "createStateUserDataOne@gmail.com",
    firstName: "stateuser",
    lastName: "one",
    gender: "Male",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    dateOfBirth: "2003-02-28",
    password: password,
    roleId:ROLE_DATA[1]._id,
    stateId:STATE_DATA.dataOne._id,
    streetAddress:'ok street',
    city:'chennai',
    state:"Tamil nadu",
    country:"India",
    postalCode:"123123"
  },
  dummyDistrictCreateUser: {
    email: "dummyDistrictCreateUser@gmail.com",
    firstName: "dummy",
    lastName: "user",
    gender: "Male",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    dateOfBirth: "2003-02-28",
    password: password,
    streetAddress:'ok street',
    city:'chennai',
    districtIds:[],
    state:"Tamil nadu",
    country:"India",
    roleId:ROLE_DATA[3]._id,
    postalCode:"123123"
  },
  dummyUser: {
    email: "dummyuser@gmail.com",
    firstName: "dummy",
    lastName: "user",
    gender: "Male",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    dateOfBirth: "2003-02-28",
    password: password,
    streetAddress:'ok street',
    city:'chennai',
    districtIds:["67220675c16e03d8cf8e7c0d"],
    districtIds: ["67220675c16e03d8cf8e7c0d"],
    stateId:"67220675c16e03d8cf8e7c0d",
    state:"Tamil nadu",
    country:"India",
    roleId:ROLE_DATA[3]._id,
    postalCode:"123123"
  },
  dummyStateCreateUser: {
    email: "dummyStateCreateUser@gmail.com",
    firstName: "dummy",
    lastName: "user",
    gender: "Male",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    dateOfBirth: "2003-02-28",
    password: password,
    streetAddress:'ok street',
    city:'chennai',
    stateId:'',
    state:"Tamil nadu",
    roleId:ROLE_DATA[1]._id,
    country:"India",
    postalCode:"123123"
  },
  registerUserData :{
    email: "registerUser@gmail.com",
    firstName: "register",
    lastName: "User",
    gender: "Male",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    dateOfBirth: "2003-02-28",
    password: password,
    streetAddress:'ok street',
    city:'chennai',
    state:"Tamil nadu",
    roleName:ROLE_DATA[5].roleName,
    postalCode:"123123"
  }
};

const USER_ADDRESS_DATA = {
  dataOne: {
    _id: USER_ADDRESS_ID_ONE,
    userId: USER_ID_ONE,
    fullName: "user one",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    streetAddress: "No:2 , nandhivaram",
    city: "Chennai",
    state: "Tamil Nadu",
    postalCode: 602303,
    country: "India",
    tenantId: TENANT_DATA.dataOne.tenantId,
  },
  otherStateAdminOneAddress: {
    _id: OTHER_STATE_ADMIN_ONE_ADDRESS_ID,
    userId: OTHER_STATE_ADMIN_ONE_USER_ID,
    fullName: "user one",
    phoneNumber: "7890527891",
    contactNumber: "7890527891",
    streetAddress: "No:2 , nandhivaram",
    city: "Chennai",
    state: "Tamil Nadu",
    postalCode: 602303,
    country: "India",
    tenantId: TENANT_DATA.dataOne.tenantId,
  },
};

const USER_ROLE_DATA = {
  dataOne: {
    _id: USER_ROLE_ID_ONE,
    userId: USER_ID_ONE,
    roleId: STATE_ADMIN_ROLE_ID,
    stateId: STATE_ID_ONE,
    districtIds:[DISTRICT_DATA.districtSix._id,DISTRICT_DATA.districtFour._id,DISTRICT_DATA.districtTwo._id],
    isActive: true,
    access: [CONSTANT.CREATE_ACCESS, CONSTANT.VIEW_ACCESS, CONSTANT.EDIT_ACCESS, CONSTANT.DELETE_ACCESS ,CONSTANT.COMMON_ACCESS, CONSTANT.APPROVE_ACCESS]
  },
  stateFourData: {
    _id: USER_ROLE_ID_STATE_FOUR,
    userId: USER_ID_STATE_FOUR,
    roleId: STATE_ADMIN_ROLE_ID,
    districtIds: [DISTRICT_DATA.districtOne._id],
    stateId: STATE_ID_FOUR,
    access: [CONSTANT.CREATE_ACCESS, CONSTANT.VIEW_ACCESS, CONSTANT.EDIT_ACCESS, CONSTANT.DELETE_ACCESS ,CONSTANT.COMMON_ACCESS, CONSTANT.APPROVE_ACCESS],
    isActive: true,
  },
  otherStateAdminOne: {
    _id: OTHER_STATE_ADMIN_ONE_ROLE_ID,
    userId: OTHER_STATE_ADMIN_ONE_USER_ID,
    roleId: STATE_ADMIN_ROLE_ID,
    stateId: STATE_ID_TWO,
    isActive: true,
  },
  superAdminOne: {
    _id: SUPER_ADMIN_USER_ROLE_ID,
    userId: SUPER_ADMIN_USER_ID,
    roleId: SUPER_ADMIN_ROLE_ID,
    access: [CONSTANT.CREATE_ACCESS, CONSTANT.VIEW_ACCESS, CONSTANT.EDIT_ACCESS, CONSTANT.DELETE_ACCESS ,CONSTANT.COMMON_ACCESS, CONSTANT.APPROVE_ACCESS],
    isActive: true,
  },
  falseTenantSuperAdminOne: {
    _id: FALSE_TENANT_SUPER_ADMIN_ROLE_ID,
    userId: FALSE_TENANT_SUPER_ADMIN_ID,
    roleId: SUPER_ADMIN_ROLE_ID,
    isActive: true,
  },
  districtAdminOne: {
    _id: DISTRICT_ADMIN_ROLE_ID_ONE,
    userId: DISTRICT_ADMIN_ID_ONE,
    roleId: DISTRICT_ADMIN_ROLE_ID,
    districtIds: [DISTRICT_ID_TWO],
    isActive: true,
    access: [CONSTANT.CREATE_ACCESS, CONSTANT.VIEW_ACCESS, CONSTANT.EDIT_ACCESS, CONSTANT.DELETE_ACCESS ,CONSTANT.COMMON_ACCESS],
    districtIds: [DISTRICT_ID_TWO]
  },
  districtAdminForDistrictFour: {
    _id: DISTRICT_ADMIN_ROLE_ID_TWO,
    userId: DISTRICT_ADMIN_ID_TWO,
    roleId: DISTRICT_ADMIN_ROLE_ID,
    districtIds: [DISTRICT_DATA.districtFour._id],
    isActive: true,
    access: [CONSTANT.CREATE_ACCESS, CONSTANT.VIEW_ACCESS, CONSTANT.EDIT_ACCESS, CONSTANT.DELETE_ACCESS ,CONSTANT.COMMON_ACCESS],
    districtIds: [DISTRICT_ID_FOUR]
  },
};

const PRODUCT_DATA_ONE_ID = new ObjectId();
const PRODUCT_DATA_TWO_ID = new ObjectId();
const PRODUCT_DATA_THREE_ID = new ObjectId();
const OTHER_TENANT_PRODUCT_DATA_ONE_ID = new ObjectId();
const PRODUCT_WITH_ORDER_ITEM_ID = new ObjectId();
const PRODUCT_WITH_CART_ID = new ObjectId();
const DELETE_PRODUCT_ID = new ObjectId();


const PRODUCT_DATA = {
  productDataOne: {
    _id: PRODUCT_DATA_ONE_ID,
    title: "Great Adventure",
    description: "A thrilling journey through unknown lands",
    price: 29.99,
    stockQuantity: 150,
    language: "English",
    type: CATEGORY_DATA.categoryOne._id,
    subFrequency: "Yearly",
    isAvailable: true,
    ageGroup: "All Ages",
    categoryId: CATEGORY_DATA.categoryTwo._id,
    isbn: "978-3-16-148410-0",
    author: "John Doe",
    publisher: "Amazing",
    publishedDate: "2022-10-10",
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  productDataTwo: {
    _id: PRODUCT_DATA_TWO_ID,
    title: "The Great Adventure",
    description: "A thrilling journey through unknown lands",
    price: 29.99,
    stockQuantity: 150,
    language: "English",
    type: CATEGORY_DATA.categoryOne._id,
    subFrequency: "Yearly",
    isAvailable: true,
    ageGroup: "All Ages",
    categoryId: CATEGORY_DATA.categoryTwo._id,
    isbn: "978-3-16-148410-0",
    author: "John Doe",
    publisher: "Amazing",
    publishedDate: "2022-10-10",
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  productWithOrderItemData: {
    _id: PRODUCT_WITH_ORDER_ITEM_ID,
    title: "Adventure",
    description: "A thrilling journey through unknown lands",
    price: 29.99,
    stockQuantity: 150,
    language: "English",
    type: CATEGORY_DATA.categoryOne._id,
    subFrequency: "Yearly",
    isAvailable: true,
    ageGroup: "All Ages",
    categoryId: CATEGORY_DATA.categoryTwo._id,
    isbn: "978-3-16-148410-0",
    author: "John Doe",
    publisher: "Amazing",
    publishedDate: "2022-10-10",
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  productWithCartData: {
    _id: PRODUCT_WITH_CART_ID,
    title: "Adventure 1",
    description: "A thrilling journey through unknown lands",
    price: 29.99,
    stockQuantity: 150,
    language: "English",
    type: CATEGORY_DATA.categoryOne._id,
    subFrequency: "Yearly",
    isAvailable: true,
    ageGroup: "All Ages",
    categoryId: CATEGORY_DATA.categoryTwo._id,
    isbn: "978-3-16-148410-0",
    author: "John Doe",
    publisher: "Amazing",
    publishedDate: "2022-10-10",
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  deleteProductData: {
    _id: DELETE_PRODUCT_ID,
    title: "Book 1",
    description: "A thrilling journey through unknown lands",
    price: 29.99,
    stockQuantity: 150,
    language: "English",
    type: CATEGORY_DATA.categoryOne._id,
    subFrequency: "Yearly",
    isAvailable: true,
    ageGroup: "All Ages",
    categoryId: CATEGORY_DATA.categoryTwo._id,
    isbn: "978-3-16-148410-0",
    author: "John Doe",
    publisher: "Amazing",
    publishedDate: "2022-10-10",
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  OtherTenantProductDataOne: {
    _id: OTHER_TENANT_PRODUCT_DATA_ONE_ID,
    title: "The Great Adventure 1",
    description: "A thrilling journey through unknown lands",
    price: 29.99,
    stockQuantity: 150,
    language: "English",
    type: CATEGORY_DATA.categoryOne._id,
    subFrequency: "Yearly",
    isAvailable: true,
    ageGroup: "All Ages",
    categoryId: CATEGORY_DATA.categoryTwo._id,
    isbn: "978-3-16-148410-0",
    author: "John Doe",
    publisher: "Amazing",
    publishedDate: "2022-10-10",
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.tenantTwo.tenantId,
    isActive: true,
  },
  productDataFive: {
    _id: PRODUCT_DATA_THREE_ID,
    title: "The Wizard of Oz",
    description: "A thrilling journey through unknown lands and Fantasy",
    price: 29.99,
    stockQuantity: 150,
    language: "English",
    type: CATEGORY_DATA.categoryOne._id,
    subFrequency: "Yearly",
    isAvailable: true,
    ageGroup: "All Ages",
    categoryId: CATEGORY_DATA.categoryTwo._id,
    isbn: "978-3-16-148410-0",
    author: "John Doe",
    publisher: "Amazing",
    publishedDate: "2022-10-10",
    stateId: STATE_DATA.stateFour._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  }
};

const SUBSCRIPTION_TWO_ID = new ObjectId();
const SUBSCRIPTION_THREE_ID = new ObjectId();
const SUBSCRIPTION_FOUR_ID = new ObjectId();
const SUBSCRIPTION_FIVE_ID = new ObjectId();
const SUBSCRIPTION_SIX_ID = new ObjectId();
const SUBSCRIPTION_ID = new ObjectId();

const SUBSCRIPTION_DATA = {
  stateOne:{
    _id : SUBSCRIPTION_ID,
    productId: PRODUCT_DATA.productDataOne._id,
    subscriptionType: "Yearly",
    gender: "Male",
    startDate: "2000-05-07T00:00:00.000Z",
    endDate: "2000-06-07T00:00:00.000Z",
    price: "2000",
    status : "Active",
    autoRenewal: true,
    numberOfSubscription: 1,
    isActive:true,
    type: {
      single: true,
      bulk: false,
    },
    districtId: DISTRICT_DATA.districtFour._id,
    stateId: STATE_DATA.stateThree._id,
  },

  stateTwo:{
    _id : SUBSCRIPTION_TWO_ID,
    productId: PRODUCT_DATA.productDataTwo._id,
    subscriptionType: "Yearly",
    gender: "Male",
    subscriptionStatus :"New",
    startDate: "2000-05-07T00:00:00.000Z",
    endDate: "2000-06-07T00:00:00.000Z",
    price: "2000",
    status : "Active",
    autoRenewal: true,
    numberOfSubscription: 1,
    type: {
      single: true,
      bulk: false,
    },
    districtId: DISTRICT_DATA.districtFour._id,
    stateId: STATE_DATA.stateThree._id,
  },

  stateThree:{
    _id : SUBSCRIPTION_THREE_ID,
    productId: PRODUCT_DATA.productDataTwo._id,
    subscriptionType: "Yearly",
    gender: "Male",
    subscriptionStatus :"New",
    startDate: "2024-11-27T00:00:00.000+00:00",
    endDate: "2024-12-27T00:00:00.000+00:00",
    price: "2000",
    status : "Active",
    autoRenewal: true,
    numberOfSubscription: 1,
    type: {
      single: true,
      bulk: false,
    },
    districtId: DISTRICT_DATA.districtFour._id,
    stateId: STATE_DATA.stateThree._id,
  },

  stateFour:{
    _id : SUBSCRIPTION_FOUR_ID,
    productId: PRODUCT_DATA.productDataTwo._id,
    subscriptionType: "Yearly",
    gender: "Male",
    subscriptionStatus :"New",
    startDate: "2024-11-27T00:00:00.000+00:00",
    endDate: "2024-12-27T00:00:00.000+00:00",
    price: "2000",
    status : "Active",
    autoRenewal: true,
    numberOfSubscription: 1,
    type: {
      single: true,
      bulk: false,
    },
    districtIds: [DISTRICT_DATA.districtFour._id],
    stateId: STATE_DATA.stateThree._id,
  },
  stateFive:{
    _id : SUBSCRIPTION_FIVE_ID,
    productId: PRODUCT_DATA.productDataTwo._id,
    subscriptionType: "Yearly",
    gender: "Male",
    subscriptionStatus :"New",
    startDate: "2024-11-27T00:00:00.000+00:00",
    endDate: "2025-02-27T00:00:00.000+00:00",
    price: "2000",
    status : "Active",
    autoRenewal: true,
    numberOfSubscription: 1,
    type: {
      single: true,
      bulk: false,
    },
    districtIds: [DISTRICT_DATA.districtFour._id],
    stateId: STATE_DATA.stateThree._id,
  },
  stateSix:{
    _id:SUBSCRIPTION_SIX_ID,
    productId: PRODUCT_DATA.productDataFive._id,
    subscriptionType: "Yearly",
    gender: "Female",
    subscriptionStatus :"Approved",
    startDate: "2024-11-27T00:00:00.000+00:00",
    endDate: "2025-02-27T00:00:00.000+00:00",
    price: "1900",
    status : "Active",
    autoRenewal: true,
    numberOfSubscription: 1,
    type: {
      single: true,
      bulk: false,
    },
    districtIds: [DISTRICT_DATA.districtFour._id],
    stateId: STATE_DATA.stateFour._id
  }

};

const ORDER_DATA_ONE_ID = new ObjectId();
const ORDER_DATA_FALSE_ONE_ID = new ObjectId();
const ORDER_DATA_FALSE_TWO_ID = new ObjectId();

const ORDER_DATA = {
  orderOne: {
    _id: ORDER_DATA_ONE_ID,
    userId: USER_DATA.dataOne._id,
    productId: PRODUCT_DATA.productDataOne._id,
    quantity: 2,
    orderStatus: "Confirmed",
    totalAmount: 800,
    paymentId: "65b9f8f221f12aa1a0ab7374",
    shippingAddressId: "65b9f8f221f12aa1a0ab7374",
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  orderFalseOne: {
    _id: ORDER_DATA_FALSE_ONE_ID,
    userId: USER_DATA.dataOne._id,
    productId: PRODUCT_DATA.productWithOrderItemData._id,
    quantity: 2,
    orderStatus: "Confirmed",
    totalAmount: 800,
    paymentId: "65b9f8f221f12aa1a0ab7374",
    shippingAddressId: "65b9f8f221f12aa1a0ab7374",
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: false,
  },
  orderFalseTwo: {
    _id: ORDER_DATA_FALSE_TWO_ID,
    userId: USER_DATA.dataOne._id,
    productId: PRODUCT_DATA.productWithCartData._id,
    quantity: 2,
    orderStatus: "Confirmed",
    totalAmount: 800,
    paymentId: "65b9f8f221f12aa1a0ab7374",
    shippingAddressId: "65b9f8f221f12aa1a0ab7374",
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: false,
  },
};

const ORDER_ITEM_DATA_ONE_ID = new ObjectId();
const ORDER_ITEM_FALSE_DATA_ONE_ID = new ObjectId();
const ORDER_ITEM_FALSE_DATA_TWO_ID = new ObjectId();

const ORDER_ITEM_DATA = {
  orderItemOne: {
    _id: ORDER_ITEM_DATA_ONE_ID,
    orderId: ORDER_DATA.orderOne._id,
    productId: PRODUCT_DATA.productDataOne._id,
    quantity: 3,
    price: 200,
    subTotal: 600,
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  orderItemFalseOne: {
    _id: ORDER_ITEM_FALSE_DATA_ONE_ID,
    orderId: ORDER_DATA.orderFalseOne._id,
    productId: PRODUCT_DATA.productWithOrderItemData._id,
    quantity: 3,
    price: 200,
    subTotal: 600,
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  orderItemFalseTwo: {
    _id: ORDER_ITEM_FALSE_DATA_TWO_ID,
    orderId: ORDER_DATA.orderFalseOne._id,
    productId: PRODUCT_DATA.productWithCartData._id,
    quantity: 3,
    price: 200,
    subTotal: 600,
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: false,
  },
};

const CART_DATA_ONE_ID = new ObjectId();
const CART_DATA_FALSE_ONE_ID = new ObjectId();
const CART_DATA_FALSE_TWO_ID = new ObjectId();

const CART_DATA = {
  cartOne: {
    _id: CART_DATA_ONE_ID,
    userId: USER_DATA.dataOne._id,
    productId: PRODUCT_DATA.productDataOne._id,
    quantity: 5,
    price: 400.5,
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
  cartFalseOne: {
    _id: CART_DATA_FALSE_ONE_ID,
    userId: USER_DATA.dataOne._id,
    productId: PRODUCT_DATA.productDataTwo._id,
    quantity: 5,
    price: 400.5,
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: false,
  },
  cartFalseTwo: {
    _id: CART_DATA_FALSE_TWO_ID,
    userId: USER_DATA.dataOne._id,
    productId: PRODUCT_DATA.productWithCartData._id,
    quantity: 5,
    price: 400.5,
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
};
const REVIEW_DATA_ONE_ID = new ObjectId();

const REVIEW_DATA = {
  deleteProductReview: {
    _id: REVIEW_DATA_ONE_ID,
    userId: USER_DATA.dataOne._id,
    productId: PRODUCT_DATA.deleteProductData._id,
    rating: "10",
    comment: "Great product!",
    stateId: STATE_DATA.dataOne._id,
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive: true,
  },
};

const PRODUCT_1_IMAGE_1 = new ObjectId();
const PRODUCT_2_IMAGE_2 = new ObjectId();

const MOCK_IMAGES_SET_1 = {
  image1:{
    _id:PRODUCT_1_IMAGE_1,
    productId:PRODUCT_DATA.productDataOne._id,
    fieldname: 'image1',
    originalname: 'image1.jpg',
    encoding: '7bit',
    mimetype: 'image/jpeg',
    buffer: Buffer.from('mockimagecontent'),
    size: 477, 
  },
  image2:{
    _id:PRODUCT_2_IMAGE_2,
    productId:PRODUCT_DATA.productDataOne._id,
    fieldname: 'image2',
    originalname: 'image2.jpg',
    encoding: '7bit',
    mimetype: 'image/jpeg',
    buffer: Buffer.from('mockimagecontent'), 
    size: 300, 
  },
}

const PROFILE_1_IMAGE_1 = new ObjectId();

const PROFILE_IMAGE = {
  image1:{
    _id:PROFILE_1_IMAGE_1,
    userId:USER_DATA.stateFourAdmin._id,
    fieldname: 'image1',
    originalname: 'image1.jpg',
    encoding: '7bit',
    mimetype: 'image/jpeg',
    buffer: Buffer.from('mockimagecontent'),
    size: 477, 
  }
}

const THULIR_USER_ID_ONE = new ObjectId();
const THULIR_FORM_DATA = {
  dataOne: {
    _id: THULIR_USER_ID_ONE,
    email: "testuserone@gmail.com",
    district:"Chennai",
    city: "chennai",
    address: "test",
    schoolName: "Test higher secondary school",
    schoolType: "arasupalli",
    homeLocation: "school",
    homeName: "Annai illam",
    registrationNumber:12341234,
    registrationDate: "2003-02-28",
    guideContact: 9876543210,
    childCoordinatorName: "sam",
    districtCoordinatorName: "john",
    magazine: "Thulir",
    children: [{ name: "Ram", role: "captain"}],
    isActive: true,
    tenantId: "T001",
    paymentStatus:"Pending",
    razorpayOrderId:"",
    razorpayPaymentId: "",
    razorpaySignature: "",
  },
  dataTwo:{
    _id: THULIR_USER_ID_ONE,
    email: "testusertwo@gmail.com",
    district:"Chennaii",
    city: "chennai",
    schoolName: "Test higher secondary school",
    schoolType: "arasupalli",
    homeLocation: "school",
    homeName: "Annai illam",
    registrationNumber:12341234,
    registrationDate: "2003-02-28",
    address: "test",
    guideContact: 9876543210,
    childCoordinatorName: "sam",
    districtCoordinatorName: "john",
    magazine: "Jantar_mantar",
    childrent: [{ name: "Arul", role: "vice_captain"}],
    isActive: true,
    tenantId: "T001",
    paymentStatus:"Pending",
    razorpayOrderId:"",
    razorpayPaymentId: "",
    razorpaySignature: "",
  },
  dataThree:{
    _id: THULIR_USER_ID_ONE,
    email: "testuser3@gmail.com",
    city: "chennaii",
    schoolName: "Test higher secondary school",
    schoolType: "arasupalli",
    homeLocation: "school",
    homeName: "Annai illam",
    registrationNumber:12341234,
    registrationDate: "2003-02-28",
    magazine: "both",
    children: [{ name: "Ram", role: "vice_captain"}, { name: "Arul", role: "captain"}],
    guideContact: 9876543210,
    childCoordinatorName: "sam",
    districtCoordinatorName: "john",
    isActive: true,
    tenantId: TENANT_DATA.dataOne.tenantId,
    paymentStatus:"Pending",
    razorpayOrderId:"",
    razorpayPaymentId: "",
    razorpaySignature: "",
  }
}

const MEMBERSHIP_USER_ID_ONE = new ObjectId();
const MEMBERSHIP_USER_ID_TWO = new ObjectId();
const MEMBERSHIP_USER_ID_THREE = new ObjectId();
const MEMBERSHIP_USER_ID_FOUR = new ObjectId();
const MEMBERSHIP_USER_ID_FIVE = new ObjectId();
const MEMBERSHIP_FORM_DATA = {
  dataOne: {
    _id: MEMBERSHIP_USER_ID_ONE,
    mobileNumber: "1234323556",
    name: "sam",
    district: "chennaii",
    city: "Chennai",
    occupation: "arasuvelai",
    workLocation: "Gowrivakkam",
    residentialAddress: "no:1, gandhi st, Chennai",
    pinCode: "600126",
    age: "20",
    state:"Tamil Nadu",
    guardianName: "Kumar",
    interestedArea: "katturai",
    paymentStatus:"Pending",
    razorpayOrderId:"",
    razorpayPaymentId: "",
    razorpaySignature: "",
    participation: "thulir vinadi vina",
    willingToJoin: "Yes",
    isActive: false,
    tenantId: "T001",
  },
  dataTwo:{
    _id: MEMBERSHIP_USER_ID_TWO,
    mobileNumber: "9245143556",
    name: "sam",
    district: "Chennai",
    city: "Chennai",
    occupation: "arasuvelai",
    workLocation: "Gowrivakkam",
    state:"Tamil Nadu",
    residentialAddress: "no:1, gandhi st, Chennai",
    pinCode: "600126",
    age: "20",
    guardianName: "Kumar",
    interestedArea: "katturai",
    paymentStatus:"Pending",
    razorpayOrderId:"",
    razorpayPaymentId: "",
    razorpaySignature: "",
    participation: "thulir vinadi vina",
    willingToJoin: "Yes",
    isActive: false,
    tenantId: "T001",
  },
  dataThree:{
    _id: MEMBERSHIP_USER_ID_THREE,
    mobileNumber: "8234123566",
    name: "sam",
    district: "Chengalpattu",
    city: "Chennai",
    occupation: "arasuvelai",
    workLocation: "Gowrivakkam",
    state:"Tamil Nadu",
    residentialAddress: "no:1, gandhi st, Chennai",
    pinCode: "600126",
    age: "20",
    guardianName: "Kumar",
    interestedArea: "katturai",
    paymentStatus:"Pending",
    razorpayOrderId:"",
    razorpayPaymentId: "",
    razorpaySignature: "",
    participation: "thulir vinadi vina",
    willingToJoin: "Yes",
    isActive: true,
    tenantId: TENANT_DATA.dataOne.tenantId,
  },
  dataFour:{
    _id: MEMBERSHIP_USER_ID_FOUR,
    mobileNumber: "8234123966",
    name: "sam",
    district: "Chengalpattu",
    city: "Chennai",
    occupation: "arasuvelai",
    workLocation: "Gowrivakkam",
    state:"Tamil Nadu",
    residentialAddress: "no:1, gandhi st, Chennai",
    pinCode: "600126",
    age: "20",
    isActive:false,
    guardianName: "Kumar",
    interestedArea: "katturai",
    paymentStatus:"Pending",
    razorpayOrderId:"",
    razorpayPaymentId: "",
    razorpaySignature: "",
    participation: "thulir vinadi vina",
    willingToJoin: "Yes",
    tenantId: TENANT_DATA.dataOne.tenantId,
  },
  dataFive:{
    _id: MEMBERSHIP_USER_ID_FIVE,
    mobileNumber: "9214789458",
    name: "sam",
    district: "Chengalpattu",
    city: "Chennai",
    occupation: "arasuvelai",
    workLocation: "Gowrivakkam",
    state:"Tamil Nadu",
    residentialAddress: "no:1, gandhi st, Chennai",
    pinCode: "600126",
    age: "20",
    guardianName: "Kumar",
    interestedArea: "katturai",
    paymentStatus:"Pending",
    razorpayOrderId:"",
    razorpayPaymentId: "",
    razorpaySignature: "",
    participation: "thulir vinadi vina",
    willingToJoin: "Yes",
    isActive: false,
    tenantId: TENANT_DATA.dataOne.tenantId,
  },

}
const SUBSCRIBER_ID_ONE = new ObjectId();
const SUBSCRIBER_ID_TWO = new ObjectId();
const SUBSCRIBER_DATA ={
  subscriberOne:{
    _id: SUBSCRIBER_ID_ONE,
    subscriptionId:SUBSCRIPTION_DATA.stateSix._id,
    firstName: "Siva",
    lastName: "kumar",
    email: "siva@email.com",
    phoneNumber: "1231231231",
    address: "no:2 , ok street",
    postalCode: "600111",
    city: "chennai",
    state: "TamilNadu",
    gender:"Male",
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive:true,
  },
  subscriberTwo:{
    _id: SUBSCRIBER_ID_TWO,
    subscriptionId:SUBSCRIPTION_DATA.stateOne._id,
    firstName: "Siva",
    lastName: "kumar",
    email: "siva@email.com",
    phoneNumber: "1231231231",
    address: "no:2 , ok street",
    postalCode: "600111",
    city: "chennai",
    state: "TamilNadu",
    gender:"Male",
    tenantId: TENANT_DATA.dataOne.tenantId,
    isActive:true,
  }
}

module.exports = {
  COUNTRY_DATA,
  TENANT_DATA,
  STATE_DATA,
  PROFILE_IMAGE,
  USER_DATA,
  ROLE_DATA,
  USER_ADDRESS_DATA,
  USER_ROLE_DATA,
  SUBSCRIPTION_DATA,
  DISTRICT_DATA,
  CATEGORY_DATA,
  PRODUCT_DATA,
  ORDER_DATA,
  ORDER_ITEM_DATA,
  CART_DATA,
  REVIEW_DATA,
  MOCK_IMAGES_SET_1,
  THULIR_FORM_DATA,
  MEMBERSHIP_FORM_DATA,
  SUBSCRIBER_DATA
};
