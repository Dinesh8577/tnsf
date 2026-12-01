const Joi = require('joi');
const JoiObjectId = require('joi-objectid')(Joi);
const CONSTANT = require('../utils/const');

const createThulirSchema = Joi.object({
  _id: JoiObjectId().optional(),
  tenantId: Joi.string().trim().required().messages({
    'any.required': CONSTANT.PLEASE_PROVIDE_TENANT_ID,
    'string.empty': CONSTANT.PLEASE_PROVIDE_TENANT_ID,
  }),
  email: Joi.string().email().trim().required().messages({
    'string.email': CONSTANT.PLEASE_PROVIDE_VALID_EMAIL,
    'any.required': CONSTANT.PLEASE_PROVIDE_EMAIL,
    'string.empty': CONSTANT.PLEASE_PROVIDE_EMAIL,
  }),
  district: Joi.string()
  // .valid(
  //   "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore",
  //   "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram",
  //   "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai",
  //   "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai",
  //   "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi",
  //   "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli",
  //   "Tirupattur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur",
  //   "Vellore", "Viluppuram", "Virudhunagar"
  // )
  .required()
  .messages({
    "any.required": "Please provide a district name",
    "any.only": "Invalid district name. Please choose a valid district.",
  }),
  city: Joi.string().trim().required().messages({
    'any.required': CONSTANT.PLEASE_PROVIDE_CITY,
    'string.empty': CONSTANT.PLEASE_PROVIDE_CITY,
  }),
  schoolName: Joi.string()
  .optional()
  .allow(null, '') 
  .regex(/[a-zA-Z]/) 
  .messages({
    'string.pattern.base': CONSTANT.INVALID_SCHOOL_NAME, 
  }),

  schoolType: Joi.string()
  .valid(CONSTANT.ARASUPALLI, CONSTANT.ARASUTHAVIPALLI, CONSTANT.THANIYARPALLI)
  .optional()
  .allow('') 
  .messages({
    'any.only': CONSTANT.INVALID_SCHOOL_TYPE,
  }),
  homeLocation: Joi.string()
    .valid(CONSTANT.SCHOOL, CONSTANT.VILLAGE, CONSTANT.ORUNGINAIPALAR)
    .required()
    .messages({
      'any.required': CONSTANT.PLEASE_PROVIDE_LOCATION,
      'any.only': CONSTANT.INVALID_LOCATION,
    }),
  homeName: Joi.string().trim().required().messages({
    'any.required': CONSTANT.PLEASE_PROVIDE_ILLAM_NAME,
    'string.empty': CONSTANT.PLEASE_PROVIDE_ILLAM_NAME,
  }),
  registrationNumber: Joi.number().required().messages({
    'any.required': CONSTANT.PLEASE_PROVIDE_REG_NO,
    'number.base': CONSTANT.INVALID_REG_NO,
  }),
  registrationDate: Joi.date().required().messages({
    'any.required': CONSTANT.PLEASE_PROVIDE_REG_DATE,
    'date.base': CONSTANT.PLEASE_PROVIDE_VALID_DATE,
  }),
  address:Joi.string().trim().required().messages({
    'any.required': CONSTANT.PLEASE_PROVIDE_ADDRESS,
    'string.empty': CONSTANT.PLEASE_PROVIDE_ADDRESS,
  }),
  guideContact: Joi.number().required().messages({
    'any.required': CONSTANT.PLEASE_PROVIDE_GUIDE_CONTACT,
    'number.base': CONSTANT.INVALID_GUIDE_CONTACT,
  }),
  childCoordinatorName: Joi.string().trim().required().messages({
    'any.required': CONSTANT.PLEASE_PROVIDE_CHILD_COORDINATOR,
    'string.empty': CONSTANT.PLEASE_PROVIDE_CHILD_COORDINATOR,
  }),
  districtCoordinatorName: Joi.string().trim().required().messages({
    'any.required': CONSTANT.PLEASE_PROVIDE_DIST_COORDINATOR_NAME,
    'string.empty': CONSTANT.PLEASE_PROVIDE_DIST_COORDINATOR_NAME,
  }),
  children:Joi.array().items(
    { 
      name: Joi.string().required(), 
      role: Joi.string().valid(CONSTANT.THULIR_CHILDREN_ROLE1,CONSTANT.THULIR_CHILDREN_ROLE2,CONSTANT.THULIR_CHILDREN_ROLE3).required(),
      village: Joi.string().required()
    }).required(),
  magazine: Joi.string().valid(CONSTANT.THULIR_MAGAZINE, CONSTANT.JANTAR_MANTAR_MAGAZINE, CONSTANT.BOTH).required(),
  paymentStatus:Joi.string().trim()
    .valid(CONSTANT.PENDING,CONSTANT.COMPLETED) 
    .optional()
    .messages({
      'any.required': CONSTANT.PAYMENT_STATUS_REQUIRED,
      'any.invalid': CONSTANT.INVALID_PAYMENT_STATUS,
    }),
  razorpayPaymentId:Joi.string().allow(""),
  razorpayOrderId:Joi.string().allow(""), 
  razorpaySignature:Joi.string().allow(""),
  isActive: Joi.boolean().default(true),
  createdAt: Joi.date().default(Date.now),
  createdBy: JoiObjectId().optional(),
  updatedAt: Joi.date().default(Date.now),
  updatedBy: JoiObjectId().optional(),
});

const updateThulirFormSchema = Joi.object({
  paymentStatus: Joi.string()
  .valid(CONSTANT.PENDING, CONSTANT.COMPLETED) 
  .required()
  .messages({
    'any.required': CONSTANT.PAYMENT_STATUS_REQUIRED,
  }),
  razorpayPaymentId:Joi.string().required(),
  razorpayOrderId:Joi.string().required(),
  razorpaySignature:Joi.string().required(),
})

module.exports = { createThulirSchema,updateThulirFormSchema };
