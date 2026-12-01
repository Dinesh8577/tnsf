const Joi = require('joi');
const JoiObjectId = require('joi-objectid')(Joi);
const CONSTANT = require('../utils/const');

const createDistrictSchema = Joi.object({
  districtName: Joi.string()
    .pattern(/^[A-Za-z\s]+$/)
    .required()
    .trim()
    .min(1)
    .messages({
      'string.pattern.base': CONSTANT.INVALID_DISTRICT_NAME,
      'any.required': CONSTANT.PLEASE_PROVIDE_DISTRICT_NAME,
      'string.empty': CONSTANT.PLEASE_PROVIDE_DISTRICT_NAME,
    }),
  districtCode: Joi.string()
    .pattern(/^[A-Z]{3,4}$/)
    .required()
    .trim()
    .messages({
      'string.pattern.base': CONSTANT.INVALID_DISTRICT_CODE,
      'any.required': CONSTANT.PLEASE_PROVIDE_DISTRICT_CODE,
      'string.empty': CONSTANT.PLEASE_PROVIDE_DISTRICT_CODE,
    }),
  tenantId: Joi.string()
    .required()
    .trim()
    .min(1)
    .messages({
      'any.required': CONSTANT.PLEASE_PROVIDE_TENANT_ID,
      'string.empty': CONSTANT.PLEASE_PROVIDE_TENANT_ID,
    }),
  stateId: JoiObjectId()
    .required()
    .messages({
      'any.required': CONSTANT.PLEASE_PROVIDE_STATE_ID,
    })
})

const updateDistrictSchema = Joi.object({
  districtName: Joi.string()
    .pattern(/^[A-Za-z\s]+$/)
    .trim()
    .min(1)
    .messages({
      'string.pattern.base': CONSTANT.INVALID_DISTRICT_NAME,
      'string.empty': CONSTANT.PLEASE_PROVIDE_DISTRICT_NAME,
    }),
  stateId: Joi.string()
    .trim()
    .messages({
      'string.pattern.base': CONSTANT.INVALID_DISTRICT_NAME,
      'string.empty': CONSTANT.PLEASE_PROVIDE_STATE_ID,
    }),
  districtCode: Joi.string()
    .pattern(/^[A-Z]{3,4}$/)
    .trim()
    .min(1)
    .messages({
      'string.pattern.base': CONSTANT.INVALID_DISTRICT_CODE,
      'string.empty': CONSTANT.PLEASE_PROVIDE_DISTRICT_CODE,
    })
});


module.exports = { createDistrictSchema, updateDistrictSchema };
