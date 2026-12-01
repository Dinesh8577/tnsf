const express = require("express");
const router = express.Router();
const CONSTANT = require("../utils/const");
const {authenticateUser} = require("../middleware/authentication");
const getRole = require("../controller/roleController");

router.route("/getRole").get(authenticateUser(CONSTANT.VIEW_ACCESS),getRole);
module.exports = router;