const Joi = require("joi");
const JoiObjectId = require("joi-objectid")(Joi);
const CONSTANT = require("../utils/const");

const createStateSchema = Joi.object({
  stateName: Joi.string()
    .trim()
    .pattern(/^[A-Za-z\s]+$/)
    .required()
    .disallow("")
    .messages({
      "string.pattern.base": CONSTANT.INVALID_STATE_NAME,
      "any.required": CONSTANT.PLEASE_PROVIDE_STATE,
      "any.invalid": CONSTANT.PLEASE_PROVIDE_STATE,
    }),
  stateCode: Joi.string()
    .trim()
    .pattern(/^[A-Z]{2}$/)
    .required()
    .disallow("")
    .messages({
      "string.pattern.base": CONSTANT.INVALID_STATE_CODE,
      "any.required": CONSTANT.PLEASE_PROVIDE_STATE_CODE,
      "any.invalid": CONSTANT.PLEASE_PROVIDE_STATE_CODE,
    }),
  tenantId: Joi.string().trim().required().disallow("").messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
  }),
  countryId: JoiObjectId().required().disallow("").messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_COUNTRY_ID,
    "string.empty": CONSTANT.PLEASE_PROVIDE_COUNTRY_ID,
    "string.pattern.name": CONSTANT.PLEASE_PROVIDE_COUNTRY_ID,
    "string.pattern.base": CONSTANT.PLEASE_PROVIDE_COUNTRY_ID,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_COUNTRY_ID,
  }),
});

const updateStateSchema = Joi.object({
  stateName: Joi.string()
    .trim()
    .pattern(/^[A-Za-z\s]+$/)
    .required()
    .disallow("")
    .messages({
      "string.pattern.base": CONSTANT.INVALID_STATE_NAME,
      "any.required": CONSTANT.PLEASE_PROVIDE_STATE,
      "any.invalid": CONSTANT.PLEASE_PROVIDE_STATE,
    }),
  stateCode: Joi.string()
    .trim()
    .pattern(/^[A-Z]{2}$/)
    .required()
    .disallow("")
    .messages({
      "string.pattern.base": CONSTANT.INVALID_STATE_CODE,
      "any.required": CONSTANT.PLEASE_PROVIDE_STATE_CODE,
      "any.invalid": CONSTANT.PLEASE_PROVIDE_STATE_CODE,
    }),
  isActive: Joi.boolean()
    .required()
    .disallow("")
    .messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_STATUS,
      "any.invalid": CONSTANT.PLEASE_PROVIDE_STATUS,
    }),
  tenantId: Joi.string().trim().required().disallow("").messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_TENANT_ID,
  }),
  countryId: JoiObjectId().required().disallow("").messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_COUNTRY_ID,
    "any.invalid": CONSTANT.PLEASE_PROVIDE_COUNTRY_ID,
  }),
});

module.exports = { createStateSchema, updateStateSchema };
