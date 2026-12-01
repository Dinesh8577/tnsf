const Joi = require("joi");
const JoiObjectId = require("joi-objectid")(Joi);
const CONSTANT = require("../utils/const");

const createProductSchema = Joi.object({
  title: Joi.string().trim().min(1).required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_TITLE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_TITLE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_TITLE,
  }),
  images: Joi.array().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_REMOVED_IMAGES,
  }),
  description: Joi.string().trim().min(1).messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_DESCRIPTION,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_DESCRIPTION,
  }),

  price: Joi.number().positive().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_PRICE,
    "number.base": CONSTANT.PLEASE_PROVIDE_VALID_PRICE,
    "number.positive": CONSTANT.PLEASE_PROVIDE_VALID_PRICE,
  }),

  stockQuantity: Joi.number().integer().min(0).required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_STOCK_QUANTITY,
    "number.base": CONSTANT.PLEASE_PROVIDE_VALID_STOCK_QUANTITY,
  }),

  language: Joi.string().trim().min(1).messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_LANGUAGE,
  }),

  type:  JoiObjectId().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID,
  }),

  subFrequency: Joi.string()
  .valid(CONSTANT.MONTHLY,
      CONSTANT.WEEKLY,
      CONSTANT.YEARLY)
  .messages({
      "any.only": `Sub frequency ${CONSTANT.IS_NOT_SUPPORTED}`,
  }),

  isAvailable: Joi.string()
  .valid("true", "false")
  .required()
  .messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_AVAILABILITY,
    "any.only": CONSTANT.PLEASE_PROVIDE_VALID_AVAILABILITY,
  }),

  ageGroup: Joi.string().trim().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_AGE_GROUP,
  }),

  categoryId: JoiObjectId().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID_OF_CATEGORY_GENRE_TYPE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID_OF_CATEGORY_GENRE_TYPE,
  }),

  isbn: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_ISBN,
  }),

  author: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_AUTHOR_NAME,
  }),

  publisher: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_PUBLISHER_NAME,
  }),

  publishedDate: Joi.string().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_VALID_PUBLISHED_DATE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_VALID_PUBLISHED_DATE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_VALID_PUBLISHED_DATE,
  }),

  stateId: JoiObjectId().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_STATE_ID,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_STATE_ID,
    "string.empty": CONSTANT.PLEASE_PROVIDE_STATE_ID,
  }),

  tenantId: Joi.string().trim().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
    "string.empty": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
  }),
});

const createTestProductSchema = Joi.object({
  title: Joi.string().trim().min(1).required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_TITLE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_TITLE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_TITLE,
  }),
  images: Joi.array().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_REMOVED_IMAGES,
  }),
  description: Joi.string().trim().min(1).messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_DESCRIPTION,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_DESCRIPTION,
  }),

  price: Joi.number().positive().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_PRICE,
    "number.base": CONSTANT.PLEASE_PROVIDE_VALID_PRICE,
    "number.positive": CONSTANT.PLEASE_PROVIDE_VALID_PRICE,
  }),

  stockQuantity: Joi.number().integer().min(0).required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_STOCK_QUANTITY,
    "number.base": CONSTANT.PLEASE_PROVIDE_VALID_STOCK_QUANTITY,
  }),

  language: Joi.string().trim().min(1).messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_LANGUAGE,
  }),

  type:  JoiObjectId().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID,
  }),

  subFrequency: Joi.string()
  .valid(CONSTANT.MONTHLY,
      CONSTANT.WEEKLY,
      CONSTANT.YEARLY)
  .messages({
      "any.only": `Sub frequency ${CONSTANT.IS_NOT_SUPPORTED}`,
  }),

  isAvailable: Joi.string()
  .valid("true", "false")
  .required()
  .messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_AVAILABILITY,
    "any.only": CONSTANT.PLEASE_PROVIDE_VALID_AVAILABILITY,
  }),

  ageGroup: Joi.string().trim().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_AGE_GROUP,
  }),

  categoryId: JoiObjectId().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID_OF_CATEGORY_GENRE_TYPE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID_OF_CATEGORY_GENRE_TYPE,
  }),

  stateId: JoiObjectId().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_STATE_ID,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_STATE_ID,
    "string.empty": CONSTANT.PLEASE_PROVIDE_STATE_ID,
  }),

  tenantId: Joi.string().trim().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
    "string.empty": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
  }),
});

