const CONSTANT = require('./const')
const options = {
  definition: {
    openapi: `${CONSTANT.OPEN_API_VERSION}`,
    info: {
      title: `${CONSTANT.APP_NAME}`,
      version: `${CONSTANT.APP_VERSION}`,
      description: `${CONSTANT.APP_DESCRIPTION}`,
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: `${CONSTANT.HTTP}`,
          scheme: `${CONSTANT.BEARER}`,
          bearerFormat: `${CONSTANT.JWT}`,
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ["./utils/*.js"],
};

module.exports = options;

/**
 * @swagger
 * components:
 *   schemas:
 *     Users:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *           default: abc.123@gmail.com
 *           description: The email of the user
 *         firstName:
 *           type: string
 *           default: "joe"
 *           description: The First Name of the user
 *         lastName:
 *           type: string
 *           default: "doe"
 *           description: The Last Name of the user
 *         address:
 *           type: string
 *           default: "45 Oak Street"
 *           description: The address of the user
 *         password:
 *           type: string
 *           default: "12345"
 *           description: The password of the user
 *         phone:
 *           type: number
 *           default: 9007008989
 *           description: The phone of the user
 *         country:
 *           type: string
 *           default: "India"
 *           description: The country of the user
 *         state:
 *           type: string
 *           default: "Tamil Nadu"
 *           description: The state of the user
 *         city:
 *           type: string
 *           default: "Chennai"
 *           description: The city of the user
 *       required:
 *         - email
 *         - firstName
 *         - address
 *         - password
 *         - phone
 *         - country
 *         - state
 *         - city
 *
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     UsersUpdateBody:
 *       type: object
 *       properties:
 *         firstName:
 *           type: string
 *           default: "joe"
 *           description: The First Name of the user
 *         lastName:
 *           type: string
 *           default: "doe"
 *           description: The Last Name of the user
 *         address:
 *           type: string
 *           default: "45 Oak Street"
 *           description: The address of the user
 *         phone:
 *           type: number
 *           default: 9007008989
 *           description: The phone of the user
 *         country:
 *           type: string
 *           default: "India"
 *           description: The country of the user
 *         state:
 *           type: string
 *           default: "Tamil Nadu"
 *           description: The state of the user
 *         city:
 *           type: string
 *           default: "Chennai"
 *           description: The city of the user
 *       required:
 *         - firstName
 *         - lastName
 *         - address
 *         - phone
 *         - country
 *         - state
 *         - city
 *
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     loginUsers:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *           default: abc.123@gmail.com
 *           description: The email of the user
 *         password:
 *           type: string
 *           default: "Apsi@123"
 *           description: The password of the user
 *       required:
 *         - email
 *         - password
 *
 */



/**
 * @swagger
 * components:
 *   schemas:
 *     changePassword:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           default: 65716353183c402154c310b9
 *           description: The id of the user
 *         oldPassword:
 *           type: string
 *           default: "12345"
 *           description: The old password of the user
 *         newPassword:
 *           type: string
 *           default: "12345"
 *           description: The new password of the user
 *         isForget:
 *           type: boolean
 *           default: false
 *           description: Flag for forgot password
 *       required:
 *         - id
 *         - newPassword
 *         - isForget
 *
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     inputPage:
 *       type: object
 *       properties:
 *         page:
 *           type: number
 *           default: 1
 *           description: Page Number
 *       required:
 *         - page
 *
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     deleteId:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           default: 65704bebe76a58fb61a643a8
 *           description: Id of the user to be deleted
 *       required:
 *         - id
 *
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     successResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           default: true
 *           description: The status of response
 *         statusCode:
 *           type: integer
 *           default: 200
 *           description: The status code of the response
 *         message:
 *           type: string
 *           default: Description of the of the response
 *           description: Description of the of the response
 *         resultObject:
 *           type: object
 *           default: The object which contains requested data
 *           description: Description of the of the response
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#components/schemas/Users'
 *
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     errorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           default: false
 *           description: The status of response
 *         statusCode:
 *           type: integer
 *           default: 400
 *           description: The status code of the response
 *         message:
 *           type: string
 *           default: Error message of the of the request
 *           description: Error message of the of the request
 *
 */

//Account
/**
 * @swagger
 * components:
 *   schemas:
 *     forgotPassword:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *           default: abc.123@gmail.com
 *           description: The email of the user
 *       required:
 *         - email
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     resendPassword:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *           default: abc.123@gmail.com
 *           description: The email of the user
 *       required:
 *         - email
 *
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     resetPassword:
 *       type: object
 *       properties:
 *         token:
 *           type: string
 *           default: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2NmY1NGJmNGNmN2FmNGY1MWE0MzU1MjYiLCJlbWFpbCI6InBhZG1hZ2lyaXNoQGFwc2lsYWJzLmNvbSIsImlhdCI6MTcyNzQyMzQ1OSwiZXhwIjoxNzI3NDI1MjU5fQ.ukxLp5sqK2fWxF3NffnLZ86ovyzk478AsXyhmClLKkQ
 *           description: Token from the mail
 *         newPassword:
 *           type: string
 *           default: 1234
 *           description: Password that needs to update
 *       required:
 *         - token
 *         - newPassword
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     createCountry:
 *       type: object
 *       properties:
 *         countryName:
 *           type: string
 *           default: India
 *           description: Country Name
 *         countryCode:
 *           type: string
 *           default: IN
 *           description: Country code
 *         tenantId:
 *           type: string
 *           default: T001
 *           description: The tenant id
 *       required:
 *         - countryName
 *         - countryCode
 *         - tenantId
 * 
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     createDistrict:
 *       type: object
 *       properties:
 *         districtName:
 *           type: string
 *           default: Chennai
 *           description: District Name
 *         districtCode:
 *           type: string
 *           default: CHN
 *           description: District code
 *         tenantId:
 *           type: string
 *           default: T001
 *           description: The tenant id
 *         stateId:
 *           type: string
 *           default: 6703a6edd17947ed0d56b41c
 *           description: The stateId id
 *       required:
 *         - districtName
 *         - districtCode
 *         - tenantId
 *         - stateId
 * 
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     updateCountry:
 *       type: object
 *       properties:
 *         countryName:
 *           type: string
 *           default: India
 *           description: Country Name
 *         countryCode:
 *           type: countryCode
 *           default: IN
 *           description: Country code
 * 
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     updateDistrict:
 *       type: object
 *       properties:
 *         districtName:
 *           type: string
 *           default: Chennai
 *           description: district Name
 *         districtCode:
 *           type: countryCode
 *           default: CHN
 *           description: district code
 * 
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     createSubscription:
 *       type: object
 *       properties:
 *         productId:
 *           type: string
 *           description: Id of the product
 *           example: "671b6c37f4f2066699b79b2b"
 *         testType:
 *           type: object
 *           properties:
 *              offline :
 *               type: boolean
 *               description: Indicates if the test is offline
 *               example: true
 *              online:
 *               type: boolean
 *               description: Indicates if the test is online
 *               example: false
 *         gender:
 *           type: string
 *           description: Indicates subscriber gender
 *           example: "Male"
 *         subscriptionType:
 *           type: string
 *           description: Subscription type
 *           example: Yearly
 *         startDate:
 *           type: string
 *           formate: Date
 *           description: Indicates subscription start date
 *           example: "2024-11-07"
 *         endDate:
 *           type: string
 *           formate: Date
 *           description: Indicates subscription end date
 *           example: "20025-11-07"
 *         price:
 *           type: number
 *           description: Indicates price of the subscription
 *           example: 2000
 *         discountPercentage:
 *           type: number
 *           description: Indicates discount percentage of the subscription
 *           example: 10
 *         totalPrice:
 *           type: number 
 *           description: Indicates total price of the subscription after discount
 *           example: 1800
 *         type:
 *           type: object
 *           properties:
 *              single :
 *               type: boolean
 *               description: Indicates if the type is single
 *               example: true
 *              bulk:
 *               type: boolean
 *               description: Indicates if the type is bulk
 *               example: false
 *         numberOfSubscription:
 *           type: number
 *           description: Indicates number of the subscription
 *           example: 1
 *         autoRenewal:
 *           type: boolean
 *           description: Indicates subscription auto renewal
 *           example: true
 *         districtId:
 *           type: string
 *           description: district id
 *           example: "671b6c37f4f2066699b79b2b"
 *         firstName:
 *           type: string
 *           description: subscriber first name
 *           example: "Siva"
 *         lastName:
 *           type: string
 *           description: subscriber last name
 *           example: "kumar"
 *         email:
 *           type: string
 *           description: subscriber email
 *           example: "siva@email.com"
 *         phoneNumber:
 *           type: string
 *           description: subscriber phone number
 *           example: "1231231231"
 *         address:
 *           type: string
 *           description: subscriber address
 *           example: "no:2 , ok street"
 *         postalCode:
 *           type: string
 *           description: subscriber pin code
 *           example: 600111
 *         city:
 *           type: string
 *           description: subscriber city
 *           example: "chennai"
 *         state:
 *           type: string
 *           description: subscriber state
 *           example: "TamilNadu"
 *         nameOfInstitution:
 *           type: string
 *           description: Name of the institution
 *           example: "Institute"
 *         headOfInstitution:
 *           type: string
 *           description: Head of the the institution
 *           example: "sandy"
 *       required:
 *         - magazineId
 *         - testType
 *         - startDate
 *         - endDate
 *         - price
 *         - autoRenewal
 *         - subscriptionStatus
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     bulkSubscription:
 *       type: object
 *       properties:
 *         bulkData:
 *           type: array
 *           description: List of subscription details
 *           items:
 *             type: object
 *             properties:
 *               productId:
 *                 type: string
 *                 description: Id of the product
 *                 example: "679b6c37f4f2066699b79b2b"
 *               testType:
 *                 type: object
 *                 properties:
 *                   offline:
 *                     type: boolean
 *                     description: Indicates if the test is offline
 *                     example: true
 *                   online:
 *                     type: boolean
 *                     description: Indicates if the test is online
 *                     example: false
 *               gender:
 *                 type: string
 *                 description: Indicates subscriber gender
 *                 example: "Male"
 *               subscriptionType:
 *                 type: string
 *                 description: Subscription type
 *                 example: "Yearly"
 *               startDate:
 *                 type: string
 *                 format: date
 *                 description: Indicates subscription start date
 *                 example: "2024-11-07"
 *               endDate:
 *                 type: string
 *                 format: date
 *                 description: Indicates subscription end date
 *                 example: "2034-11-07"
 *               price:
 *                 type: number
 *                 description: Indicates price of the subscription
 *                 example: 20000
 *               type:
 *                 type: object
 *                 properties:
 *                   single:
 *                     type: boolean
 *                     description: Indicates if the type is single
 *                     example: false
 *                   bulk:
 *                     type: boolean
 *                     description: Indicates if the type is bulk
 *                     example: true
 *               numberOfSubscription:
 *                 type: number
 *                 description: Indicates number of subscriptions
 *                 example: 2
 *               autoRenewal:
 *                 type: boolean
 *                 description: Indicates subscription auto renewal
 *                 example: true
 *               districtId:
 *                 type: string
 *                 description: District ID
 *                 example: "67052730eeffec73d1fc4cc5"
 *               firstName:
 *                 type: string
 *                 description: Subscriber first name
 *                 example: "Siva"
 *               lastName:
 *                 type: string
 *                 description: Subscriber last name
 *                 example: "Kumar"
 *               email:
 *                 type: string
 *                 description: Subscriber email
 *                 example: "siva@email.com"
 *               phoneNumber:
 *                 type: string
 *                 description: Subscriber phone number
 *                 example: "1231231231"
 *               address:
 *                 type: string
 *                 description: Subscriber address
 *                 example: "No:2, Ok Street"
 *               postalCode:
 *                 type: string
 *                 description: Subscriber postal code
 *                 example: "600111"
 *               city:
 *                 type: string
 *                 description: Subscriber city
 *                 example: "Chennai"
 *               state:
 *                 type: string
 *                 description: Subscriber state
 *                 example: "Tamil Nadu"
 *               nameOfInstitution:
 *                 type: string
 *                 description: Name of the institution (only for bulk subscriptions)
 *                 example: "ABC Institute"
 *               headOfInstitution:
 *                 type: string
 *                 description: Head of the institution (only for bulk subscriptions)
 *                 example: "Mrs. Sunita"
 *       required:
 *         - bulkData
 */


/**
 * @swagger
 *  /api/v1/account/login:
 *    post:
 *      summary: Helps user to login
 *      tags: [Accounts]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/loginUsers'
 *      responses:
 *        200:
 *          description: Login successful
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/account/forgot-password:
 *    post:
 *      summary: Helps user to retrieve forgotten password
 *      tags: [Accounts]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/forgotPassword'
 *      responses:
 *        200:
 *          description: Forgot password mail sent successfully, please check the email
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 * /api/v1/account/verify-reset-token:
 *   get:
 *     security:
 *       - bearerAuth: []
 *     summary: Verify forgot password token
 *     description: Used to verify forgot password token.
 *     tags: [Accounts]
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Forgot password token
 *     responses:
 *        200:
 *          description: Token verified successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        404:
 *          description: Not Found
*/

/**
 * @swagger
 *  /api/v1/account/reset-password:
 *    post:
 *      summary: Helps user to update new password
 *      tags: [Accounts]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/resetPassword'
 *      responses:
 *        200:
 *          description: Password changed successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */
/**
 * @swagger
 *  /api/v1/account/resend-password:
 *    post:
 *      summary: Helps user to get password link
 *      tags: [Accounts]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/resendPassword'
 *      responses:
 *        200:
 *          description: Forgot password mail sent successfully, please check the email
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     renewToken:
 *       type: object
 *       properties:
 *         token:
 *           type: string
 *           default: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY1YTdjYTFjMGQ1OWZiMWY5NDkxNjBjNyIsImVtYWlsIjoiZGluZXNoc2VudGhpbDAyQGdtYWlsLmNvbSIsImNsdWIiOiJXZWJXaXphcmRzIiwicm9sZSI6IjY1YTdjYTFjMGQ1OWZiMWY5NDkxNjBjMSIsImlhdCI6MTcwNTU2Njg2NCwiZXhwIjoxNzA1NjUzMjY0fQ.uZl7UHwtKbGQyQM1JL1BywuwZrBAv7DWWBYGTG_Rzj8
 *           description: Token for the renew the token
 *       required:
 *         - token
 *
 */
/**
 * @swagger
 *  /api/v1/account/renewToken:
 *    post:
 *      summary: Helps user to validate token and renew token
 *      tags: [Accounts]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/renewToken'
 *      responses:
 *        200:
 *          description: Result of the token validation
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */


/**
 * @swagger
 *  /api/v1/country/createCountry:
 *    post:
 *      summary: Helps to add country
 *      tags: [Country]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/createCountry'
 *      responses:
 *        200:
 *          description: Country created successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/country/listCountry?tenantId:
 *    get:
 *      security:
 *        - bearerAuth: []
 *      summary: Helps to list country , if you are super admin then list with tenantId also.
 *      tags: [Country]
 *      parameters:
 *        - in: query
 *          name: tenantId
 *      responses:
 *        200:
 *          description: Country Listed successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/country/updateCountry/{id}:
 *    put:
 *      summary: Helps to update an existing country
 *      tags: [Country]
 *      parameters:
 *        - in: path
 *          name: id
 *          required: true
 *          schema:
 *            type: string
 *          description: The ID of the country to update
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#/components/schemas/updateCountry'
 *      responses:
 *        200:
 *          description: Country updated successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 *  /api/v1/country/deleteCountry/{id}:
 *    delete:
 *      security:
 *        - bearerAuth: []
 *      summary: Helps to Delete country
 *      tags: [Country]
 *      parameters:
 *        - in: path
 *          name: id
 *      responses:
 *        200:
 *          description: Country Deleted successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/district/createDistrict:
 *    post:
 *      summary: Helps to add district
 *      tags: [District]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/createDistrict'
 *      responses:
 *        200:
 *          description: District created successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/district/listDistrict?{tenantId}&{stateId}:
 *    get:
 *      security:
 *        - bearerAuth: []
 *      summary: Helps to list District.
 *      tags: [District]
 *      parameters:
 *        - in: query
 *          name: tenantId
 *          required: true
 *        - in: query
 *          name: stateId
 *          required: true
 *      responses:
 *        200:
 *          description: State Listed successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/district/listDistrict?{tenantId}:
 *    get:
 *      security:
 *        - bearerAuth: []
 *      summary: Helps to list District.
 *      tags: [District]
 *      parameters:
 *        - in: query
 *          name: tenantId
 *          required: true
 *      responses:
 *        200:
 *          description: District Listed successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/district/updateDistrict/{id}:
 *    put:
 *      summary: Helps to update an existing District
 *      tags: [District]
 *      parameters:
 *        - in: path
 *          name: id
 *          required: true
 *          schema:
 *            type: string
 *          description: The ID of the district to update
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#/components/schemas/updateDistrict'
 *      responses:
 *        200:
 *          description: District updated successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 *  /api/v1/district/deleteDistrict/{id}:
 *    delete:
 *      security:
 *        - bearerAuth: []
 *      summary: Helps to Delete district
 *      tags: [District]
 *      parameters:
 *        - in: path
 *          name: id
 *          required: true
 *      responses:
 *        200:
 *          description: District Deleted successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/district/viewDistrict/{id}:
 *    get:
 *      security:
 *        - bearerAuth: []
 *      summary: Helps to View district
 *      tags: [District]
 *      parameters:
 *        - in: path
 *          name: id          
 *          required: true 
 *      responses:
 *        200:
 *          description: District Listed successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     createState:
 *       type: object
 *       properties:
 *         stateName:
 *           type: string
 *           default: Tamil Nadu
 *           description: State Name
 *         stateCode:
 *           type: stateCode
 *           default: TN
 *           description: State code
 *         countryId:
 *           type: string
 *           default: 6703a6edd17947ed0d56b417
 *           description: The country id
 *         tenantId:
 *           type: string
 *           default: T001
 *           description: The tenant id
 *       required:
 *         - stateName
 *         - stateCode
 *         - countryId
 *         - tenantId
 *
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     updateState:
 *       type: object
 *       properties:
 *         stateName:
 *           type: string
 *           default: Tamil Nadu
 *           description: State Name
 *         stateCode:
 *           type: stateCode
 *           default: TN
 *           description: State code
 *
 */

/**
 * @swagger
 *  /api/v1/state/createState:
 *    post:
 *      summary: Helps to add state
 *      tags: [State]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/createState'
 *      responses:
 *        201:
 *          description: State created successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/state/viewState/{id}:
 *    get:
 *      summary: Helps to view an existing state
 *      tags: [State]
 *      parameters:
 *        - in: path
 *          name: id
 *          required: true
 *          schema:
 *            type: string
 *          description: The ID of the state to view
 *      responses:
 *        200:
 *          description: State retrieved successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 *  /api/v1/state/editState/{id}:
 *    put:
 *      summary: Helps to update an existing state
 *      tags: [State]
 *      parameters:
 *        - in: path
 *          name: id
 *          required: true
 *          schema:
 *            type: string
 *          description: The ID of the state to update
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#/components/schemas/createState'
 *      responses:
 *        200:
 *          description: State updated successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 *  /api/v1/state/deleteState/{id}:
 *    delete:
 *      summary: Helps to delete an existing state
 *      tags: [State]
 *      parameters:
 *        - in: path
 *          name: id
 *          required: true
 *          schema:
 *            type: string
 *          description: The ID of the state to delete
 *      responses:
 *        200:
 *          description: State deleted successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 *  /api/v1/state/listState:
 *    get:
 *      security:
 *        - bearerAuth: []
 *      summary: Lists states. Accessible by super admins only with tenantId and countryId.
 *      tags: [State]
 *      parameters:
 *        - in: query
 *          name: tenantId
 *          required: true
 *          schema:
 *            type: string
 *          description: Tenant ID to filter the states
 *        - in: query
 *          name: countryId
 *          required: true
 *          schema:
 *            type: string
 *          description: Country ID to filter the states
 *      responses:
 *        200:
 *          description: States listed successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 *  /api/v1/category/listCategory:
 *    get:
 *      security:
 *        - bearerAuth: []
 *      summary: Lists category. Accessible by super admins,sate admin only with tenantId and CategoryType.
 *      tags: [Category]
 *      parameters:
 *        - in: query
 *          name: categoryType
 *          required: true
 *          schema:
 *            type: string
 *          description: CategoryType to filter the category
 *      responses:
 *        200:
 *          description: category listed successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     createCategory:
 *       type: object
 *       properties:
 *         categoryName:
 *           type: string
 *           default: Thulir
 *           description: Category Name
 *         categoryType:
 *           type: string
 *           default: Book
 *           description: Category Type
 *         tenantId:
 *           type: string
 *           default: T001
 *           description: The tenant id
 *       required:
 *         - categoryName
 *         - categoryType
 *         - tenantId
 * 
 */

/**
 * @swagger
 *  /api/v1/category/createCategory:
 *    post:
 *      summary: Helps to add category
 *      tags: [Category]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/createCategory'
 *      responses:
 *        201:
 *          description: Category created successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/category/viewCategory:
 *    get:
 *      security:
 *        - bearerAuth: []
 *      summary: Helps to View category
 *      tags: [Category]
 *      parameters:
 *        - in: query
 *          name: tenantId          
 *          required: true 
 *        - in: query
 *          name: id          
 *          required: true 
 *      responses:
 *        200:
 *          description: Category Retrieved successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     updateCategory:
 *       type: object
 *       properties:
 *         categoryName:
 *           type: string
 *           default: Thulir
 *           description: Category Name
 *         categoryType:
 *           type: string
 *           default: book
 *           description: category Type
 *         categoryId:
 *           type: string
 *           default: 6718c5ce47fa2c44654e4703
 *           description: category Id
 *
 *
 */

/**
 * @swagger
 *  /api/v1/category/updateCategory:
 *    put:
 *      summary: Helps to update an existing Category
 *      tags: [Category]
 *      parameters:
 *        - in: query
 *          name: tenantId          
 *          required: true 
 *        - in: query
 *          name: id        
 *          schema:
 *            type: string
 *          description: The ID of the category to update
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#/components/schemas/updateCategory'
 *      responses:
 *        200:
 *          description: Category updated successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
*/

/**
 * @swagger
 *  /api/v1/category/deleteCategory:
 *    delete:
 *      summary: Helps to delete an existing category
 *      tags: [Category]
 *      parameters:
 *        - in: query
 *          name: tenantId          
 *          required: true 
 *        - in: query
 *          name: id          
 *          required: true 
 *          schema:
 *            type: string
 *          description: The ID of the category to delete
 *      responses:
 *        200:
 *          description: Category deleted successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
*/

/**
 * @swagger
 * components:
 *   schemas:
 *     createUser:
 *       type: object
 *       properties:
 *         firstName:
 *           type: string
 *           default: sam
 *           description: user First name 
 *         lastName:
 *           type: string
 *           default: anderson
 *           description: user Last name 
 *         email:
 *           type: string
 *           default: sam@gmail.com
 *           description: user Email 
 *         dateOfBirth:
 *           type: string
 *           default: "2000-01-01"
 *           description: user Dob 
 *         gender:
 *           type: string
 *           default: Male
 *         phoneNumber:
 *           type: string
 *           default: 1234123412
 *           description: user phoneNumber 
 *         contactNumber:
 *           type: string
 *           default: 12341234
 *           description: user contactNumber 
 *         password:
 *           type: string
 *           default: Apsi@123
 *           description: user password
 *         roleId:
 *           type: string
 *           default: 6703a6edd17947ed0d56b41b
 *         stateId:
 *           type: string
 *           default: 6703a6edd17947ed0d56b41b
 *         districtId:
 *           type: string
 *           default: 67052730eeffec73d1fc4cc5
 *         districtIds:
 *           type: Array
 *           default: ['67052730eeffec73d1fc4cc5']
 *         access: 
 *           type: Array
 *           default: ["create","view","edit","delete"]
 *         streetAddress:
 *           type: string
 *           default: No 2 Nehru street
 *         city:
 *           type: string
 *           default: Chennai
 *         state:
 *           type: string
 *           default: Tamil nadu
 *         country:
 *           type: string
 *           default: India
 *         postalCode:
 *           type: string
 *           default: 123123
 *       required:
 *         -  firstName
 *         -  email
 *         -  password
 *         -  roleId
*/

/**
 * @swagger
 * components:
 *   schemas:
 *     profileUpdate:
 *       type: object
 *       properties:
 *         firstName:
 *           type: string
 *           default: sam
 *           description: user First name 
 *         lastName:
 *           type: string
 *           default: anderson
 *           description: user Last name 
 *         dateOfBirth:
 *           type: string
 *           default: "2000-01-01"
 *           description: user Dob 
 *         gender:
 *           type: string
 *           default: Male
 *         phoneNumber:
 *           type: string
 *           default: 1234123412
 *           description: user phoneNumber 
 *         contactNumber:
 *           type: string
 *           default: 12341234
 *           description: user contactNumber 
 *       required:
 *         -  firstName
 *         -  email
 *         -  roleId
 *         -  stateId
 *         -  districtId
*/

/**
 * @swagger
 * components:
 *   schemas:
 *     userList:
 *       type: object
 *       properties:
 *         page:
 *           type: number
 *           description: Indicates the page number
 *           example: 1
 *         limit:
 *           type: number
 *           description: Indicates the number of items per page
 *           example: 5
 *         stateId:
 *           type: string
 *           default: 6703a6edd17947ed0d56b418
 *           description: State identifier ID
 *         districtId:
 *           type: string
 *           default: 67052730eeffec73d1fc4cc5
 *           description: District identifier ID
 *         tenantId:
 *           type: string
 *           default: T001
 *           description: Tenant identifier ID
 *         sortField:
 *           type: string
 *           enum: [firstName, lastName, email, role, phoneNumber]
 *           description: (Optional) Field to sort by
 *           example: firstName
 *         sortOrder:
 *           type: string
 *           enum: [asc, desc]
 *           description: (Optional) Sorting order (ascending or descending)
 *           example: asc or desc
 */


/**
 * @swagger
 * components:
 *   schemas:
 *     memberList:
 *       type: object
 *       properties:
 *         page:
 *           type: Number
 *           description: This indicates the page number
 *           example: 1
 *         limit:
 *           type: Number
 *           description: This indicates the number of items in the page
 *           example: 5
 *         firstName:
 *           type: string
 *           default: sam
 *           description: First name of the member 
 *         lastName:
 *           type: string
 *           default: l
 *           description: Last name of the member
 *         email:
 *           type: string
 *           default: saml@gmail.com
 *           description: Email of the member
*/

/**
 * @swagger
 *  /api/v1/users/listUser:
 *    post:
 *      summary: Helps to list user
 *      tags: [User]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/userList'
 *      responses:
 *        201:
 *          description: User list successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
*/

/**
 * @swagger
 *  /api/v1/users/listMembers:
 *    post:
 *      summary: Helps to list members
 *      tags: [User]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/memberList'
 *      responses:
 *        201:
 *          description: Members retrieved successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
*/

/**
 * @swagger
 *  /api/v1/users/createUser:
 *    post:
 *      summary: Helps to create user , please provide any one (stateId or districtId)
 *      tags: [User]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/createUser'
 *      responses:
 *        201:
 *          description: User created successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
*/

/**
 * @swagger
 *  /api/v1/users/profile:
 *    get:
 *      summary: Helps to view the user profile
 *      tags: [User]
 *      responses:
 *        200:
 *          description: Profile Displayed successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/users/profileUpdate:
 *    put:
 *      summary: Helps to update an existing District
 *      tags: [User]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#/components/schemas/profileUpdate'
 *      responses:
 *        200:
 *          description: Profile updated successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */


/**
 * @swagger
 *  /api/v1/users/profileUpload:
 *    post:
 *      summary: Helps to add profile picture, use FormData to upload parameters, use postman to test the API
 *      tags: [User]
 *      requestBody:
 *        required: true
 *        content:
 *          multipart/form-data:
 *            schema:
 *                $ref: '#/components/schemas/UploadImages'
 *      responses:
 *        201:
 *          description: Profile updated successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/users/updatePassword:
 *    post:
 *      summary: Helps user to update password
 *      tags: [User]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/updatePassword'
 *      responses:
 *        200:
 *          description: update password successful
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     updatePassword:
 *       type: object
 *       required:
 *         - oldPassword
 *         - newPassword
 *         - confirmPassword
 *       properties:
 *         oldPassword:
 *           type: string
 *           description: Current password of the user
 *           example: "Current@123"
 *         newPassword:
 *           type: string
 *           description: New password (must be at least 6 characters with uppercase, lowercase, number, and special character)
 *           example: "NewPass@123"
 *         confirmPassword:
 *           type: string
 *           description: Confirmation of new password, should match newPassword
 *           example: "NewPass@123"
 *     successResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Password updated successfully"
 *         data:
 *           type: object
 *           example: null
 */


/**
 * @swagger
 *  /api/v1/product/listProduct:
 *    get:
 *      security:
 *        - bearerAuth: []
 *      summary: Lists product. Accessible by super admins,sate admin only with tenantId and CategoryId.
 *      tags: [Product]
 *      parameters:
 *        - in: query
 *          name: categoryId
 *          schema:
 *            type: string
 *          description: CategoryId to filter the product
 *      responses:
 *        200:
 *          description: product listed successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 *  /api/v1/users/updateUser/{id}:
 *   put:
 *     security:
 *       - bearerAuth: []
 *     summary: Helps to update an existing user
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the user to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               roleId:
 *                 type: string
 *                 example: "605c5b1f6a3f3f0e8c7d8e3a"
 *               stateId:
 *                 type: string
 *                 nullable: true
 *                 example: ""
 *               districtId:
 *                 type: string
 *                 nullable: true
 *                 example: ""
 *               phoneNumber:
 *                 type: string
 *                 pattern: '^\d{10}$'
 *                 example: "9876543210"
 *                 description: Must be a valid 10-digit phone number
 *     responses:
 *       200:
 *         description: User updated successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */


/**
 * @swagger
 *  /api/v1/users/deleteUser/{id}:
 *    delete:
 *      summary: Helps to delete an existing user
 *      tags: [User]
 *      parameters:
 *        - in: path
 *          name: id
 *          required: true
 *          schema:
 *            type: string
 *          description: The ID of the user to delete
 *      responses:
 *        200:
 *          description: User deleted successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */


/**
 * @swagger
 * components:
 *   schemas:
 *     UploadImages:
 *       type: object
 *       properties:
 *          images:
 *           type: array
 *           description: single image with metadata
 *           items:
 *             type: object
 *             properties:
 *               fieldname:
 *                 type: string
 *                 description: Name of the field for the image
 *                 example: "image"
 *               originalname:
 *                 type: string
 *                 description: Original name of the image file
 *                 example: "sample.jpg"
 *               encoding:
 *                 type: string
 *                 description: File encoding type
 *                 example: "7bit"
 *               mimetype:
 *                 type: string
 *                 description: MIME type of the image
 *                 example: "image/jpeg"
 *               buffer:
 *                 type: string
 *                 format: byte
 *                 description: binary data of the image
 *               size:
 *                 type: integer
 *                 description: Size of the image file in bytes
 *                 example: 204800
 */


/**
 * @swagger
 * components:
 *   schemas:
 *     createProduct:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *           description: Title of the product
 *           example: "The Great Gatsby"
 *         description:
 *           type: string
 *           description: Description of the product
 *           example: "A novel written by American author F. Scott Fitzgerald."
 *         images:
 *           type: array
 *           description: Array of product images with metadata
 *           items:
 *             type: object
 *             properties:
 *               fieldname:
 *                 type: string
 *                 description: Name of the field for the image
 *                 example: "image"
 *               originalname:
 *                 type: string
 *                 description: Original name of the image file
 *                 example: "great-gatsby.jpg"
 *               encoding:
 *                 type: string
 *                 description: File encoding type
 *                 example: "7bit"
 *               mimetype:
 *                 type: string
 *                 description: MIME type of the image
 *                 example: "image/jpeg"
 *               buffer:
 *                 type: string
 *                 format: byte
 *                 description: binary data of the image
 *               size:
 *                 type: integer
 *                 description: Size of the image file in bytes
 *                 example: 204800
 *         price:
 *           type: number
 *           description: Price of the product
 *           example: 19.99
 *         stockQuantity:
 *           type: number
 *           description: Number of items available in stock
 *           example: 100
 *         language:
 *           type: string
 *           description: Language of the product
 *           example: "English"
 *         type:
 *           type: string
 *           description: ID of the category the product belongs to
 *           example: "671b6c37f4f2066699b79b21"
 *         subFrequency:
 *           type: string
 *           description: Subscription frequency (if applicable)
 *           example: "Monthly"
 *         isAvailable:
 *           type: string
 *           description: Availability status of the product
 *           example: "true"
 *         ageGroup:
 *           type: string
 *           description: Recommended age group for the product
 *           example: "Above 12"
 *         categoryId:
 *           type: string
 *           description: ID of the category the product belongs to
 *           example: "671b6c37f4f2066699b79b2b"
 *         isbn:
 *           type: string
 *           description: ISBN number for books
 *           example: "978-3-16-148410-0"
 *         author:
 *           type: string
 *           description: Author of the product
 *           example: "F. Scott Fitzgerald"
 *         publisher:
 *           type: string
 *           description: Publisher of the product
 *           example: "Scribner"
 *         publishedDate:
 *           type: string
 *           format: date
 *           description: Date when the product was published
 *           example: "1925-04-10"
 *         stateId:
 *           type: string
 *           description: ID of the state associated with the product
 *           example: "6703a6edd17947ed0d56b418"
 *         tenantId:
 *           type: string
 *           description: ID of the tenant managing the product
 *           example: "T001"
 *       required:
 *         - title
 *         - description
 *         - price
 *         - stockQuantity
 *         - language
 *         - type
 *         - subFrequency
 *         - isAvailable
 *         - ageGroup
 *         - categoryId
 *         - isbn
 *         - author
 *         - publisher
 *         - publishedDate
 *         - stateId
 *         - tenantId
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     updateProduct:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *           description: Title of the product
 *           example: "The Great Gatsby"
 *         description:
 *           type: string
 *           description: Description of the product
 *           example: "A novel written by American author F. Scott Fitzgerald."
 *         images:
 *           type: array
 *           description: Array of product images with metadata
 *           items:
 *             type: object
 *             properties:
 *               fieldname:
 *                 type: string
 *                 description: Name of the field for the image
 *                 example: "image"
 *               originalname:
 *                 type: string
 *                 description: Original name of the image file
 *                 example: "great-gatsby.jpg"
 *               encoding:
 *                 type: string
 *                 description: File encoding type
 *                 example: "7bit"
 *               mimetype:
 *                 type: string
 *                 description: MIME type of the image
 *                 example: "image/jpeg"
 *               buffer:
 *                 type: string
 *                 format: byte
 *                 description: Binary data of the image in Base64 format
 *               size:
 *                 type: integer
 *                 description: Size of the image file in bytes
 *                 example: 204800
 *         price:
 *           type: number
 *           description: Price of the product
 *           example: 19.99
 *         stockQuantity:
 *           type: number
 *           description: Number of items available in stock
 *           example: 100
 *         language:
 *           type: string
 *           description: Language of the product
 *           example: "English"
 *         type:
 *           type: string
 *           description: ID of the category the product belongs to
 *           example: "671b6c37f4f2066699b79b21"
 *         subFrequency:
 *           type: string
 *           description: Subscription frequency (if applicable)
 *           example: "Monthly"
 *         isAvailable:
 *           type: string
 *           description: Availability status of the product
 *           example: "true"
 *         ageGroup:
 *           type: string
 *           description: Recommended age group for the product
 *           example: "Above 12"
 *         categoryId:
 *           type: string
 *           description: ID of the category the product belongs to
 *           example: "671b6c37f4f2066699b79b2b"
 *         isbn:
 *           type: string
 *           description: ISBN number for books
 *           example: "978-3-16-148410-0"
 *         author:
 *           type: string
 *           description: Author of the product
 *           example: "F. Scott Fitzgerald"
 *         publisher:
 *           type: string
 *           description: Publisher of the product
 *           example: "Scribner"
 *         publishedDate:
 *           type: string
 *           format: date
 *           description: Date when the product was published
 *           example: "1925-04-10"
 *         stateId:
 *           type: string
 *           description: ID of the state associated with the product
 *           example: "6703a6edd17947ed0d56b418"
 *         tenantId:
 *           type: string
 *           description: ID of the tenant managing the product
 *           example: "T001"
 *         removedImagesId:
 *           type: array
 *           description: List of image IDs that were removed
 *           items:
 *             type: string
 *           example: 
 *             - "6703a6edd17947ed0d56b414"
 *             - "6703a6edd17947ed0d56b415"
 *         recoveredImagesId:
 *           type: array
 *           description: List of image IDs that were recovered
 *           items:
 *             type: string
 *           example: 
 *             - "6703a6edd17947ed0d56b411"
 *             - "6703a6edd17947ed0d56b412"
 *             - "6703a6edd17947ed0d56b413"
 *       required:
 *         - title
 *         - description
 *         - price
 *         - stockQuantity
 *         - language
 *         - type
 *         - subFrequency
 *         - isAvailable
 *         - ageGroup
 *         - categoryId
 *         - isbn
 *         - author
 *         - publisher
 *         - publishedDate
 *         - stateId
 *         - tenantId
 *         - removedImagesId
 *         - recoveredImagesId
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     filterOptions:
 *       type: object
 *       properties:
 *         page:
 *           type: Number
 *           description: This indicates the page number
 *           example: 1
 *         limit:
 *           type: Number
 *           description: This indicates the number of items in the page
 *           example: 5
 *         stateId:
 *           type: string
 *           description: ID of the state associated with the product
 *           example: "6703a6edd17947ed0d56b418"
 *         type:
 *           type: string
 *           description: ID of the category the product belongs to
 *           example: "671b6c37f4f2066699b79b21"
 *         categoryId:
 *           type: string
 *           description: ID of the category the product belongs t
 *           example: "671b6c37f4f2066699b79b2b"
 *         language:
 *           type: string
 *           description: Language of the product
 *           example: "English"
 *         ageGroup:
 *           type: string
 *           description: Recommended age group for the product
 *           example: "Above 12"
 *         publisher:
 *           type: string
 *           description: Publisher of the product
 *           example: "Scribner"
 *       required:
 *         - page
 *         - limit
 *         - stateId
 *         - type
 *         - categoryId
 *         - language
 *         - ageGroup
 *         - publisher
 */


/**
 * @swagger
 * components:
 *   schemas:
 *     updateSubscriptionStatus:
 *       type: object
 *       properties:
 *         subscriptionId:
 *           type: string
 *           description: Id of the subscription
 *           example: "671b6c37f4f2066699b79b2b"
 *         subscriptionStatus:
 *           type: string
 *           description: status of the subscription
 *           example: "New"
 *         remarks:
 *           type: string
 *           description: reason for update
 *           example: "Payment Pending"
 *       required:
 *         - subscriptionId
 *         - subscriptionStatus
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     getSubscriptionStatusByDistrict:
 *       type: object
 *       properties:
 *         districtId:
 *           type: string
 *           description: Id of the District
 *           example: "671b6c37f4f2066699b79b2b"
 *       required:
 *         - districtId
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     countsByDistrict:
 *       type: object
 *       properties:
 *         districtId:
 *           type: string
 *           description: (Optional) ID of the District
 *           example: "671b6c37f4f2066699b79b2b"
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     getSubscriptionStatusByState:
 *       type: object
 *       properties:
 *         stateId:
 *           type: string
 *           description: ID of the State
 *           example: "5f7e1b5e4f2066699b79b2b1"
 *         districtId:
 *           type: string
 *           description: (Optional) ID of the District
 *           example: "671b6c37f4f2066699b79b2b"
 *       required:
 *         - stateId
 */


/**
 * @swagger
 *  /api/v1/product/createProduct:
 *    post:
 *      summary: Helps to add product, use FormData to upload parameters, use postman to tes the API
 *      tags: [Product]
 *      requestBody:
 *        required: true
 *        content:
 *          multipart/form-data:
 *            schema:
 *              $ref: '#components/schemas/createProduct'
 *      responses:
 *        201:
 *          description: Product created successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */


/**
 * @swagger
 *  /api/v1/product/editProduct/{id}:
 *    put:
 *      summary: Helps to update an existing product, For this api removed and recovered image ids' mandatory.  Use FormData to upload parameters. use postman to tes the API
 *      tags: [Product]
 *      parameters:
 *        - in: path
 *          name: id
 *          required: true
 *          schema:
 *            type: string
 *          description: The ID of the product to update
 *      requestBody:
 *        required: true
 *        content:
 *          multipart/form-data:
 *            schema:
 *              $ref: '#/components/schemas/updateProduct'
 *      responses:
 *        200:
 *          description: Product updated successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 *  /api/v1/product/deleteProduct/{id}:
 *    delete:
 *      summary: Helps to delete an existing product
 *      tags: [Product]
 *      parameters:
 *        - in: path
 *          name: id
 *          required: true
 *          schema:
 *            type: string
 *          description: The ID of the product to delete
 *      responses:
 *        200:
 *          description: Product deleted successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     updateProduct:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *           description: Title of the product
 *           example: "The Great Gatsby"
 *         description:
 *           type: string
 *           description: Description of the product
 *           example: "A novel written by American author F. Scott Fitzgerald."
 *         images:
 *           type: array
 *           description: Array of product images with metadata
 *           items:
 *             type: object
 *             properties:
 *               fieldname:
 *                 type: string
 *                 description: Name of the field for the image
 *                 example: "image"
 *               originalname:
 *                 type: string
 *                 description: Original name of the image file
 *                 example: "great-gatsby.jpg"
 *               encoding:
 *                 type: string
 *                 description: File encoding type
 *                 example: "7bit"
 *               mimetype:
 *                 type: string
 *                 description: MIME type of the image
 *                 example: "image/jpeg"
 *               buffer:
 *                 type: string
 *                 format: byte
 *                 description: Binary data of the image in Base64 format
 *               size:
 *                 type: integer
 *                 description: Size of the image file in bytes
 *                 example: 204800
 *         price:
 *           type: number
 *           description: Price of the product
 *           example: 19.99
 *         stockQuantity:
 *           type: number
 *           description: Number of items available in stock
 *           example: 100
 *         language:
 *           type: string
 *           description: Language of the product
 *           example: "English"
 *         type:
 *           type: string
 *           description: ID of the category the product belongs to
 *           example: "671b6c37f4f2066699b79b21"
 *         subFrequency:
 *           type: string
 *           description: Subscription frequency (if applicable)
 *           example: "Monthly"
 *         isAvailable:
 *           type: string
 *           description: Availability status of the product
 *           example: "true"
 *         ageGroup:
 *           type: string
 *           description: Recommended age group for the product
 *           example: "Above 12"
 *         categoryId:
 *           type: string
 *           description: ID of the category the product belongs to
 *           example: "671b6c37f4f2066699b79b2b"
 *         isbn:
 *           type: string
 *           description: ISBN number for books
 *           example: "978-3-16-148410-0"
 *         author:
 *           type: string
 *           description: Author of the product
 *           example: "F. Scott Fitzgerald"
 *         publisher:
 *           type: string
 *           description: Publisher of the product
 *           example: "Scribner"
 *         publishedDate:
 *           type: string
 *           format: date
 *           description: Date when the product was published
 *           example: "1925-04-10"
 *         stateId:
 *           type: string
 *           description: ID of the state associated with the product
 *           example: "6703a6edd17947ed0d56b418"
 *         tenantId:
 *           type: string
 *           description: ID of the tenant managing the product
 *           example: "T001"
 *         removedImagesId:
 *           type: array
 *           description: List of image IDs that were removed
 *           items:
 *             type: string
 *           example: 
 *             - "6703a6edd17947ed0d56b414"
 *             - "6703a6edd17947ed0d56b415"
 *         recoveredImagesId:
 *           type: array
 *           description: List of image IDs that were recovered
 *           items:
 *             type: string
 *           example: 
 *             - "6703a6edd17947ed0d56b411"
 *             - "6703a6edd17947ed0d56b412"
 *             - "6703a6edd17947ed0d56b413"
 *       required:
 *         - title
 *         - description
 *         - price
 *         - stockQuantity
 *         - language
 *         - type
 *         - subFrequency
 *         - isAvailable
 *         - ageGroup
 *         - categoryId
 *         - isbn
 *         - author
 *         - publisher
 *         - publishedDate
 *         - stateId
 *         - tenantId
 *         - removedImagesId
 *         - recoveredImagesId
 */


/**
 * @swagger
 *  /api/v1/product/filterProducts:
 *    post:
 *      summary: Helps to filter products by options, state is mandatory
 *      tags: [Product]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/filterOptions'
 *      responses:
 *        200:
 *          description: Product retrieved successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/subscription/createSubscription:
 *    post:
 *      summary: Helps to add new subscription
 *      tags: [Subscription]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/createSubscription'
 *      responses:
 *        201:
 *          description: Product created successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/subscription/bulkSubscribe:
 *    post:
 *      summary: Helps to add bulk new subscription
 *      tags: [Subscription]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/bulkSubscription'
 *      responses:
 *        201:
 *          description: Subscriptions created successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        207:
 *          description: Multi status
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */


/**
 * @swagger
 *  /api/v1/subscription/viewSubscription/{id}:
 *    get:
 *      summary: Helps to view an existing subscription
 *      tags: [Subscription]
 *      parameters:
 *        - in: path
 *          name: id
 *          required: true
 *          schema:
 *            type: string
 *          description: The ID of the subscription to view
 *      responses:
 *        200:
 *          description: subscription retrieved successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 *  /api/v1/subscription/updateSubscription/{id}:
 *    put:
 *      summary: Helps to edit and update an existing subscription details
 *      tags: [Subscription]
 *      parameters:
 *        - in: path
 *          name: id
 *          required: true
 *          schema:
 *            type: string
 *          description: The ID of the subscription to update
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#/components/schemas/createSubscription'
 *      responses:
 *        200:
 *          description: Subscription updated successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 *  /api/v1/subscription/deleteSubscription/{id}:
 *    delete:
 *      summary: Helps to delete an existing subscription
 *      tags: [Subscription]
 *      parameters:
 *        - in: path
 *          name: id
 *          required: true
 *          schema:
 *            type: string
 *          description: The ID of the subscription to delete
 *      responses:
 *        200:
 *          description: Subscription deleted successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 *  /api/v1/subscription/listSubscribe:
 *    post:
 *      summary: Helps to filter the subscription details using SubscriptionType, state, auto renewal,price and magazine
 *      tags: [Subscription]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/listSubscribe'
 *      responses:
 *        201:
 *          description: Product created successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/subscription/activeCount:
 *    post:
 *      summary: Helps to retrieve the active count for specified district
 *      tags: [Subscription]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/activeCount'
 *      responses:
 *        201:
 *          description: retrieved successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/subscription/upcomingExpire:
 *    post:
 *      summary: Helps to retrieve the upcoming expire for specified district
 *      tags: [Subscription]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/upcomingExpire'
 *      responses:
 *        201:
 *          description: retrieved successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */



/**
 * @swagger
 *  /api/v1/subscription/updateSubscriptionStatus:
 *    post:
 *      summary: Helps to update subscription status
 *      tags: [Subscription]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/updateSubscriptionStatus'
 *      responses:
 *        201:
 *          description: Subscription status updated successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/subscription/getSubscriptionStatusCountByDistrict:
 *    post:
 *      summary: Helps to get subscription status count by district
 *      tags: [Subscription]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/getSubscriptionStatusByDistrict'
 *      responses:
 *        201:
 *          description: Subscription retrieved successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/subscription/getSubscriptionStatusByDistrict:
 *    post:
 *      summary: Helps to get subscription status by district
 *      tags: [Subscription]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/getSubscriptionStatusByDistrict'
 *      responses:
 *        201:
 *          description: Subscription retrieved successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/subscription/getSubscriptionStatusCountByState:
 *    post:
 *      summary: Helps to get subscription status count by state
 *      tags: [Subscription]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/getSubscriptionStatusByState'
 *      responses:
 *        201:
 *          description: Subscription retrieved successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/subscription/getSubscriptionStatusByState:
 *    post:
 *      summary: Helps to get subscription status by state
 *      tags: [Subscription]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/getSubscriptionStatusByState'
 *      responses:
 *        201:
 *          description: Subscription retrieved successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/subscription/countsByDistrict:
 *    post:
 *      summary: Helps to get subscription count by districts
 *      tags: [Subscription]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/countsByDistrict'
 *      responses:
 *        200:
 *          description: Subscription counts retrieved successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
 */

/**
 * @swagger
 *  /api/v1/role/getRole:
 *    get:
 *      security:
 *        - bearerAuth: []
 *      summary: List Roles,Accessible by superAdmin,stateAdmin and districtAdmin.
 *      tags: [role]
 *      responses:
 *        200:
 *          description: Role listed successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorized
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     listSubscribe:
 *       type: object
 *       properties:
 *         limit:
 *           type: number
 *           description: Limit to show the data
 *           example: 15
 *         page:
 *           type: number
 *           description: Page number
 *           example: 1
 *         subscriberName:
 *           type: string
 *           description: Subscriber's name
 *           example: John
 *         autoRenewal:
 *           type: boolean
 *           description: Auto-renewal status
 *           example: false
 *         subscription:
 *           type: string
 *           description: Product name
 *           example: Harry
 *         districtName:
 *           type: string
 *           description: District name
 *           example: Coim
 *         stateName:
 *           type: string
 *           description: State name
 *           example: Tamil Nadu
 *         price:
 *           type: string
 *           description: Price
 *           example: 1231
 *         status:
 *           type: string
 *           description: Status
 *           example: "Active"
 *         subscriptionStatus:
 *           type: string
 *           description: Subscription status
 *           example: "new"
 *         isLabelled:
 *           type: boolean
 *           description: Print label
 *           example: false
 *       required:
 *         - limit
 *         - page
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     activeCount:
 *       type: object
 *       properties:
 *         districtId:
 *           type: Object
 *           description: DistrictId is required
 *           example: 672203fcaaf4fc68f25d9201
 */


/**
 * @swagger
 * components:
 *   schemas:
 *     upcomingExpire:
 *       type: object
 *       properties:
 *         district:
 *           type: Object
 *           description: DistrictId is required
 *           example: 672203fcaaf4fc68f25d9201
 */



/**
 * @swagger
 * components:
 *   schemas:
 *     registerUser:
 *       type: object
 *       properties:
 *         firstName:
 *           type: string
 *           default: sam
 *           description: user First name 
 *         lastName:
 *           type: string
 *           default: anderson
 *           description: user Last name 
 *         email:
 *           type: string
 *           default: sam@gmail.com
 *           description: user Email 
 *         dateOfBirth:
 *           type: string
 *           default: "2000-01-01"
 *           description: user Dob 
 *         gender:
 *           type: string
 *           default: Male
 *         phoneNumber:
 *           type: string
 *           default: 1234123412
 *           description: user phoneNumber 
 *         contactNumber:
 *           type: string
 *           default: 12341234
 *           description: user contactNumber 
 *         password:
 *           type: string
 *           default: Apsi@123
 *           description: user password
 *         roleName:
 *           type: string
 *           default: Member
 *         streetAddress:
 *           type: string
 *           default: No 2 Nehru street
 *         city:
 *           type: string
 *           default: Chennai
 *         state:
 *           type: string
 *           default: Tamil nadu
 *         postalCode:
 *           type: string
 *           default: 123123
 *       required:
 *         -  firstName
 *         -  email
 *         -  password
 *         -  roleName
*/

/**
 * @swagger
 *  /api/v1/account/register:
 *    post:
 *      summary: Helps to register user
 *      tags: [Accounts]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/registerUser'
 *      responses:
 *        201:
 *          description: User Registered Successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
*/
/**
 * @swagger
 * components:
 *   schemas:
 *     subscriptionCountForNextSixMonths:
 *       type: object
 *       properties:
 *         stateId:
 *           type: string
 *           default: "6703a6edd17947ed0d56b418"
 *         districtId:
 *           type: string
 *           default: "671a2f48790946f5399c0f22"
 * 
 * paths:
 *   /api/v1/subscription/listExpiringSubscriptionCountByNextSixMonths:
 *     post:
 *       summary: Retrieves the count of subscriptions expiring within six months for state Admin(stateId or districtId).
 *       tags: 
 *         - Subscription
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/subscriptionCountForNextSixMonths'
 *       responses:
 *         200:
 *           description: Subscription count retrieved successfully
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   totalSubscriptions:
 *                     type: integer
 *                     description: The total number of subscriptions expiring in the next six months
 *                     example: 5
 *         400:
 *           description: Bad Request. Occurs when required parameters are missing.
 *         401:
 *           description: Unauthorized. User authentication failed.
 *         403:
 *           description: Forbidden. User does not have permission to access this resource.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     subscriptionDetailsForNextSixMonths:
 *       type: object
 *       properties:
 *         stateId:
 *           type: string
 *           default: "6703a6edd17947ed0d56b418"
 *         districtId:
 *           type: string
 *           default: "671a2f48790946f5399c0f22"
 * 
 * paths:
 *   /api/v1/subscription/listExpiringSubscriptionDetailsByNextSixMonths:
 *     post:
 *       summary: Retrieves the Details of subscriptions expiring within six months for state Admin(stateId or districtId).
 *       tags: 
 *         - Subscription
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/subscriptionDetailsForNextSixMonths'
 *       responses:
 *         200:
 *           description: Subscription details retrieved successfully
 *           content:
 *             application/json:
 *               schema:
 *                 type: object
 *                 properties:
 *                   totalSubscriptions:
 *                     type: integer
 *                     description: The total number of subscriptions expiring in the next six months
 *                     example: 5
 *         400:
 *           description: Bad Request. Occurs when required parameters are missing.
 *         401:
 *           description: Unauthorized. User authentication failed.
 *         403:
 *           description: Forbidden. User does not have permission to access this resource.
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     SubscriptionUserCountsRequest:
 *       type: object
 *       required:
 *         - type
 *       properties:
 *         type:
 *           type: string
 *           description: Either 'list' or 'count'
 *           enum: [list, count]
 *           example: list
 *         topic:
 *           type: string
 *           description: Required if type is 'list'; represents the topic name
 *           example: "agriculture"
 *         districtId:
 *           type: string
 *           description: Optional district ID to filter results
 *           example: "64d9d9e42f7999a1e8f7b123"

 *     SubscriptionUserCountsResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: string
 *           example: true
 *         statusCode: 
 *           type: integer
 *           example: 200
 *         message: 
 *           type: string
 *           example: Subscription counts retrieved successfully
 *         resultObject:
 *           type: object
 *           description: The total number of subscriptions or a list of them
 *           example: [{  "_id": "The Truth Behind The Science",  "count": 7 }]
 * paths:
 *   /api/v1/subscription/get-topicwise-subscription-counts:
 *     post:
 *       summary: Retrieves subscription user counts or list based on the subscription topic
 *       tags: 
 *         - Subscription
 *       requestBody:
 *         required: true
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SubscriptionUserCountsRequest'
 *       responses:
 *         200:
 *           description: Subscription details retrieved successfully
 *           content:
 *             application/json:
 *               schema:
 *                 $ref: '#/components/schemas/SubscriptionUserCountsResponse'
 *         400:
 *           description: Bad Request. Invalid payload received.
 *         401:
 *           description: Unauthorized. User authentication failed.
 *         403:
 *           description: Forbidden. User does not have permission to access this resource.
 */


/**
 * @swagger
 * components:
 *   schemas:
 *     membership:
 *       type: object
 *       properties:
 *         tenantId:
 *           type: string
 *           description: Tenant ID
 *           example: "T001"
 *         mobileNumber:
 *           type: string
 *           default: 1234123412
 *           description: user phoneNumber 
 *         name:
 *           type: string
 *           default: sam
 *           description: name 
 *         district:
 *           type: string
 *           default: Chennai
 *         city:
 *           type: string
 *           default: Chennai
 *         age:
 *           type: string
 *           default: 20
 *         occupation:
 *           type: string
 *           default: arasuvelai
 *         workLocation:
 *           type: string
 *           default: Chennai
 *         residentialAddress:
 *           type: string
 *           default: no:1 , Gandhi st, Chennai.
 *         state:
 *           type: string
 *           default: Tamil nadu
 *         pinCode:
 *           type: string
 *           default: 123123
 *         guardianName:
 *           type: string
 *           default: Kumar
 *           description: Guardian name 
 *         interestedArea:
 *           type: string
 *         registrationDetails:
 *           type: string
 *           format: binary
 *           description: Upload Payment Proof (PDF, JPEG, PNG)
 *         registrationDateAndBankDetails:
 *           type: string
 *           default: 12.2.25 Indian Bank
 *         participation:
 *           type: string
 *           default: thulir vinadi vina
 *         willingToJoin:
 *           type: string
 *           default: ஆம் / Yes
 *       required:
 *         - name
 *         - mobileNumber
 *         - district
 *         - city
 *         - age
 *         - occupation
 *         - workLocation
 *         - residentialAddress
 *         - state
 *         - pinCode
 *         - registrationDetails
 *         - registrationDateAndBankDetails
 *         - willingToJoin
 */
/**
 * @swagger
 * /api/v1/membership/createMembership:
 *   post:
 *     summary: Helps the user for create and update the membership
 *     tags: [membership]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tenantId
 *               - mobileNumber
 *               - name
 *               - district
 *               - city
 *               - age
 *               - occupation
 *               - workLocation
 *               - residentialAddress
 *               - state
 *               - pinCode
 *               - registrationDetails
 *               - registrationDateAndBankDetails
 *               - willingToJoin
 *             properties:
 *               tenantId:
 *                 type: string
 *                 example: "T001"
 *               mobileNumber:
 *                 type: string
 *                 example: "1234123412"
 *               name:
 *                 type: string
 *                 example: "Sam"
 *               district:
 *                 type: string
 *                 example: "Chennai"
 *                 enum: [ "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupattur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar" ]
 *               city:
 *                 type: string
 *                 example: "Chennai"
 *               age:
 *                 type: string
 *                 example: "20"
 *               occupation:
 *                 type: string
 *                 example: "arasuvelai"
 *                 enum: ["arasuvelai", "thaniyarpani", "arasupalli aasiriyar", "thaniyarpalli aasiriyar", "arasukaloori aasiriyar", "thaniyarkaloori aasiriyar", "kalai ariviyal kaloori maanavar", "poriyiyal maanavar", "aaivu maanavar", "maruthuva maanavar", "satta kaloori maanavar", "palli maanavar", "suyathozhil"]
 *               workLocation:
 *                 type: string
 *                 example: "Chennai"
 *               residentialAddress:
 *                 type: string
 *                 example: "no:1 , Gandhi st, Chennai"
 *               state:
 *                 type: string
 *                 example: "Tamil Nadu"
 *               pinCode:
 *                 type: string
 *                 example: "123123"
 *               guardianName:
 *                 type: string
 *                 example: "Kumar"
 *               interestedArea:
 *                 type: string
 *                 enum: ["ooviyam", "katturai", "eliya parisodhanaigal", "kavidhai", "thunukugal", "kadhaigal", "pugaipadangal", "puthagangal vasithal", "uraiyatrudhal", "naadaka kalaignar", "karutharangugal", "payirchi pattaraigal"]
 *               razorpayPaymentId:
 *                 type: string
 *                 example: "pay_9A1X2Y3Z4"
 *               razorpayOrderId:
 *                 type: string
 *                 example: "order_9A1X2Y3Z4"
 *               razorpaySignature:
 *                 type: string
 *                 example: "signature_9A1X2Y3Z4"
 *               paymentStatus:
 *                 type: string
 *                 enum: ["Pending", "Completed"]
 *               participation:
 *                 type: string
 *                 example: "thulir vinadi vina"
 *                 enum: ["thulir vinadi vina", "dhesiya kulanthaigal ariviyal maanadu", "thulir kulandhaigal ariviyal thiruvizha", "thulir thiranaridhal thervu", "karutharangugal, payirchigal, vaasipu mugaamgal", "ithuvarai nigalvugalil pangerkavillai"]
 *               willingToJoin:
 *                 type: string
 *                 enum: ["Yes", "No"]
 *                 default: "Yes"
 *                 description: Willing to join
 *     responses:
 *       201:
 *         description: Membership registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/successResponse'
 *       400:
 *         description: Bad Request
 *       403:
 *         description: Forbidden
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/v1/membership/updateMemberShipPaymentStatus/{id}:
 *   put:
 *     summary: Updates the payment status for a membership
 *     tags: [membership]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the membership to update
 *         schema:
 *           type: string
 *           example: "661ce8e2b23c5c001b6b1945"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - paymentStatus
 *               - razorpayOrderId
 *               - razorpayPaymentId
 *               - razorpaySignature
 *             properties:
 *               paymentStatus:
 *                 type: string
 *                 enum: ["Pending", "Completed"]
 *                 example: "Completed"
 *               razorpayOrderId:
 *                 type: string
 *                 example: "order_QMN33333jghdlgnh"
 *               razorpayPaymentId:
 *                 type: string
 *                 example: "pay_QMN4kTZUY9Ddxj4"
 *               razorpaySignature:
 *                 type: string
 *                 example: "4287e9e16bd4ba3662df07a6f482c3f91557329847422a1d9e8cdf91df672c51"
 *     responses:
 *       200:
 *         description: Payment status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: "payment status updated successfully"
 *                 resultObject:
 *                   type: string
 *                   example: "The object which contains requested data"
 *                 data:
 *                   type: object
 *                   nullable: true
 *                   example: null
 *       400:
 *         description: Bad Request
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Membership not found
 */


/**
 * @swagger
 * components:
 *   schemas:
 *     memberShipList:
 *       type: object
 *       properties:
 *         page:
 *           type: integer
 *           description: The page number for pagination.
 *           example: 1
 *         limit:
 *           type: integer
 *           description: Number of items per page.
 *           example: 5
 *         tenantId:
 *           type: string
 *           description: Unique identifier for the tenant.
 *           example: "T001"
 *         name:
 *           type: string
 *           description: Name of the member.
 *           example: "John Doe"
 *         district:
 *           type: string
 *           description: District of the member.
 *           example: "Chengalpattu"
 *         state:
 *           type: string
 *           description: State of the member.
 *           example: "Tamil Nadu"
 *         city:
 *           type: string
 *           description: City of the member.
 *           example: "Chennai"
 *         interestedArea:
 *           type: string
 *           description: Interested area of the member.
 *           example: "oviyam"
 */


/**
 * @swagger
 *  /api/v1/membership/memberShipList:
 *    post:
 *      summary: Helps to list members
 *      tags: [membership]
 *      requestBody:
 *        required: true
 *        content:
 *          application/json:
 *            schema:
 *              $ref: '#components/schemas/memberShipList'
 *      responses:
 *        201:
 *          description: Members retrieved successfully
 *          content:
 *            application/json:
 *              schema:
 *                $ref: '#/components/schemas/successResponse'
 *        400:
 *          description: Bad Request
 *        403:
 *          description: Forbidden
 *        401:
 *          description: Unauthorization
*/


 

/**
 * @swagger
 * components:
 *   schemas:
 *     createThulirForm:
 *       type: object
 *       properties:
 *         tenantId:
 *           type: string
 *           description: Tenant ID
 *           example: "T001"
 *         email:
 *           type: string
 *           description: User Email
 *           example: "user12@gmail.com"
 *         district:
 *           type: string
 *           description: District Name
 *           example: "Chennai"
 *         city:
 *           type: string
 *           description: User City
 *           example: "Chennai"
 *         schoolName:
 *           type: string
 *           description: User School Name
 *           example: "Test Higher Secondary School"
 *         schoolType:
 *           type: string
 *           description: User School Type
 *           example: "Arasupalli"
 *         homeLocation:
 *           type: string
 *           description: Location of the home
 *           example: "School"
 *         homeName:
 *           type: string
 *           description: Name of the home
 *           example: "Annai Illam"
 *         registrationNumber:
 *           type: number
 *           description: User Registration Number
 *           example: 12341234
 *         registrationDate:
 *           type: string
 *           format: date
 *           description: User Registration Date
 *           example: "2025-01-01"
 *         address:
 *           type: string
 *           description: Address of the user
 *           example: "Test Address"
 *         guideTeacher:
 *           type: string
 *           description: Name of the guide teacher
 *           example: "Sam"
 *         guideContact:
 *           type: string
 *           description: Contact number of the guide teacher
 *           example: "9876543210"
 *         childCoordinatorName:
 *           type: string
 *           description: Name of the child coordinator
 *           example: "Sam"
 *         districtCoordinatorName:
 *           type: string
 *           description: Name of the district coordinator
 *           example: "John"
 *         paymentStatus:
 *           type: string
 *           description: Payment status
 *           enum: ["Pending", "Paid"]
 *           example: "Pending"
 *         razorpayOrderId:
 *           type: string
 *           description: Razorpay Order ID
 *           example: ""
 *         razorpayPaymentId:
 *           type: string
 *           description: Razorpay Payment ID
 *           example: ""
 *         razorpaySignature:
 *           type: string
 *           description: Razorpay Signature
 *           example: ""
 *       required:
 *         - email
 *         - district
 *         - city
 *         - homeLocation
 *         - homeName
 *         - registrationNumber
 *         - registrationDate
 *         - address
 *         - guideTeacher
 *         - guideContact
 *         - childCoordinatorName
 *         - districtCoordinatorName
 */


/**
 * @swagger
 * /api/v1/thulir/thulirFormCreate:
 *   post:
 *     summary: Helps to create Thulir Form.
 *     tags: [Thulir]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tenantId
 *               - email
 *               - district
 *               - city
 *               - homeLocation
 *               - homeName
 *               - registrationNumber
 *               - registrationDate
 *               - address
 *               - magazine
 *               - children
 *               - guideContact
 *               - childCoordinatorName
 *               - districtCoordinatorName
 *               - paymentStatus
 *               - isActive
 *             properties:
 *               tenantId:
 *                 type: string
 *                 example: "T001"
 *               email:
 *                 type: string
 *                 example: "johndoe@gmail.com"
 *               district:
 *                 type: string
 *                 example: "Chengalpattu"
 *               city:
 *                 type: string
 *                 example: "coimbatore"
 *               schoolType:
 *                 type: string
 *                 example: "thaniyarPalli"
 *               homeLocation:
 *                 type: string
 *                 example: "village"
 *               homeName:
 *                 type: string
 *                 example: "Thulir Illam Name"
 *               registrationNumber:
 *                 type: string
 *                 example: "568544"
 *               registrationDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-05-01T18:30:00.000Z"
 *               address:
 *                 type: string
 *                 example: "45 Race Course Rd"
 *               magazine:
 *                 type: string
 *                 enum: ["Thulir","Jantar_mantar","both"]
 *                 example: "Thulir"
 *               children:
 *                 type: Array
 *                 example: [{ name: "ram", role: "captain" }]
 *               guideContact:
 *                 type: string
 *                 example: "9895802569"
 *               childCoordinatorName:
 *                 type: string
 *                 example: "raj murugan"
 *               districtCoordinatorName:
 *                 type: string
 *                 example: "Muthu raj"
 *               isActive:
 *                 type: boolean
 *                 example: true
 *               paymentStatus:
 *                 type: string
 *                 enum: ["Pending", "Paid"]
 *                 example: "Pending"
 *               razorpayOrderId:
 *                 type: string
 *                 example: ""
 *               razorpayPaymentId:
 *                 type: string
 *                 example: ""
 *               razorpaySignature:
 *                 type: string
 *                 example: ""
 *     responses:
 *       201:
 *         description: Thulir Form created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/successResponse'
 *       400:
 *         description: Bad Request
 *       403:
 *         description: Forbidden
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/v1/thulir/getThulirMembersList:
 *   post:
 *     summary: Retrieves a list of Thulir members
 *     tags:
 *       - Thulir
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: integer
 *                 example: 1
 *               limit:
 *                 type: integer
 *                 example: 5
 *               tenantId:
 *                 type: string
 *                 example: "T001"
 *               email:
 *                 type: string
 *                 example: "karthik@apsilabs.com"
 *               district:
 *                 type: string
 *                 example: "Chengalpattu"
 *               city:
 *                 type: string
 *                 example: "Chennai"
 *               schoolName:
 *                 type: string
 *                 example: "ABC School"
 *     responses:
 *       200:
 *         description: Thulir members listed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: "Thulir member Listed successfully"
 *                 resultObject:
 *                   type: string
 *                   example: "The object which contains requested data"
 *                 data:
 *                   type: object
 *                   properties:
 *                     paginatedResults:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ThulirMember'
 *                     totalCount:
 *                       type: integer
 *                       example: 59
 *       400:
 *         description: Bad Request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */

/**
 * @swagger
 * /api/v1/thulir/getPendingPaymentsThulirMember:
 *   get:
 *     summary: Get pending payments for a Thulir member
 *     description: Retrieves payment details for a Thulir member filtered by email.
 *     tags:
 *       - Thulir
 *     parameters:
 *       - in: query
 *         name: email
 *         schema:
 *           type: string
 *           format: email
 *         required: true
 *         description: Email of the Thulir member
 *     responses:
 *       200:
 *         description: Successfully retrieved pending payment information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: Thulir member retrieved successfully
 *                 data:
 *                   type: object
 *                   description: Payment details of the user
 *       400:
 *         description: Bad Request – Missing or invalid email
 *       404:
 *         description: No pending payments found for the given email
 *       500:
 *         description: Internal Server Error
 */

/**
 * @swagger
 * /api/v1/membership/getPendingPaymentMembership:
 *   get:
 *     summary: Get pending membership payments
 *     description: Retrieves pending payment information for a user by mobile number.
 *     tags:
 *       - membership
 *     parameters:
 *       - in: query
 *         name: mobileNumber
 *         schema:
 *           type: string
 *           pattern: '^\d{10}$'
 *         required: true
 *         description: Mobile number of the member
 *     responses:
 *       200:
 *         description: Pending payment information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: Pending membership payments fetched
 *                 data:
 *                   type: object
 *                   description: Object containing pending payment details
 *       400:
 *         description: Bad Request – Invalid or missing mobile number
 *       404:
 *         description: No pending payments found for the given mobile number
 *       500:
 *         description: Internal Server Error
 */

/**
 * @swagger
 * /api/v1/thulir/getThulirMembersCountByStatus:
 *   post:
 *     summary: Get Thulir Members count by Status
 *     description: |
 *       Returns a list of Thulir members categorized into three groups:
 *       - `active`: Users with `isActive: true`
 *       - `inactive`: Users with `isActive: false`
 *       - `new`: Users created in the last 24 hours
 *     tags:
 *       - Thulir
 *     parameters:
 *       - in: query
 *         name: districtName
 *         schema:
 *           type: string
 *         required: false
 *         description: Optional. Filters members by district name. If omitted, returns all users.
 *     responses:
 *       200:
 *         description: Successful response with categorized user counts and details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 resultObject:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       active:
 *                        type: integer
 *                        example: 8
 *                       inactive:
 *                        type: integer
 *                        example: 13
 *                       new:
*                         type: integer
*                         example: 2
 *       400:
 *         description: Bad request error
 *       500:
 *         description: Internal server error
 *
 */

/**
 * @swagger
 * /api/v1/thulir/getThulirMembersDetailsByStatus:
 *   post:
 *     summary: Get Thulir Members Details by Status
 *     description: |
 *       Returns a list of Thulir members categorized into three groups:
 *       - `active`: Users with `isActive: true`
 *       - `inactive`: Users with `isActive: false`
 *       - `new`: Users created in the last 24 hours
 *     tags:
 *       - Thulir
 *     parameters:
 *       - in: query
 *         name: districtName
 *         schema:
 *           type: string
 *         required: false
 *         description: Optional. Filters members by district name. If omitted, returns all users.
 *     responses:
 *       200:
 *         description: Successful response with categorized user counts and details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 resultObject:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       active:
 *                         type: object
 *                         properties:
 *                           count:
 *                             type: integer
 *                             example: 8
 *                           thulirMembers:
 *                             type: array
 *                             items:
 *                               $ref: '#/components/schemas/User'
 *                       inactive:
 *                         type: object
 *                         properties:
 *                           count:
 *                             type: integer
 *                             example: 13
 *                           thulirMembers:
 *                             type: array
 *                             items:
 *                               $ref: '#/components/schemas/User'
 *                       new:
 *                         type: object
 *                         properties:
 *                           count:
 *                             type: integer
 *                             example: 2
 *                           thulirMembers:
 *                             type: array
 *                             items:
 *                               $ref: '#/components/schemas/User'
 *       400:
 *         description: Bad request error
 *       500:
 *         description: Internal server error
 *
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         email:
 *           type: string
 *         district:
 *           type: string
 *         city:
 *           type: string
 *         schoolName:
 *           type: string
 *         schoolType:
 *           type: string
 *         homeLocation:
 *           type: string
 *         homeName:
 *           type: string
 *         registrationNumber:
 *           type: number
 *         registrationDate:
 *           type: string
 *           format: date-time
 *         address:
 *           type: string
 *         guideTeacher:
 *           type: string
 *         childCoordinatorName:
 *           type: string
 *         districtCoordinatorName:
 *           type: string
 *         isActive:
 *           type: boolean
 *         razorpayPaymentId:
 *           type: string
 *         razorpayOrderId:
 *           type: string
 *         paymentStatus:
 *           type: string
 *         createdBy:
 *           type: string
 *         registrationData:
 *           type: string
 *         updatedBy:
 *           type: string
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/v1/membership/getMembershipCountWithDistrict:
 *   post:
 *     summary: Get membership count by tenant and district
 *     tags:
 *       - membership
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               districtName:
 *                 type: string
 *                 example: "Ariyalur"
 *     responses:
 *       200:
 *         description: Membership retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: "Membership retrieved successfully"
 *                 resultObject:
 *                   type: string
 *                   example: "The object which contains requested data"
 *                 data:
 *                   type: object
 *                   properties:
 *                     newCount:
 *                       type: integer
 *                       example: 4
 *                     isActive:
 *                       type: integer
 *                       example: 12
 *                     inActive:
 *                       type: integer
 *                       example: 7
 *       400:
 *         description: Bad Request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal Server Error
 */

/**
 * @swagger
 * /api/v1/membership/getMebershipListWithFilterType:
 *   post:
 *     summary: Get list of members filtered by type (new/isActive/inActive)
 *     tags:
 *       - membership
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               districtName:
 *                 type: string
 *                 example: "Ariyalur"
 *               type:
 *                 type: string
 *                 enum: [new, Active, inActive]
 *                 example: "Active"
 *     responses:
 *       200:
 *         description: Membership retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: "Membership retrieved successfully"
 *                 resultObject:
 *                   type: string
 *                   example: "The object which contains requested data"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                         example: "Arun Kumar"
 *                       mobileNumber:
 *                         type: string
 *                         example: "9876543210"
 *                       isActive:
 *                         type: boolean
 *                         example: true
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-05-19T14:12:00.000Z"
 *                       district:
 *                         type: string
 *                         example: "Chengalpattu"
 *                       city:
 *                         type: string
 *                         example: "Chennai"
 *       400:
 *         description: Bad Request (invalid payload or missing fields)
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal Server Error
 */


/**
 * @swagger
 * /api/v1/thulir/updateThulirMemberStatus/:
 *   post:
 *     summary: Updates the status of Thulir Member
 *     tags: [Thulir]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the membership to update
 *         schema:
 *           type: string
 *           example: "661ce8e2b23c5c001b6b1945"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - paymentReferenceId
 *               - isActive
 *               - userId
 *             properties:
 *               paymentReferenceId:
 *                 type: string
 *                 example: "paytm1234567890"
 *               isActive:
 *                 type: Boolean
 *                 example: true
 *               userId:
 *                 type: string
 *                 example: "682f047265b2e5fb6db76608"
 *     responses:
 *       200:
 *         description: Thulir member status Updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: "Thulir member status Updated successfully"
 *                 resultObject:
 *                   type: string
 *                   example: "The object which contains requested data"
 *       400:
 *         description: Invalid payload received
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Record not found
 */

/**
 * @swagger
 * /api/v1/membership/updateMembershipStatus/{id}:
 *   put:
 *     summary: Updates the status of a membership
 *     tags:
 *       - membership
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the membership to update
 *         schema:
 *           type: string
 *           example: "661ce8e2b23c5c001b6b1945"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - isActive
 *             properties:
 *               isActive:
 *                 type: boolean
 *                 example: true
 *               paymentReferenceId:
 *                 type: string
 *                 example: "paytm1234567890"
 *     responses:
 *       200:
 *         description: Membership status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: "Membership status updated successfully"
 *                 resultObject:
 *                   type: string
 *                   example: "The object which contains requested data"
 *                 data:
 *                   type: object
 *                   nullable: true
 *                   example: null
 *       400:
 *         description: Bad Request – Invalid payload or missing fields
 *       403:
 *         description: Forbidden – User does not have permission to update this membership
 *       404:
 *         description: Not Found – Membership with the specified ID does not exist
 */

/**
 * @swagger
 * /api/v1/product/createSubscriptionMode:
 *   post:
 *     summary: Create a new subscription mode
 *     tags: [Product]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tenantId
 *               - categoryId
 *               - title
 *               - description
 *               - price
 *             properties:
 *               tenantId:
 *                 type: string
 *                 description: Unique identifier for the tenant
 *                 example: T001
 *               categoryId:
 *                 type: string
 *                 description: Unique identifier for the category
 *                 example: C001
 *               title:
 *                 type: string
 *                 description: Title of the subscription mode
 *                 example: Monthly Subscription
 *               description:
 *                 type: string
 *                 description: Description of the subscription mode
 *                 example: This is a monthly subscription mode
 *               price:
 *                 type: number
 *                 format: float
 *                 description: Price of the subscription mode
 *                 example: 9.99
 *     responses:
 *       201:
 *         description: Subscription mode created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Bad Request – Invalid input data
 *       401:
 *         description: Unauthorized – User is not authenticated
 *       403:
 *         description: Forbidden – User does not have permission to create a subscription mode
 */

