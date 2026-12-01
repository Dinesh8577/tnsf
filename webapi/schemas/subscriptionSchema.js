const Joi = require("joi");
const JoiObjectId = require("joi-objectid")(Joi);
const CONSTANT = require("../utils/const");

const createSubscriptionSchema = Joi.object({
  productId: JoiObjectId().required().disallow("").messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_PRODUCT_ID,
    "string.empty": CONSTANT.PLEASE_PROVIDE_PRODUCT_ID,
  }),
  testType: Joi.object({
    offline: Joi.boolean().required().messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_TEST_TYPE,
    }),
    online: Joi.boolean().required().messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_TEST_TYPE,
    }),
  })
    .custom((value, helpers) => {
      if (
        (value.offline && value.online) ||
        (!value.offline && !value.online)
      ) {
        return helpers.error("any.invalid");
      }
      return value;
    })
    .required()
    .messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_TEST_TYPE,
      "object.base": CONSTANT.PLEASE_PROVIDE_TEST_TYPE,
    }),
  type: Joi.object({
    single: Joi.boolean().required().messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_TYPE,
    }),
    bulk: Joi.boolean().required().messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_TYPE,
    }),
  }).custom((value, helpers) => {
    if ((value.single && value.bulk) || (!value.single && !value.bulk)) {
      return helpers.error("any.invalid");
    }
    return value;
  }),
  test: Joi.boolean(),
  gender: Joi.string().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_GENDER,
    "string.empty": CONSTANT.PLEASE_PROVIDE_GENDER,
  }),
  startDate: Joi.string().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_START_DATE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_START_DATE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_START_DATE,
  }),
  endDate: Joi.string().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_END_DATE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_END_DATE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_END_DATE,
  }),
  price: Joi.number().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_PRICE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_PRICE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_PRICE,
  }),
  discountPercentage: Joi.number().required().messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_DISCOUNT_PERCENTAGE,
      "any.invalid": CONSTANT.PLEASE_PROVIDE_DISCOUNT_PERCENTAGE,
      "string.empty": CONSTANT.PLEASE_PROVIDE_DISCOUNT_PERCENTAGE})
  ,
  totalPrice: Joi.number().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_TOTAL_AMOUNT,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_TOTAL_AMOUNT,
    "string.empty": CONSTANT.PLEASE_PROVIDE_TOTAL_AMOUNT,
  })
  ,
  numberOfSubscription: Joi.number()
    .required()
    .when("type.single", {
      is: true,
      then: Joi.number().equal(1).messages({
        "any.only": CONSTANT.PLEASE_PROVIDE_SINGLE_SUBSCRIPTION_COUNT,
      }),
    })
    .when("type.bulk", {
      is: true,
      then: Joi.number().greater(1).messages({
        "number.greater": CONSTANT.PLEASE_PROVIDE_BULK_SUBSCRIPTION_COUNT,
      }),
    })
    .messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_NO_OF_SUBSCRIPTION,
      "any.invalid": CONSTANT.PLEASE_PROVIDE_NO_OF_SUBSCRIPTION,
      "string.empty": CONSTANT.PLEASE_PROVIDE_NO_OF_SUBSCRIPTION,
    }),
  autoRenewal: Joi.boolean().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_AUTO_RENEWAL,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_AUTO_RENEWAL,
    "string.empty": CONSTANT.PLEASE_PROVIDE_AUTO_RENEWAL,
  }), subscriptionType: Joi.string().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_SUBSCRIPTION_TYPE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_SUBSCRIPTION_TYPE,
  }),
  districtId: Joi.string().trim().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_DISTRICT_ID,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_DISTRICT_ID,
    "string.empty": CONSTANT.PLEASE_PROVIDE_DISTRICT_ID,
  }),
  firstName: Joi.string().trim().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_FIRST_NAME,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_FIRST_NAME,
    "string.empty": CONSTANT.PLEASE_PROVIDE_FIRST_NAME,
  }),
  lastName: Joi.string().trim().optional().allow(""),
  firstName: Joi.string().trim().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_FIRST_NAME,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_FIRST_NAME,
    "string.empty": CONSTANT.PLEASE_PROVIDE_FIRST_NAME,
  }),
  email: Joi.string().email().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_EMAIL,
    "string.email": CONSTANT.PLEASE_PROVIDE_VALID_EMAIL,
    "any.required": CONSTANT.PLEASE_PROVIDE_EMAIL,
  }),
 
  phoneNumber: Joi.string()
    .pattern(/^\d{10}$/)
    .required()
    .messages({
      "string.pattern.base": CONSTANT.PLEASE_PROVIDE_VALID_PHONE_NUMBER,
      "string.empty": CONSTANT.PLEASE_PROVIDE_PHONE,
    }),
  address: Joi.string().trim().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_ADDRESS,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_ADDRESS,
    "string.empty": CONSTANT.PLEASE_PROVIDE_ADDRESS,
  }),
  postalCode: Joi.string()
    .trim()
    .pattern(/^\d{6}$/)
    .optional()
    .messages({
      "string.empty": CONSTANT.PLEASE_PROVIDE_POSTAL_CODE,
      "string.pattern.base": CONSTANT.PLEASE_PROVIDE_VALID_POSTAL_CODE,
    }),
  city: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_VALID_CITY,
    "any.required": CONSTANT.PLEASE_PROVIDE_CITY,
  }),
  state: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_VALID_STATE,
    "any.required": CONSTANT.PLEASE_PROVIDE_STATE,
  }),

  nameOfInstitution: Joi.string()
    .required()
    .messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_NAME_OF_INSTITUTION,
      "string.empty": CONSTANT.PLEASE_PROVIDE_NAME_OF_INSTITUTION,
    })
    .when("type.bulk", {
      is: true,
      then: Joi.required().messages({
        "any.required": CONSTANT.PLEASE_PROVIDE_NAME_OF_INSTITUTION,
        "object.base": CONSTANT.PLEASE_PROVIDE_NAME_OF_INSTITUTION,
      }),
      otherwise: Joi.valid("").messages({
        "any.only": CONSTANT.NAME_OF_INSTITUTION_MUST_BE_EMPTY,
      }),
    }),
  headOfInstitution: Joi.string()
    .required()
    .messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_HEAD_OF_INSTITUTION,
      "string.empty": CONSTANT.PLEASE_PROVIDE_HEAD_OF_INSTITUTION,
    })
    .when("type.bulk", {
      is: true,
      then: Joi.required().messages({
        "any.required": CONSTANT.PLEASE_PROVIDE_HEAD_OF_INSTITUTION,
        "object.base": CONSTANT.PLEASE_PROVIDE_HEAD_OF_INSTITUTION,
      }),
      otherwise: Joi.valid("").messages({
        "any.only": CONSTANT.HEAD_OF_INSTITUTION_MUST_BE_EMPTY,
      }),
    }),
});

