const jwt = require("jsonwebtoken");
const CONSTANT = require("../utils/const");
const { errorHandlerMiddleware } = require("./errorHandler");
const infoLogger = require("../utils/logger");
const customError = require("../config/errors/index");
const districtRepository = require("../repository/districtRepository");
const stateRepository = require("../repository/stateRepository");
const axios = require('axios');
const productRepository = require("../repository/productRepository");
const sequenceRepository = require("../repository/sequenceRepository");
const { URLSearchParams } = require("url");
require('dotenv').config();

const passwordChangeParams = (id, oldPassword, newPassword) => {
  if (id || oldPassword) {
    if (oldPassword && newPassword) {
      if (id && oldPassword && newPassword) {
        return;
      } else {
        return CONSTANT.PROVIDE_ID;
      }
    } else {
      if (!newPassword && !oldPassword) {
        return CONSTANT.PROVIDE_OLD_NEW_PASSWORD;
      }
      if (!oldPassword) {
        return CONSTANT.PROVIDE_OLD_PASSWORD;
      }
      if (oldPassword && !id) {
        return CONSTANT.PROVIDE_ID_NEW_PASSWORD;
      }
      if (oldPassword) {
        return CONSTANT.PROVIDE_NEW_PASSWORD;
      }
    }
  } else {
    if (!newPassword) {
      return CONSTANT.PROVIDE_ID_OLD_NEW_PASSWORD;
    }
    return CONSTANT.PROVIDE_ID_OLD_PASSWORD;
  }
};

const isAuthFailed = (error) => {
  if (error) {
    throw error;
  }
  return;
};

const createTokenUser = (user) => {
  return {
    email: user.email,
    id: user.id,
    userRoleId: user.userRoleId,
    tenantId: user.tenantId,
  };
};

const createJWT = (payload, expires) => {
  const token = jwt.sign(payload, process.env.LOGIN_TOKEN_SECRET, {
    expiresIn: expires ?? process.env.JWT_LIFETIME,
  });
  return token;
};

const sendErrorResponse = (error, req, res) => {
  const resJson = errorHandlerMiddleware(error, req, res);
  if (res.errorPayload) {
    resJson.resultObject = res.errorPayload;
  }
  res.status(resJson.statusCode).json(resJson);
};

const sendSuccessResponse = (req, res, details, message, statusCode) => {
  const resJson = {
    success: true,
    statusCode: statusCode,
    message: message,
    resultObject: details ? details : {},
  };
  infoLogger.info(
    `${req.url} ${CONSTANT.SUCCESS} ${resJson.success} ${CONSTANT.MESSAGE} ${
      resJson.message
    } ${req.user?._id ? CONSTANT.USERID + req.user._id : ""}`
  );
  res.status(statusCode).json(resJson);
};

const userResponseObject = (user) => {
  const { _id, email, firstName, lastName, gender, phone, passwordToken } =
    user;
  return { _id, email, firstName, lastName, gender, phone, passwordToken };
};

const createUserDetails = (userObject, accessUser) => {
  const {
    firstName,
    lastName,
    email,
    dateOfBirth,
    gender,
    phoneNumber,
    contactNumber,
    password,
    roleId,
    districtId,
    districtIds,
    access,
    stateId,
    streetAddress,
    city,
    state,
    country,
    postalCode,
  } = userObject;
  return {
    userData: {
      firstName,
      lastName,
      email,
      dateOfBirth,
      phoneNumber,
      contactNumber,
      gender,
      tenantId: accessUser?.userId.tenantId.tenantId,
      password,
      createdBy: accessUser?.userId._id,
    },
    roleData: {
      roleId,
      districtId,
      districtIds,
      access,
      stateId,
      createdBy: accessUser?.userId._id,
      updatedBy: accessUser?.userId._id,
    },
    addressData: {
      fullName: `${firstName} ${lastName}`,
      phoneNumber,
      contactNumber,
      streetAddress,
      country,
      city,
      state,
      postalCode,
      isDefaultAddress: true,
      tenantId: accessUser?.userId.tenantId.tenantId,
      createdBy: accessUser?.userId._id,
      updatedBy: accessUser?.userId._id,
    },
  };
};

const UserDetails = (object) => {
  const { userId } = object;
  
  return {
    user: {
      userId: userId.id,
      email:userId.email,
      firstName:userId.firstName,
      lastName:userId.lastName,
      phoneNumber: userId.phoneNumber,
      contactNumber:userId.contactNumber,
      tenant:userId.tenantId.tenantId,
      createdAt:userId.createdAt,
      isActive:userId.isActive,
    }
  };
};


