const express = require("express");
const router = express.Router();
const CONSTANT = require("../utils/const");
const { defaultAuthentication, authenticateUser } = require("../middleware/authentication");
const { createThulirForm,updateThulirFormPaymentStatus,getThulirMembersList,getPendingPaymentThulirMember,getThulirMembersCountByStatus,getThulirMembersDetailsByStatus,UpdateThulirMemberStatus} = require("../controller/thulirFormController");

router.route("/thulirFormCreate").post(defaultAuthentication,createThulirForm);
router.route("/updateThulirFormPaymentStatus/:id").put(defaultAuthentication,updateThulirFormPaymentStatus);
router.route("/getThulirMembersList").post(authenticateUser(CONSTANT.VIEW_ACCESS),
  getThulirMembersList);
router.route("/getPendingPaymentsThulirMember").get(defaultAuthentication,getPendingPaymentThulirMember);
router.route("/getThulirMembersCountByStatus").post(authenticateUser(CONSTANT.VIEW_ACCESS),
  getThulirMembersCountByStatus);
router.route("/getThulirMembersDetailsByStatus").post(authenticateUser(CONSTANT.VIEW_ACCESS),
  getThulirMembersDetailsByStatus);
router.route("/updateThulirMemberStatus/").post(authenticateUser(CONSTANT.EDIT_ACCESS),
  UpdateThulirMemberStatus
)

module.exports = router;
