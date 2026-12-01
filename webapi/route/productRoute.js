const express = require("express");
const router = express.Router();
const multer = require("multer");
const upload = multer();
const CONSTANT = require("../utils/const");
const {
  authenticateUser,
  authorizeUser,
} = require("../middleware/authentication.js");
const {
  createProduct,
  editProduct,
  deleteProduct,
  listProduct,
  filterProducts,
  createSubscriptionMode
} = require("../controller/productController.js");

/** Currently, the createProduct, editProduct, deleteProduct, and filterProducts APIs are not in use.
 * When using these APIs in the future, make sure to assign appropriate roles and update role access 
 * permissions accordingly
 */
router
  .route("/createProduct")
  .post(
    [
      authenticateUser(),
      authorizeUser(CONSTANT.SUPER_ADMIN_ROLE, CONSTANT.STATE_ADMIN_ROLE),
      upload.array("images"),
    ],
    createProduct
  );
router
  .route("/editProduct/:id")
  .put(
    [
      authenticateUser(),
      authorizeUser(CONSTANT.SUPER_ADMIN_ROLE, CONSTANT.STATE_ADMIN_ROLE),
      upload.array("images"),
    ],
    editProduct
  );
router
  .route("/deleteProduct/:id")
  .delete(
    [
      authenticateUser(),
      authorizeUser(CONSTANT.SUPER_ADMIN_ROLE, CONSTANT.STATE_ADMIN_ROLE),
    ],
    deleteProduct
  );
  router
    .route("/filterProducts")
    .post(
      authenticateUser(),
      filterProducts
  );

router
.route("/listProduct/")
  .get(authenticateUser(CONSTANT.VIEW_ACCESS),listProduct);
router.route("/createSubscriptionMode").post(authenticateUser([CONSTANT.CREATE_ACCESS ,CONSTANT.EDIT_ACCESS]),createSubscriptionMode);

module.exports = router;
