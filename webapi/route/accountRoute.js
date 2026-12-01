const express = require("express");
const CONSTANT = require('../utils/const')
const router = express.Router();
const {defaultAuthentication, authenticateUser} = require('../middleware/authentication.js')
const {forgotPassword, verifyToken, resetPassword,login,resendPassword,renewToken,register} = require('../controller/accountController.js');

router.route("/login").post(defaultAuthentication,login)
router.route("/forgot-password").post(defaultAuthentication, forgotPassword );
router.route("/verify-reset-token").get( defaultAuthentication, verifyToken );
router.route("/reset-password").post( defaultAuthentication, resetPassword );
router.route(`/resend-password`).post(defaultAuthentication,resendPassword);
router.route('/renewToken').post(authenticateUser(CONSTANT.COMMON_ACCESS),renewToken);
router.route("/register").post(defaultAuthentication,register);

module.exports = router;