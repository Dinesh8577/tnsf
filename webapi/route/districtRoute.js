const express = require("express");
const router = express.Router();
const CONSTANT = require('../utils/const')
const {authenticateUser, defaultAuthentication} = require('../middleware/authentication.js')
const {createDistrict,listDistrict,updateDistrict,deleteDistrict,viewDistrict,listPublicDistrict} = require('../controller/districtController.js');

router.route("/createDistrict").post(authenticateUser(CONSTANT.CREATE_ACCESS),createDistrict)
router.route("/listDistrict/").get(authenticateUser(CONSTANT.VIEW_ACCESS),listDistrict)
router.route("/publicListDistrict").get(defaultAuthentication,listPublicDistrict)
router.route("/viewDistrict/:id").get(authenticateUser(CONSTANT.VIEW_ACCESS),viewDistrict)
router.route("/updateDistrict/:id").put(authenticateUser(CONSTANT.EDIT_ACCESS),updateDistrict)
router.route("/deleteDistrict/:id").delete(authenticateUser(CONSTANT.DELETE_ACCESS),deleteDistrict)

module.exports = router;