const updateSubscriptionSchema = Joi.object({
  testType: Joi.object({
    offline: Joi.boolean().required().messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_TEST_TYPE,
    }),
    online: Joi.boolean().required().messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_TEST_TYPE,
    }),
  })
    .required()
    .messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_TEST_TYPE,
      "object.base": CONSTANT.PLEASE_PROVIDE_TEST_TYPE,
    }),
  member: Joi.boolean().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_PUBLIC_USER,
  }),
  gender: Joi.string().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_GENDER,
    "string.empty": CONSTANT.PLEASE_PROVIDE_GENDER,
  }),
  startDate: Joi.string().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_START_DATE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_START_DATE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_START_DATE,
  }),
  endDate: Joi.string().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_END_DATE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_END_DATE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_END_DATE,
  }),
  price: Joi.number().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_PRICE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_PRICE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_PRICE,
  }), subscriptionType: Joi.string().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_SUBSCRIPTION_TYPE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_SUBSCRIPTION_TYPE,
  }),
  autoRenewal: Joi.boolean().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_AUTO_RENEWAL,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_AUTO_RENEWAL,
    "string.empty": CONSTANT.PLEASE_PROVIDE_AUTO_RENEWAL,
  }),
  stateId: Joi.string()
    .trim()
    .when("member", {
      is: false,
      then: Joi.required().messages({
        "any.required": CONSTANT.PLEASE_PROVIDE_STATE_ID,
        "any.invalid": CONSTANT.PLEASE_PROVIDE_STATE_ID,
        "string.empty": CONSTANT.PLEASE_PROVIDE_STATE_ID,
      }),
      otherwise: Joi.optional(),
    }),
  tenantId: Joi.string()
    .trim()
    .when("member", {
      is: false,
      then: Joi.required().messages({
        "any.required": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
        "string.empty": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
      }),
      otherwise: Joi.optional(),
    }),
});

const subscriptionStatusSchema = Joi.object({
  subscriptionId: Joi.array()
    .items(
      JoiObjectId().required().disallow("").messages({
        "any.required": CONSTANT.PLEASE_PROVIDE_SUBSCRIPTION_ID,
        "string.empty": CONSTANT.PLEASE_PROVIDE_SUBSCRIPTION_ID,
      })
    ),
  subscriptionStatus: Joi.string().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_SUBSCRIPTION_STATUS,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_SUBSCRIPTION_STATUS,
    "string.empty": CONSTANT.PLEASE_PROVIDE_SUBSCRIPTION_STATUS,
  }),
  remarks: Joi.string()
    .trim()
    .when("subscriptionStatus", {
      is: CONSTANT.ON_HOLD,
      then: Joi.required().messages({
        "any.required": CONSTANT.PLEASE_PROVIDE_REMARKS,
        "string.empty": CONSTANT.PLEASE_PROVIDE_REMARKS,
      }),
      otherwise: Joi.optional(),
    }),
});

const updateSubscriptionStatusSchemaOnApprove = Joi.object({
  phoneNumber: Joi.string()
  .pattern(/^\d{10}$/)
  .required()
  .messages({
    "string.pattern.base": CONSTANT.PLEASE_PROVIDE_VALID_PHONE_NUMBER,
    "string.empty": CONSTANT.PLEASE_PROVIDE_PHONE,
  }),
  address: Joi.string()
  .trim()
  .required()
  .messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_ADDRESS,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_ADDRESS,
    "string.empty": CONSTANT.PLEASE_PROVIDE_ADDRESS,
  }),
  postalCode: Joi.string()
    .trim()
    .pattern(/^\d{6}$/)
    .optional()
    .messages({
      "string.empty": CONSTANT.PLEASE_PROVIDE_POSTAL_CODE,
      "string.pattern.base": CONSTANT.PLEASE_PROVIDE_VALID_POSTAL_CODE, 
    }),
  city: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_VALID_CITY,
    "any.required": CONSTANT.PLEASE_PROVIDE_CITY,
  }),
  state: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_VALID_STATE,
    "any.required": CONSTANT.PLEASE_PROVIDE_STATE,
  }),
  email: Joi.string().email().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_EMAIL,
    "string.email": CONSTANT.PLEASE_PROVIDE_VALID_EMAIL,
    "any.required": CONSTANT.PLEASE_PROVIDE_EMAIL,
  }),

})

module.exports = { createSubscriptionSchema, updateSubscriptionSchema, subscriptionStatusSchema , updateSubscriptionStatusSchemaOnApprove};
