const Joi = require('joi');
const JoiObjectId = require('joi-objectid')(Joi);
const CONSTANT = require('../utils/const');

const createCategorySchema = Joi.object({
    categoryName: Joi.string()
      .pattern(/^[A-Za-z\s]+$/) 
      .required()
      .trim()
      .min(1)
      .messages({
        'string.pattern.base': CONSTANT.INVALID_CATEGORY_NAME,
        'any.required': CONSTANT.PLEASE_PROVIDE_CATEGORY_NAME,
        'string.empty': CONSTANT.PLEASE_PROVIDE_CATEGORY_NAME,
      }),
    categoryType: Joi.string()
      .required()
      .messages({
        'any.required': CONSTANT.PLEASE_PROVIDE_CATEGORY_TYPE,
        'string.empty': CONSTANT.PLEASE_PROVIDE_CATEGORY_TYPE, 
      }),
    tenantId: Joi.string()
      .required()
      .trim()
      .min(1)
      .messages({
        'any.required': CONSTANT.PLEASE_PROVIDE_TENANT_ID,
        'string.empty': CONSTANT.PLEASE_PROVIDE_TENANT_ID,
      })
  });
  
  const updateCategorySchema = Joi.object({
    categoryName: Joi.string()
      .pattern(/^[A-Za-z\s]+$/) 
      .trim()
      .min(1)
      .messages({
        'string.pattern.base': CONSTANT.INVALID_CATEGORY_NAME,
        'string.empty': CONSTANT.PLEASE_PROVIDE_CATEGORY_NAME,
      }),
    categoryType: Joi.string()
      .messages({
        'string.empty': CONSTANT.PLEASE_PROVIDE_CATEGORY_TYPE,
      }),
    categoryId: JoiObjectId()
      .optional()
      .messages({
        'string.empty': CONSTANT.PLEASE_PROVIDE_CATEGORY_ID,
      }),
  });
  
  module.exports = { createCategorySchema, updateCategorySchema };
  