const updateUserDetails = (userObject, accessUser) => {
  const { roleId, phoneNumber} = userObject;
  return {
    roleId,
    phoneNumber,
    updatedBy: accessUser?.userId._id,
    access: userObject.access,
    districtIds: userObject.districtIds,
    updatedAt: Date.now(),
  };
};

const createLoginDetails = (userObject) => {
  const {
    _id,
    firstName,
    lastName,
    email,
    dateOfBirth,
    phoneNumber,
    contactNumber,
    userRoleId,
    gender,
    userAddressId,
    tenantId,
  } = userObject;
  return {
    id: _id,
    firstName,
    lastName,
    email,
    dateOfBirth,
    phoneNumber,
    contactNumber,
    userRoleId: userRoleId._id,
    role: userRoleId?.roleId.role,
    stateId: userRoleId?.stateId?._id,
    districtId: userRoleId?.districtId?._id,
    stateName: userRoleId?.stateId?.stateName,
    districtName: userRoleId?.districtId?.districtName,
    status: userRoleId?.isActive,
    gender,
    userAddressId,
    tenantId: tenantId?.tenantId,
    access: userRoleId?.access,
    districtList: userRoleId?.districtIds?.map((item) => ({ districtId: item._id, districtName : item.districtName }))
  };
};

const createCountryDetails = (object) => {
  const { _id, countryName, countryCode, tenantId } = object;
  return {
    id: _id,
    countryName,
    countryCode,
    tenantId,
  };
};

const createDistrictDetails = (object) => {
  const { _id, districtName, districtCode, tenantId, stateId, createdAt } =
    object;
  return {
    id: _id,
    districtName,
    districtCode,
    tenantId,
    stateId,
    createdAt,
  };
};

const createDistrictList = (object) => {
  const {
    _id,
    districtName,
    districtCode,
    tenantId,
    stateId,
    createdAt,
    isActive,
  } = object;
  return {
    _id,
    districtName,
    districtCode,
    tenantId,
    stateId,
    stateName: object.state[0]?.stateName ?? undefined,
    stateCode: object.state[0]?.stateCode ?? undefined,
    createdAt,
    status: isActive ? "Active" : "Inactive",
  };
};

const createCategoryDetails = (object) => {
  const { _id, categoryName, categoryType, tenantId, categoryId, createdAt } =
    object;
  return {
    id: _id,
    categoryName,
    categoryType,
    tenantId,
    categoryId,
    createdAt,
  };
};

const createStateResponseObject = (state) => {
  const { _id, stateName, stateCode, countryId, tenantId } = state;
  return { _id, stateName, stateCode, countryId, tenantId };
};

const createProfileResponseObject = (profile) => {
  const { _id, userId, fieldname, originalname, mimetype } = profile;
  return { _id, userId, fieldname, originalname, mimetype };
};

const createProductResponseObject = (product) => {
  let productDetails = { ...product };
  productDetails.categoryname = product?.categoryId?.categoryName;
  productDetails.categoryType = product?.categoryId?.categoryType;
  productDetails.stateName = product?.stateId?.stateName;
  productDetails.stateCode = product?.stateId?.stateCode;
  productDetails.categoryId = product?.categoryId?._id;
  productDetails.stateId = product?.stateId?._id;
  return productDetails;
};

const throwAuthError = (type, messageKey) => {
  const messages = {
    tenant: {
      list: CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU,
      create: CONSTANT.CREATE_USER_ONLY_FOR_YOUR_TENANT,
    },
    country: {
      list: CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU,
      create: CONSTANT.CREATE_USER_ONLY_FOR_YOUR_COUNTRY,
    },
    state: {
      list: CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU,
      create: CONSTANT.CREATE_ONLY_DISTRICT_USER,
    },
    district: {
      list: CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU,
      create: CONSTANT.CREATE_USER_ONLY_FOR_YOUR_DISTRICT,
    },
  };
  throw new customError.UnauthenticatedError(messages[messageKey][type]);
};

