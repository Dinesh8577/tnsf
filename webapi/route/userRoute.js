const express = require("express");
const router = express.Router();
const CONSTANT = require("../utils/const");
const multer = require("multer");
const upload = multer();
const {
  authenticateUser,
} = require("../middleware/authentication.js");
const {
  listUser,
  createUser,
  updateUser,
  createProfile,
  listMembers,
  showProfile,
  deleteUser,
  updatePassword,
  updateProfile
} = require("../controller/userController");

router
  .route("/listUser")
  .post(
    authenticateUser(CONSTANT.VIEW_ACCESS),
    listUser
  );
router
  .route("/listMembers")
  .post(
    authenticateUser(CONSTANT.VIEW_ACCESS),
    listMembers
  );
router
  .route("/createUser")
  .post(
    authenticateUser(CONSTANT.CREATE_ACCESS),
    createUser
  );
router
  .route("/updateUser/:id")
  .put(
    authenticateUser(CONSTANT.EDIT_ACCESS),
    updateUser
  );
  router
  .route("/deleteUser/:id")
  .delete(
    authenticateUser(CONSTANT.DELETE_ACCESS),
    deleteUser
  );
  router
  .route("/updatePassword")
  .post(
    authenticateUser(CONSTANT.COMMON_ACCESS),
    updatePassword
  );
router
  .route("/profileUpload")
  .post(
    [
      authenticateUser(CONSTANT.COMMON_ACCESS),
      upload.array("images"),
    ],
    createProfile
  );
router .route("/profile").get([authenticateUser(CONSTANT.COMMON_ACCESS)],showProfile)
router
  .route("/profileUpdate")
  .put(
      authenticateUser(CONSTANT.COMMON_ACCESS),
    updateProfile
  );
module.exports = router;
