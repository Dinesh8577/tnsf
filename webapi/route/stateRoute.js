const express = require("express");
const router = express.Router();
const {
  authenticateUser,
} = require("../middleware/authentication.js");
const {
  createState,
  getState,
  editState,
  deleteState,
  listState
} = require("../controller/stateController.js");
const CONSTANT = require("../utils/const");

router
  .route("/createState")
  .post(
    authenticateUser(CONSTANT.CREATE_ACCESS),
    createState
  );
router
  .route("/viewState/:id")
  .get(
    authenticateUser(CONSTANT.VIEW_ACCESS),
    getState
  );
router
  .route("/editState/:id")
  .put(
    authenticateUser(CONSTANT.EDIT_ACCESS),
    editState
  );
router
  .route("/deleteState/:id")
  .delete(
    authenticateUser(CONSTANT.DELETE_ACCESS),
    deleteState
  );
router
  .route("/listState/")
  .get(
    authenticateUser(CONSTANT.VIEW_ACCESS),
    listState
  );

module.exports = router;