const userValidates = (accessUser, state, districts, id, type) => {
  const userTenantId = accessUser?.userId?.tenantId?.tenantId;
  const userCountryId = accessUser?.stateId?.countryId?.toString();
  const userStateId = accessUser?.stateId?._id?.toString();
  const userDistrictIds = (accessUser?.districtIds || [])?.map(d => d._id?.toString());
  const accessUserRole = accessUser?.roleId?.role

  const stateTenantId = state?.tenantId;
  const stateCountryId = state?.countryId?.toString();
  const payloadStateId = id?.stateId;
  const payloadDistrictIds = id?.districtIds?.map((d) => d.toString()) || [];
  const districtTenantIds = districts?.map(d => d.tenantId);

  if (stateCountryId && userCountryId && userCountryId !== stateCountryId) {
    throwAuthError(type, "country");
  }
  
  if (
    (stateTenantId && userTenantId !== stateTenantId) ||
    districtTenantIds?.some(tId => tId !== userTenantId)
  ) {
    throwAuthError(type, "tenant");
  }

  if (payloadStateId && userStateId && userStateId !== payloadStateId) {
    throwAuthError(type, "state");
  }
  if (
    payloadDistrictIds.length > 0 && userDistrictIds.length > 0 &&
    !payloadDistrictIds.every(id => userDistrictIds.includes(id)) && accessUserRole !== CONSTANT.STATE_ADMIN_ROLE && accessUserRole !== CONSTANT.STATE_MEMBER_ROLE
  ) {
    throwAuthError(type, "district");
  }
};

const updateUserValidate = (accessUser, user) => {
  if (accessUser.roleId.role === CONSTANT.SUPER_ADMIN_ROLE) {
    if (user.tenantId.tenantId !== accessUser.userId.tenantId.tenantId) {
      throw new customError.UnauthenticatedError(
        CONSTANT.UPDATE_USER_ONLY_FOR_YOUR_TENANT
      );
    }
  } else if (accessUser.roleId.role === CONSTANT.STATE_ADMIN_ROLE) {

    if ((user.userRoleId.districtId && user.userRoleId.districtId.stateId.toString() != accessUser.stateId._id.toString()) ||
      (user.userRoleId.stateId && user.userRoleId.stateId._id.toString() != accessUser.stateId._id.toString())
    ) {
      throw new customError.UnauthenticatedError(
        CONSTANT.UPDATE_USER_ONLY_FOR_YOUR_COUNTRY
      );
    }
    if (accessUser.userId._id.toString() === user._id.toString()) {
      throw new customError.UnauthenticatedError(
        CONSTANT.YOU_CANNOT_UPDATE_YOUR_OWN_ROLE
      );
    }
  } else if (accessUser.roleId.role === CONSTANT.DISTRICT_ADMIN_ROLE) {
    if (
      user.userRoleId.districtId &&
      accessUser.districtId._id &&
      user.userRoleId.districtId._id.toString() !==
        accessUser.districtId._id.toString()
    ) {
      throw new customError.UnauthenticatedError(
        CONSTANT.UPDATE_USER_ONLY_FOR_YOUR_DISTRICT
      );
    }
  }
};

const createSubscribeDetailList = (subscriptionObject) => {
  const {
    _id,
    userId,
    tenantId,
    subscriptionType,
    startDate,
    endDate,
    stateId,
    price,
    testType,
    autoRenewal,
    subscriptionStatus,
    createdAt,
    updatedAt,
    isActive,
    magazineId,
    updatedBy,
    subUniqueId,
  } = subscriptionObject;

  return {
    id: _id,
    firstName: userId?.firstName,
    lastName: userId?.lastName,
    magazine: magazineId?.title,
    startDate,
    state: stateId?.stateName,
    endDate,
    subscriptionType,
    testType,
    isExpired: new Date() > new Date(endDate),
    price,
    autoRenewal,
    tenantId,
    status: isActive,
    subscriptionStatus,
    createdAt,
    updatedBy,
    subUniqueId,
    updatedAt,
  };
};

const getSubscriptionDetails = (object, accessUser) => {
  const {
    productId,
    testType,
    subscriptionType,
    gender,
    startDate,
    endDate,
    price,
    type,
    districtId,
    stateId,
    numberOfSubscription,
    autoRenewal,
    firstName,
    lastName,
    email,
    phoneNumber,
    address,
    city,
    state,
    postalCode,
    nameOfInstitution,
    headOfInstitution,
  } = object;

  return {
    subscriptionData: {
      productId,
      testType,
      subscriptionType,
      startDate,
      endDate,
      price,
      type,
      districtId,
      stateId,
      tenantId: accessUser?.userId.tenantId.tenantId,
      numberOfSubscription,
      autoRenewal,
      nameOfInstitution,
      headOfInstitution,
      createdBy: accessUser?.userId._id,
      updatedBy: accessUser?.userId._id,
    },
    subscriberData: {
      subscriptionId: "",
      firstName,
      lastName,
      email,
      gender,
      phoneNumber,
      address,
      city,
      state,
      postalCode,
      tenantId: accessUser?.userId.tenantId.tenantId,
      createdBy: accessUser?.userId._id,
      updatedBy: accessUser?.userId._id,
    },
  };
};

