const express = require("express");
const router = express.Router();
const {defaultAuthentication } = require('../middleware/authentication.js')
const {createMembership,memberShipList,updateMemberShipPaymentStatus,getPendingPaymentMemberships,getMembershipsCountsByDistrict,getMembershipsListWithFilterType, updateMembershipStatus} = require('../controller/membershipController.js');
const CONSTANT = require("../utils/const");
const {
  authenticateUser,
} = require("../middleware/authentication.js");


router.route("/createMembership").post(defaultAuthentication,createMembership);
router.route("/updateMemberShipPaymentStatus/:id").put(defaultAuthentication,updateMemberShipPaymentStatus);
router.route("/getPendingPaymentMembership").get(defaultAuthentication,getPendingPaymentMemberships);

router
.route("/membershipList")
.post(
  authenticateUser(CONSTANT.VIEW_ACCESS),
  memberShipList
);
router
  .route("/getMembershipCountWithDistrict")
  .post(
    authenticateUser(CONSTANT.VIEW_ACCESS),
    getMembershipsCountsByDistrict
  );

router
  .route("/getMembershipListWithFilterType")
  .post(
    authenticateUser(CONSTANT.VIEW_ACCESS),
    getMembershipsListWithFilterType
  );

router.route("/updateMembershipStatus/:id").put(authenticateUser(CONSTANT.EDIT_ACCESS)
  ,updateMembershipStatus);

module.exports = router;