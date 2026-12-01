const Joi = require("joi");
const JoiObjectId = require("joi-objectid")(Joi);
const CONSTANT = require("../utils/const");

const createUserSchema = Joi.object({
  firstName: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_FIRST_NAME,
    "any.required": CONSTANT.PLEASE_PROVIDE_FIRST_NAME,
  }),

  lastName: Joi.string().trim().optional(),

  email: Joi.string().email().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_EMAIL,
    "string.email": CONSTANT.PLEASE_PROVIDE_VALID_EMAIL,
    "any.required": CONSTANT.PLEASE_PROVIDE_EMAIL,
  }),
  dateOfBirth: Joi.date().optional().messages({
    "date.base": CONSTANT.PLEASE_PROVIDE_VALID_DOB,
  }),
  gender: Joi.string()
    .valid(CONSTANT.MALE, CONSTANT.FEMALE, CONSTANT.TRANSGENDER)
    .optional()
    .messages({
      "any.only": `{VALUE} ${CONSTANT.IS_NOT_SUPPORTED}`,
    }),
  phoneNumber: Joi.string()
    .pattern(/^\d{10}$/)
    .optional()
    .messages({
      "string.pattern.base": CONSTANT.PLEASE_PROVIDE_VALID_PHONE_NUMBER,
    }),
  contactNumber: Joi.string()
    .pattern(/^\d{8,12}$/)
    .optional()
    .messages({
      "string.pattern.base": CONSTANT.PLEASE_PROVIDE_VALID_LANDLINE_NUMBER,
    }),
  password: Joi.string()
    .pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[-!@#$%^&*()_+|~=`{}\[\]:";'<>?,.\/]).{6,}$/,
    )
    .required()
    .messages({
      "string.empty": CONSTANT.PLEASE_PROVIDE_PASSWORD,
      "string.pattern.base": CONSTANT.PLEASE_PROVIDE_STRONG_PASSWORD,
      "any.required": CONSTANT.PLEASE_PROVIDE_PASSWORD,
    }),

  roleId: JoiObjectId().required().messages({
    "any.required": CONSTANT.PLEASE_PROVIDE_ROLE_ID,
    "string.empty": CONSTANT.PLEASE_PROVIDE_ROLE_ID,
  }),

  stateId: JoiObjectId().optional(),

  districtId: JoiObjectId().optional(),

  districtIds: Joi.array().items(JoiObjectId).optional(),

  access: Joi.array().items(Joi.string().valid(CONSTANT.VIEW_ACCESS,CONSTANT.CREATE_ACCESS,CONSTANT.EDIT_ACCESS,CONSTANT.APPROVE_ACCESS,CONSTANT.DELETE_ACCESS,CONSTANT.COMMON_ACCESS)).optional() ,

  streetAddress: Joi.string().optional(),

  city: Joi.string().trim().optional().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_VALID_CITY,
  }),

  state: Joi.string().trim().optional().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_VALID_STATE,
  }),

  country: Joi.string().trim().optional().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_VALID_COUNTRY,
  }),
  postalCode: Joi.string()
    .trim()
    .pattern(/^\d{6}$/)
    .optional()
    .messages({
      "string.empty": CONSTANT.PLEASE_PROVIDE_POSTAL_CODE,
      "string.pattern.base": CONSTANT.PLEASE_PROVIDE_VALID_POSTAL_CODE,
    }),
});

const updatePasswordSchema = Joi.object({
  oldPassword: Joi.string().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_OLD_PASSWORD,
    "any.required": CONSTANT.PLEASE_PROVIDE_OLD_PASSWORD,
  }),
  newPassword: Joi.string()
    .pattern(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[-!@#$%^&*()_+|~=`{}\[\]:";'<>?,.\/]).{6,}$/,
    )
    .required()
    .messages({
      "string.empty": CONSTANT.PLEASE_PROVIDE_NEW_PASSWORD,
      "string.pattern.base": CONSTANT.PLEASE_PROVIDE_STRONG_PASSWORD,
      "any.required": CONSTANT.PLEASE_PROVIDE_NEW_PASSWORD,
    }),
  confirmPassword: Joi.string()
    .required()
    .valid(Joi.ref("newPassword"))
    .messages({
      "string.empty": CONSTANT.PLEASE_PROVIDE_CONFIRM_PASSWORD,
      "any.required": CONSTANT.PLEASE_PROVIDE_CONFIRM_PASSWORD,
      "any.only": CONSTANT.PASSWORD_MISMATCH,
    }),
});

const updateUserSchema = Joi.object({
  roleId: JoiObjectId().optional(),
  stateId: JoiObjectId().optional().allow("").allow(null),
  districtId: JoiObjectId().optional().allow("").allow(null),
  phoneNumber: Joi.string()
    .pattern(/^\d{10}$/)
    .optional()
    .messages({
      "string.pattern.base": CONSTANT.PLEASE_PROVIDE_VALID_PHONE_NUMBER,
    }),
  districtIds: Joi.array().items(JoiObjectId).optional(),

  access: Joi.array().items(Joi.string().valid(CONSTANT.VIEW_ACCESS,CONSTANT.CREATE_ACCESS,CONSTANT.EDIT_ACCESS,CONSTANT.APPROVE_ACCESS,CONSTANT.DELETE_ACCESS,CONSTANT.COMMON_ACCESS)).optional()
});

const updateProfileSchema = Joi.object({
  firstName: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_FIRST_NAME,
    "any.required": CONSTANT.PLEASE_PROVIDE_FIRST_NAME,
  }),
  lastName: Joi.string().trim().optional(),

  phoneNumber: Joi.string()
    .pattern(/^\d{10}$/)
    .optional()
    .messages({
      "string.pattern.base": CONSTANT.PLEASE_PROVIDE_VALID_PHONE_NUMBER,
    }),

  gender: Joi.string()
    .valid(CONSTANT.MALE, CONSTANT.FEMALE, CONSTANT.TRANSGENDER)
    .optional()
    .messages({
      "any.only": `{VALUE} ${CONSTANT.INVALID_GENDER_TYPE}`,
    }),
  dateOfBirth: Joi.date().optional().messages({
    "date.base": CONSTANT.PLEASE_PROVIDE_VALID_DOB,
  }),
  contactNumber: Joi.string()
    .pattern(/^\d{8,12}$/)
    .optional()
    .messages({
      "string.pattern.base": CONSTANT.PLEASE_PROVIDE_VALID_LANDLINE_NUMBER,
    }),
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  updatePasswordSchema,
  updateProfileSchema,
};