const updateSubscriptionStatus = (subscriptionStatusObject) => {
  const { _id, subscriptionId, subscriptionStatus, remarks, subUniqueId } =
    subscriptionStatusObject;

  return {
    id: _id,
    subscriptionId,
    subscriptionStatus,
    remarks,
    subUniqueId,
  };
};

const createSubscriptionDetails = (object, accessUser, stateId, categoryId) => {
  const {
    _id,
    productId,
    testType,
    gender,
    subscriptionType,
    startDate,
    endDate,
    price,
    discountPercentage,
    totalPrice,
    type,
    districtId,
    numberOfSubscription,
    autoRenewal,
    firstName,
    lastName,
    email,
    phoneNumber,
    address,
    city,
    state,
    postalCode,
    nameOfInstitution,
    headOfInstitution,
    subscriptionId,
    subUniqueId,
  } = object;

  return {
    subscriptionData: {
      _id,
      productId,
      categoryId: categoryId._id ?? categoryId,
      testType,
      subscriptionType,
      startDate,
      endDate,
      price,
      discountPercentage,
      totalPrice,
      type,
      districtId,
      stateId,
      subUniqueId,
      tenantId: accessUser?.userId.tenantId.tenantId,
      numberOfSubscription,
      autoRenewal,
      nameOfInstitution: nameOfInstitution == "" ? undefined : nameOfInstitution,
      headOfInstitution: headOfInstitution == "" ? undefined : headOfInstitution,
      createdBy: accessUser?.userId._id,
      updatedBy: accessUser?.userId._id,
    },
    subscriberData: {
      subscriptionId,
      firstName,
      lastName,
      email,
      gender,
      phoneNumber,
      address,
      city,
      state,
      postalCode,
      tenantId: accessUser?.userId.tenantId.tenantId,
      createdBy: accessUser?.userId._id,
      updatedBy: accessUser?.userId._id,
    },
  };
};

const validateDistricts = async (districtId, user) => {
  const districtIds = Array.isArray(districtId) ? districtId : [districtId];

  for (const id of districtIds) {
    const district = await districtRepository.findOne({
      _id: id,
      isActive: true,
      tenantId: user?.userId?.tenantId?.tenantId,
    });

    if (!district) {
      throw new customError.NotFoundError(
        `The ${CONSTANT.DISTRICT} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
      );
    }

    if (!user?.stateId && user?.districtIds?.length > 0) {
      const isDistrictMatch = user?.districtIds?.some(
        (d) => d._id.toString() === id.toString()
      );

      if (!isDistrictMatch) {
        throw new customError.BadRequestError(
          `The ${CONSTANT.DISTRICT} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLowerCase()}`
        );
      }
    }

    if (
      user?.stateId &&
      user?.districtIds?.length > 0 &&
      !user?.districtIds?.some((d) => d._id.toString() === id.toString())
    ) {
      throw new customError.BadRequestError(
        `The ${CONSTANT.DISTRICT} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLowerCase()}`
      );
    }
  }
};

const validateState = async (stateId, user) => {
  const state = await stateRepository.findOne({
    _id: stateId,
    isActive: true,
    tenantId: user?.userId?.tenantId?.tenantId,
    });

      if (!state) {
        throw new customError.NotFoundError(
          `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
        );
      }
   if (user?.stateId && stateId && user?.stateId?._id.toString() !== stateId) {
        throw new customError.BadRequestError(
          `The ${
            CONSTANT.STATE
          } ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLowerCase()}`
        );
      }
      if (!user?.stateId && user?.districtIds?.length > 0) {
        const isStateMatch = user?.districtIds?.some(
          (d) => d.stateId.toString() === stateId
        );
        if (!isStateMatch) {
          throw new customError.BadRequestError(
            `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU.toLowerCase()}`
          );
        }
      }
};

