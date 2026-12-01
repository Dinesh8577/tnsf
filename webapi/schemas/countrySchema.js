const Joi = require('joi');
const CONSTANT = require('../utils/const');

  const createCountrySchema = Joi.object({
    countryName: Joi.string()
      .pattern(/^[A-Za-z\s]+$/)
      .required()
      .trim()
      .min(1)
      .messages({
        'string.pattern.base': CONSTANT.INVALID_COUNTRY_NAME,
        'any.required': CONSTANT.PLEASE_PROVIDE_COUNTRY_NAME,
        'string.empty': CONSTANT.PLEASE_PROVIDE_COUNTRY_NAME,
      }),
    countryCode: Joi.string()
      .pattern(/^[A-Z]{2}$/)
      .required()
      .trim()
      .min(1)
      .messages({
        'string.pattern.base': CONSTANT.INVALID_COUNTRY_CODE,
        'any.required': CONSTANT.PLEASE_PROVIDE_COUNTRY_CODE,
        'string.empty': CONSTANT.PLEASE_PROVIDE_COUNTRY_CODE,
      }),
      tenantId: Joi.string()
      .required()
      .trim()
      .min(1)
      .messages({
        'any.required': CONSTANT.PLEASE_PROVIDE_TENANT_ID,
        'string.empty': CONSTANT.PLEASE_PROVIDE_TENANT_ID,
      })
  })

  const updateCountrySchema = Joi.object({
    countryName: Joi.string()
      .pattern(/^[A-Za-z\s]+$/)
      .trim()
      .min(1)
      .messages({
        'string.pattern.base': CONSTANT.INVALID_COUNTRY_NAME,
        'string.empty': CONSTANT.PLEASE_PROVIDE_COUNTRY_NAME,
      }),
    countryCode: Joi.string()
      .pattern(/^[A-Z]{2}$/)
      .trim()
      .min(1)
      .messages({
        'string.pattern.base': CONSTANT.INVALID_COUNTRY_CODE,
        'string.empty': CONSTANT.PLEASE_PROVIDE_COUNTRY_CODE,
      })
  });
  

module.exports = { createCountrySchema,updateCountrySchema };
