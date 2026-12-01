const Joi = require('joi');
const JoiObjectId = require('joi-objectid')(Joi);
const CONSTANT = require('../utils/const');


const createMembershipSchema = Joi.object({
  _id: JoiObjectId().optional(),
  tenantId: Joi.string().trim().required().messages({
      'any.required': CONSTANT.PLEASE_PROVIDE_TENANT_ID,
      'string.empty': CONSTANT.PLEASE_PROVIDE_TENANT_ID,
    }),
  mobileNumber: Joi.string()
      .pattern(/^\d{10}$/)  
      .required()
      .messages({
        "any.required": CONSTANT.PLEASE_PROVIDE_PHONE,
        "string.pattern.base": CONSTANT.PLEASE_PROVIDE_VALID_PHONE_NUMBER,
        "string.empty": CONSTANT.PLEASE_PROVIDE_PHONE,
      }),
  name: Joi.string().trim().required().messages({
      "any.required": CONSTANT.PLEASE_PROVIDE_NAME,
      "any.invalid": CONSTANT.PLEASE_PROVIDE_NAME,
      "string.empty": CONSTANT.PLEASE_PROVIDE_NAME,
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
      "any.required":  CONSTANT.PLEASE_PROVIDE_DISTRICT_NAME,
      "any.only": CONSTANT.INVALID_DISTRICT_NAME,
    }),
  city: Joi.string().trim().required().messages({
      "string.empty": CONSTANT.PLEASE_PROVIDE_VALID_CITY,
      "any.required": CONSTANT.PLEASE_PROVIDE_CITY,
    }),
  age: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_AGE,
    "any.required": CONSTANT.PLEASE_PROVIDE_AGE,
  }),
  occupation: Joi.string().required()
      .valid(CONSTANT.ARASUVELAI,CONSTANT.THANIYARPANI,CONSTANT.ARASUPALLI_AASIRIYAR,CONSTANT.THANIYARPALLI_AASIRIYAR,
       CONSTANT.ARASUKALOORI_AASIRIYAR,CONSTANT.THANIYARKALOORI_AASIRIYAR,CONSTANT.KALAI_ARIVIYAL_KALOORI_MAANAVAR,CONSTANT.PORIYIYAL_MAANAVAR,
       CONSTANT.AAIVU_MAANAVAR,CONSTANT.MARUTHUVA_MAANAVAR,CONSTANT.SATTA_KALOORI_MAANAVAR,CONSTANT.PALLI_MAANAVAR,CONSTANT.SUYATHOZHIL)
      .messages({
        "any.required": CONSTANT.PLEASE_PROVIDE_OCCUPATION,
        "any.only": CONSTANT.PLEASE_PROVIDE_OCCUPATION,
  }),
  workLocation: Joi.string().trim().required().messages({
    "string.empty": CONSTANT.PLEASE_PROVIDE_WORK_LOCATION,
    "any.required": CONSTANT.PLEASE_PROVIDE_WORK_LOCATION,
  }),
  residentialAddress: Joi.string().trim().required().messages({
      "string.empty": CONSTANT.PLEASE_PROVIDE_ADDRESS,
      "any.required": CONSTANT.PLEASE_PROVIDE_ADDRESS,
      "any.invalid": CONSTANT.PLEASE_PROVIDE_ADDRESS,   
    }),
  state: Joi.string().trim().required().messages({
      "string.empty": CONSTANT.PLEASE_PROVIDE_VALID_STATE,
      "any.required": CONSTANT.PLEASE_PROVIDE_STATE,
    }), 
  pinCode: Joi.string().required()
      .trim()
      .pattern(/^\d{6}$/)
      .messages({
        "string.empty": CONSTANT.PLEASE_PROVIDE_PIN_CODE,
        "string.pattern.base": CONSTANT.PLEASE_PROVIDE_VALID_PIN_CODE,
      }), 
  guardianName: Joi.string().trim()
      .allow(null) 
      .optional()
      .messages({
      "any.invalid": CONSTANT.PLEASE_PROVIDE_GUARDIAN_NAME,
  }),
  interestedArea: Joi.string()
  .optional()
  .allow(null) 
  .allow('') 
  .messages(),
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
  participation: Joi.string()
       .valid(CONSTANT.THULIR_VINADI_VINA,CONSTANT.DHESIYA_KULANTHAIGAL_ARIVIYAL_MAANADU,CONSTANT.THULIR_KULANDHAIGAL_ARIVIYAL_THIRUVIZHA,CONSTANT.THULIR_THIRANARIDHAL_THERVU,
        CONSTANT.KARUTHARANGUGAL_PAYIRCHIGAL_VAASIPU_MUGAAMGAL,CONSTANT.ITHUVARAI_NIGALVUGALIL_PANGERKAVILLAI)
       .allow(null) 
       .optional()
       .messages({
         "any.only": CONSTANT.PLEASE_PROVIDE_PARTICIPATION,
}),
  willingToJoin: Joi.string().required().messages({
         "string.empty": CONSTANT.PLEASE_SELECT_THE_OPTION,
         "any.required": CONSTANT.PLEASE_SELECT_THE_OPTION,
         "any.invalid": CONSTANT.PLEASE_SELECT_THE_OPTION, 
  }),
  
})

const updateMembershipSchema = Joi.object({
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


module.exports = { createMembershipSchema,updateMembershipSchema};
