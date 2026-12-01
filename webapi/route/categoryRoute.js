const express = require("express");
const router = express.Router();
const CONSTANT = require('../utils/const')
const {authenticateUser} = require('../middleware/authentication.js')
const { createCategory,listCategory,viewCategory,updateCategory,deleteCategory } = require("../controller/categoryController");

router.route("/createCategory").post(authenticateUser(CONSTANT.CREATE_ACCESS),createCategory)
router.route("/viewCategory/").get(authenticateUser(CONSTANT.VIEW_ACCESS),viewCategory)
router.route("/listCategory/").get(authenticateUser(CONSTANT.VIEW_ACCESS),listCategory)
router.route("/updateCategory/").put(authenticateUser(CONSTANT.EDIT_ACCESS),updateCategory)
router.route("/deleteCategory/").delete(authenticateUser(CONSTANT.DELETE_ACCESS),deleteCategory)


module.exports = router;
