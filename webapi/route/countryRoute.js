const express = require("express");
const router = express.Router();
const CONSTANT = require('../utils/const')
const {authenticateUser} = require('../middleware/authentication.js')
const {createCountry,listCountry,updateCountry,deleteCountry} = require('../controller/countryController.js');

router.route("/createCountry").post(authenticateUser(CONSTANT.CREATE_ACCESS),createCountry)
router.route("/listCountry/").get(authenticateUser(CONSTANT.VIEW_ACCESS),listCountry)
router.route("/updateCountry/:id").put(authenticateUser(CONSTANT.EDIT_ACCESS),updateCountry)
router.route("/deleteCountry/:id").delete(authenticateUser(CONSTANT.DELETE_ACCESS),deleteCountry)

module.exports = router;