const createWooApi = () => {
  const normalizedBase = process.env.TNSF_API_URL
    ? process.env.TNSF_API_URL.replace(/\/$/, "")
    : process.env.TNSF_API_URL;

  let wooApi;
  if (normalizedBase && normalizedBase.startsWith("http://")) {
    // HTTP: use query params, no auth headers
    wooApi = axios.create({
      baseURL: normalizedBase,
    });
  } else {
    // HTTPS: use Basic Auth headers
    wooApi = axios.create({
      baseURL: normalizedBase,
      auth: {
        username: process.env.TNSF_CONSUMER_KEY,
        password: process.env.TNSF_CONSUMER_SECRET,
      },
    });
  }
  return wooApi;
};

const generateSequenceNumber = (prefix = "SITE", currentNumber = 0, padding = 4) => {
  const nextNumber = currentNumber + 1;
  const paddedNumber = nextNumber.toString().padStart(padding, '0');
  return `${prefix}${paddedNumber}`;
};

const getNextSequenceNumber = async (sequenceType = "SITE") => {
  try {
    // Get the next sequence number using the existing model structure
    const nextSeq = await sequenceRepository.getNextSequence(sequenceType);
    
    // Generate the formatted sequence number
    return generateSequenceNumber(sequenceType, nextSeq - 1, 4);
  } catch (error) {
    console.error('Error generating sequence number:', error);
    // Fallback to timestamp-based unique number
    const timestamp = Date.now().toString().slice(-4);
    return `${sequenceType}${timestamp}`;
  }
};

const fetchOrders = async ({ id, status = "any", date = "", date_to = "" }) => {
  const wooApi = createWooApi();
  const normalizedBase = process.env.TNSF_API_URL
    ? process.env.TNSF_API_URL.replace(/\/$/, "")
    : process.env.TNSF_API_URL;

  if (!wooApi) {
    throw new Error("Invalid or missing TNSF_API_URL. Check environment configuration.");
  }

  // Normalize id to support single id or array of ids
  let rawIds;
  if (Array.isArray(id)) {
    rawIds = id.join(",");
  } else if (id !== undefined && id !== null) {
    rawIds = String(id);
  } else {
    throw new Error("id is required (single number or array of numbers)");
  }

  const parts = rawIds.split(",").map((p) => p.trim()).filter(Boolean);

  if (parts.length === 0) {
    throw new Error("Please provide at least one product ID");
  }

  // Validate numeric
  for (const p of parts) {
    if (!/^\d+$/.test(p)) {
      throw new Error("All product IDs must be numeric");
    }
  }

  // Sanitize: to ints, unique, non-empty
  const numericIds = Array.from(
    new Set(
      parts
        .map((p) => parseInt(p, 10))
        .filter((n) => Number.isInteger(n) && n > 0)
    )
  );

  if (numericIds.length === 0) {
    throw new Error("No valid product IDs after sanitization");
  }

  // Prepare payload as expected by the /orders-by-product WordPress REST route:
  // ids: comma-separated, status/date/date_to as strings.
  const payload = {
    ids: numericIds.join(","), // e.g. "1,2,3"
    status: status || "any",
    date: date || "",
    date_to: date_to || "",
  };

  try {
    // For HTTP URLs, we still need to pass consumer_key/consumer_secret.
    // Since the new endpoint is POST JSON, add them as query params, like before.
    const params = new URLSearchParams();
    if (normalizedBase && normalizedBase.startsWith("http://")) {
      params.append("consumer_key", process.env.TNSF_CONSUMER_KEY);
      params.append("consumer_secret", process.env.TNSF_CONSUMER_SECRET);
    }

    let path = "/orders-by-product";
    const qs = params.toString();
    if (qs) {
      path += `?${qs}`;
    }

    console.log("Posting to Woo orders-by-product:", {
      path,
      payload,
    });

    // Use POST to match register_rest_route('wc/v3', '/orders-by-product', [ 'methods' => 'POST', ... ])
    const response = await wooApi.post(path, payload);

    if (!Array.isArray(response.data)) {
      throw new Error("WooCommerce orders response is not an array");
    }

    return response.data;
  } catch (err) {
    if (err.response) {
      console.error(`WooCommerce API error ${err.response.status}:`, err.response.data);
    } else {
      console.error("WooCommerce request failed:", err.message);
    }
    throw err;
  }
};


