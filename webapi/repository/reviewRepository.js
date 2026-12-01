const review = require("../model/review");

const deleteReviewsForProductDeletion = async (parameter) => {
  return review
    .updateMany(
      { productId: parameter?.productId, tenantId: parameter?.tenantId },
      {
        $set: {
          isActive: false,
          updatedBy: parameter.userId,
          updatedAt: Date.now(),
        },
      },
      { runValidators: true },
    )
    .collation({ locale: "en", strength: 2 });
};

module.exports = { deleteReviewsForProductDeletion };