const updateProductSchema = Joi.object({
  title: Joi.string().trim().min(1).required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_TITLE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_TITLE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_TITLE,
  }),

  description: Joi.string().trim().min(1).messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_DESCRIPTION,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_DESCRIPTION,
  }),

  price: Joi.number().positive().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_PRICE,
    "number.base": CONSTANT.PLEASE_PROVIDE_VALID_PRICE,
    "number.positive": CONSTANT.PLEASE_PROVIDE_VALID_PRICE,
  }),

  stockQuantity: Joi.number().integer().min(0).required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_STOCK_QUANTITY,
    "number.base": CONSTANT.PLEASE_PROVIDE_VALID_STOCK_QUANTITY,
  }),

  language: Joi.string().trim().min(1).messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_LANGUAGE,
  }),

  type:  JoiObjectId().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID,
  }),

  subFrequency: Joi.string()
  .valid(CONSTANT.MONTHLY,
      CONSTANT.WEEKLY,
      CONSTANT.YEARLY)
  .messages({
      "any.only": `Sub frequency ${CONSTANT.IS_NOT_SUPPORTED}`,
  }),

  isAvailable: Joi.string()
    .valid("true", "false")
    .required()
    .messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_AVAILABILITY,
      "any.only": CONSTANT.PLEASE_PROVIDE_VALID_AVAILABILITY,
    }),

  ageGroup: Joi.string().trim().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_AGE_GROUP,
  }),

  categoryId: JoiObjectId().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID_OF_CATEGORY_GENRE_TYPE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID_OF_CATEGORY_GENRE_TYPE,
  }),

  isbn: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_ISBN,
  }),

  author: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_AUTHOR_NAME,
  }),

  publisher: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_PUBLISHER_NAME,
  }),

  publishedDate: Joi.string().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_VALID_PUBLISHED_DATE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_VALID_PUBLISHED_DATE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_VALID_PUBLISHED_DATE,
  }),

  stateId: JoiObjectId().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_STATE_ID,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_STATE_ID,
    "string.empty": CONSTANT.PLEASE_PROVIDE_STATE_ID,
  }),

  tenantId: Joi.string().trim().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
    "string.empty": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
  }),
  recoveredImagesId: Joi.array().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_RECOVERED_IMAGES,
  }),
  removedImagesId: Joi.array().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_REMOVED_IMAGES,
  })
});

const updateTestProductSchema = Joi.object({
  title: Joi.string().trim().min(1).required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_TITLE,
    "string.empty": CONSTANT.PLEASE_PROVIDE_TITLE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_TITLE,
  }),

  description: Joi.string().trim().min(1).messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_DESCRIPTION,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_DESCRIPTION,
  }),

  price: Joi.number().positive().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_PRICE,
    "number.base": CONSTANT.PLEASE_PROVIDE_VALID_PRICE,
    "number.positive": CONSTANT.PLEASE_PROVIDE_VALID_PRICE,
  }),

  stockQuantity: Joi.number().integer().min(0).required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_STOCK_QUANTITY,
    "number.base": CONSTANT.PLEASE_PROVIDE_VALID_STOCK_QUANTITY,
  }),

  language: Joi.string().trim().min(1).messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_LANGUAGE,
  }),

  type:  JoiObjectId().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID,
  }),

  subFrequency: Joi.string()
  .valid(CONSTANT.MONTHLY,
      CONSTANT.WEEKLY,
      CONSTANT.YEARLY)
  .messages({
      "any.only": `Sub frequency ${CONSTANT.IS_NOT_SUPPORTED}`,
  }),

  isAvailable: Joi.string()
  .valid("true", "false")
  .required()
  .messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_AVAILABILITY,
    "any.only": CONSTANT.PLEASE_PROVIDE_VALID_AVAILABILITY,
  }),

  ageGroup: Joi.string().trim().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_AGE_GROUP,
  }),

  categoryId: JoiObjectId().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID_OF_CATEGORY_GENRE_TYPE,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_CATEGORY_ID_OF_CATEGORY_GENRE_TYPE,
  }),

  stateId: JoiObjectId().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_STATE_ID,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_STATE_ID,
    "string.empty": CONSTANT.PLEASE_PROVIDE_STATE_ID,
  }),

  tenantId: Joi.string().trim().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
    "string.empty": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
  }),
  recoveredImagesId: Joi.array().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_RECOVERED_IMAGES,
  }),
  removedImagesId: Joi.array().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_REMOVED_IMAGES,
  })
});

module.exports = { createProductSchema, createTestProductSchema, updateProductSchema, updateTestProductSchema };