const formatWooOrder = async(order) => {
      const formattedOrder = {
        order_id: order.order_id,
        status: order.status || "",
        total: order.total || "0.00",
        payment_method: order.payment_method || "",
        transaction_id: order.transaction_id || "",
        customer_id: order.customer_id || 0,
        date_created: order.date_created
          ? {
              date: order.date_created.date,
              timezone_type: order.date_created.timezone_type || 1,
              timezone: order.date_created.timezone || "+00:00",
            }
          : null,
        date_paid: order.date_paid
          ? {
              date: order.date_paid.date,
              timezone_type: order.date_paid.timezone_type || 1,
              timezone: order.date_paid.timezone || "+00:00",
            }
          : null,
        billing: {
          first_name: order.billing?.first_name || "",
          last_name: order.billing?.last_name || "",
          company: order.billing?.company || "",
          address_1: order.billing?.address_1 || "",
          address_2: order.billing?.address_2 || "",
          city: order.billing?.city || "",
          state: order.billing?.state || "",
          postcode: order.billing?.postcode || "",
          country: order.billing?.country || "",
          email: order.billing?.email || "",
          phone: order.billing?.phone || "",
        },
        line_items: (order.line_items || []).map((li) => ({
          productId: li.productId ?? li.product_id ?? 0,
          name: li.name || "",
          quantity: li.quantity || 0,
          price: parseFloat(li.price) || 0,
          total: parseFloat(li.total) || 0,
          testType: li.testType || "" ,
        })),
      };
      const formattedSubscriber = {
        subscriptionId: "",
        firstName: formattedOrder.billing.first_name || "",
        lastName: formattedOrder.billing.last_name || "",
        email: formattedOrder.billing.email || "",
        phoneNumber: formattedOrder.billing.phone || "",
        gender: "Female",
        address:
          formattedOrder.billing.address_1 +
          " " +
          formattedOrder.billing.address_2,
        city: formattedOrder.billing.city || "",
        state: formattedOrder.billing.state || "",
        postalCode: formattedOrder.billing.postcode || "",
        isActive: true,
        tenantId: "T001",
      };

      const formattedProductName = lineItem => {
        if(!lineItem || !lineItem.testType) return "";
        const nameParts = lineItem.testType.split("-");
        const toSentenceCase = (str) => {
          return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
        };
        return nameParts.length > 1 ?
         toSentenceCase(nameParts[0]) + " " + toSentenceCase(nameParts[1]) : 
         toSentenceCase(lineItem.testType);

      }
      const title = formattedProductName(formattedOrder.line_items[0])==""? formattedOrder.line_items[0].name : formattedProductName(formattedOrder.line_items[0]);
      const productId = formattedOrder.line_items[0].productId;
      const safeTitle = title.normalize("NFKC").replace(/[-–—]/g, '[-–—]');          // Fix Tamil (and all Unicode)
       
      
      // Search by both title (regex) OR productId
      const productWithCategories = await productRepository.findOne({
        $or: [
          { title: { $regex: new RegExp(`^${safeTitle}$`, 'i') } },
          { productId: productId }
        ],
        isActive: true
      });
      console.log(productWithCategories);
      
      const nextSiteNumber = await getNextSequenceNumber("SITE");
      const formattedSubscription = {
        productId: productWithCategories._id,
        categoryId: productWithCategories.categoryId,
        testType: {
          online: false,
          offline: true,
        },
        subscriptionType: "Yearly",
        startDate: formattedOrder.date_created.date,
        endDate: new Date(
          new Date(formattedOrder.date_created.date).getTime() +
            365 * 24 * 60 * 60 * 1000
        ).toISOString(),
        price: formattedOrder.total,
        discountPercentage: 0,
        totalPrice: formattedOrder.total,
        autoRenewal: false,
        subscriptionStatus: "New",
        status: "Active",
        numberOfSubscription: 1,
        stateId: productWithCategories.stateId,
        districtId: productWithCategories.districtId,
        tenantId: "T001",
        isActive: true,
        subUniqueId: nextSiteNumber,
        from:"Portal" ,
        extendDate: null,
      };

      return{subscriptionData: formattedSubscription, subscriberData: formattedSubscriber}
};




module.exports = {
  passwordChangeParams,
  isAuthFailed,
  createTokenUser,
  sendErrorResponse,
  sendSuccessResponse,
  getSubscriptionDetails,
  userResponseObject,
  createJWT,
  createUserDetails,
  createProfileResponseObject,
  createLoginDetails,
  createCountryDetails,
  createDistrictDetails,
  createStateResponseObject,
  createDistrictList,
  createProductResponseObject,
  createSubscriptionDetails,
  createCategoryDetails,
  userValidates,
  createSubscribeDetailList,
  updateSubscriptionStatus,
  updateUserValidate,
  updateUserDetails,
  UserDetails,
  validateDistricts,
  validateState,
  fetchOrders,
  formatWooOrder,
  generateSequenceNumber,
  getNextSequenceNumber
};
