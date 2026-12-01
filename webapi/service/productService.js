const validationMiddleware = require("../middleware/validator");
const {
  createProductSchema,
  updateProductSchema,
  createTestProductSchema,
  updateTestProductSchema,
} = require("../schemas/productSchema");
const customError = require("../config/errors/index");
const CONSTANT = require("../utils/const");
const categoryRepository = require("../repository/categoryRepository");
const stateRepository = require("../repository/stateRepository");
const productRepository = require("../repository/productRepository");
const reviewRepository = require("../repository/reviewRepository");
const productImageRepository = require("../repository/productImageRepository");
const tenantRepository = require("../repository/tenantRepository");

const createProduct = async (productImages, productParameter, user) => {
  if (
    user?.userId?.tenantId?.tenantId.toLowerCase() !==
    productParameter?.tenantId.toLowerCase()
  ) {
    throw new customError.BadRequestError(
      `${CONSTANT.CREATE_PRODUCT_ONLY_FOR_YOUR_TENANT}`
    );
  }
  const testCategory = await categoryRepository.findOne({
    _id: productParameter.type,
    isActive: true,
    tenantId: productParameter?.tenantId,
    categoryType: CONSTANT.PRODUCT_TYPE,
  });
  if (!testCategory) {
    throw new customError.NotFoundError(
      `The category ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  let error;
  if (
    testCategory?.categoryName.toLowerCase() == CONSTANT.TEST_TYPE.toLowerCase()
  ) {
    error = validationMiddleware(createTestProductSchema, productParameter);
    productParameter.stockQuantity = 1;
  } else {
    error = validationMiddleware(createProductSchema, productParameter);
  }
  if (error) {
    throw new customError.BadRequestError(error);
  }
  if (
    !productImages ||
    productImages?.length == 0 ||
    productImages?.length > Number(process.env.PRODUCT_IMAGES_COUNT)
  ) {
    throw new customError.BadRequestError(
      `${CONSTANT.PRODUCT_IMAGE_UPLOAD_LIMIT}`
    );
  }
  if (productImages && productImages?.length != 0) {
    for (let i = 0; i < productImages.length; i++) {
      if (
        !JSON.parse(process.env.IMAGE_FORMATS).includes(
          productImages[i].mimetype
        )
      ) {
        throw new customError.BadRequestError(
          `${CONSTANT.IMAGES_UPLOAD_TYPE_ERROR}`
        );
      }
      if (productImages[i].size > Number(process.env.PRODUCT_IMAGE_SIZE)) {
        throw new customError.BadRequestError(
          `${CONSTANT.IMAGES_UPLOAD_SIZE_LIMIT_EXCEED}`
        );
      }
    }
  }
  const category = await categoryRepository.findOne({
    _id: productParameter.categoryId,
    tenantId: productParameter.tenantId,
    isActive: true,
    categoryType: CONSTANT.GENRE,
    categoryId: productParameter.type,
  });
  if (!category) {
    throw new customError.NotFoundError(
      `The category genre ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  const state = await stateRepository.findOne({
    _id: productParameter.stateId,
    tenantId: productParameter.tenantId,
    isActive: true,
  });
  if (!state) {
    throw new customError.NotFoundError(
      `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  let productDetails = { ...productParameter };
  productDetails.createdAt = Date.now();
  productDetails.createdBy = user.userId._id;
  productDetails.updatedBy = user.userId._id;
  productDetails.updatedAt = Date.now();
  if (productDetails?.publishedDate) {
    productDetails.publishedDate = new Date(
      productParameter.publishedDate
    ).toUTCString();
  }
  const product = await productRepository.createProduct(productDetails);
  const createProductImages = productImages.map((image) => ({
    ...image,
    productId: product._id,
  }));
  await productImageRepository.insertMany(
    createProductImages
  );
  return product;
};

const editProduct = async (id, productImages, productParameter, user) => {
  if (productParameter?.recoveredImagesId) {
    productParameter.recoveredImagesId = JSON.parse(
      productParameter.recoveredImagesId
    );
  }
  if (productParameter?.removedImagesId) {
    productParameter.removedImagesId = JSON.parse(
      productParameter.removedImagesId
    );
  }
  if (
    user?.userId?.tenantId?.tenantId.toLowerCase() !==
    productParameter?.tenantId.toLowerCase()
  ) {
    throw new customError.BadRequestError(
      `${CONSTANT.UPDATE_PRODUCT_ONLY_FOR_YOUR_TENANT}`
    );
  }
  const testCategory = await categoryRepository.findOne({
    _id: productParameter.type,
    isActive: true,
    tenantId: productParameter?.tenantId,
    categoryType: CONSTANT.PRODUCT_TYPE,
  });
  if (!testCategory) {
    throw new customError.NotFoundError(
      `The category ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  let error;
  if (
    testCategory?.categoryName.toLowerCase() == CONSTANT.TEST_TYPE.toLowerCase()
  ) {
    error = validationMiddleware(updateTestProductSchema, productParameter);
    productParameter.stockQuantity = 1;
  } else {
    error = validationMiddleware(updateProductSchema, productParameter);
  }
  if (error) {
    throw new customError.BadRequestError(error);
  }
  const recoveredImagesSet = new Set(productParameter.recoveredImagesId || []);
  const hasDuplicates = (productParameter.removedImagesId || []).some((id) =>
    recoveredImagesSet.has(id)
  );
  if (hasDuplicates) {
    throw new customError.BadRequestError(
      CONSTANT.INVALID_IMAGES_ID_FOR_PRODUCT
    );
  }
  const totalManagedImages =
    (productParameter.removedImagesId?.length || 0) +
    (productParameter.recoveredImagesId?.length || 0);
  if (totalManagedImages > 5) {
    throw new customError.BadRequestError(
      `${CONSTANT.INVALID_IMAGES_ID_FOR_PRODUCT}`
    );
  }
  if (
    productImages?.length >
    Number(process.env.PRODUCT_IMAGES_COUNT) -
      productParameter.recoveredImagesId?.length
  ) {
    throw new customError.BadRequestError(
      Number(process.env.PRODUCT_IMAGES_COUNT) -
        productParameter.recoveredImagesId?.length ==
      0
        ? CONSTANT.CANNOT_UPLOAD_PRODUCT_IMAGES
        : `You can only upload ${
            Number(process.env.PRODUCT_IMAGES_COUNT) -
            productParameter.recoveredImagesId?.length
          } new images`
    );
  }
  if (productImages && productImages?.length != 0) {
    for (let i = 0; i < productImages.length; i++) {
      if (
        !JSON.parse(process.env.IMAGE_FORMATS).includes(
          productImages[i].mimetype
        )
      ) {
        throw new customError.BadRequestError(
          `${CONSTANT.IMAGES_UPLOAD_TYPE_ERROR}`
        );
      }
      if (productImages[i].size > Number(process.env.PRODUCT_IMAGE_SIZE)) {
        throw new customError.BadRequestError(
          `${CONSTANT.IMAGES_UPLOAD_SIZE_LIMIT_EXCEED}`
        );
      }
    }
  }
  const checkProduct = await productRepository.findProductWithImagesId({
    _id: id?.id,
    tenantId: user?.userId?.tenantId?.tenantId,
    isActive: true,
  });
  if (!checkProduct) {
    throw new customError.NotFoundError(
      `The product ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  const category = await categoryRepository.findOne({
    _id: productParameter.categoryId,
    tenantId: productParameter.tenantId,
    isActive: true,
    categoryType: CONSTANT.GENRE,
    categoryId: productParameter.type,
  });
  if (!category) {
    throw new customError.NotFoundError(
      `The category genre ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  const state = await stateRepository.findOne({
    _id: productParameter.stateId,
    tenantId: productParameter.tenantId,
    isActive: true,
  });
  if (!state) {
    throw new customError.NotFoundError(
      `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  const { recoveredImagesId, removedImagesId, ...updateProductParameters } =
    productParameter;
  let updateProduct = { ...updateProductParameters };
  updateProduct.updatedBy = user.userId._id;
  updateProduct.updatedAt = Date.now();
  if (updateProduct?.publishedDate) {
    updateProduct.publishedDate = new Date(
      updateProduct.publishedDate
    ).toUTCString();
  }
  const removedValid = removedImagesId?.every((id) =>
    checkProduct.imageIds.map((imageId) => imageId.toString()).includes(id)
  );
  const recoveredValid = recoveredImagesId?.every((id) =>
    checkProduct.imageIds.map((imageId) => imageId.toString()).includes(id)
  );
  if (!removedValid || !recoveredValid) {
    throw new customError.BadRequestError(
      `${CONSTANT.INVALID_IMAGES_ID_FOR_PRODUCT}`
    );
  }
  const allValidImages = new Set([
    ...(recoveredImagesId || []),
    ...(removedImagesId || []),
  ]);
  const invalidImages = checkProduct.imageIds.some(
    (id) => !allValidImages.has(id.toString())
  );
  if (invalidImages) {
    throw new customError.BadRequestError(
      `${CONSTANT.INVALID_IMAGES_ID_FOR_PRODUCT}`
    );
  }
  const fieldsToRemove = CONSTANT.REMOVE_FIELDS_FOR_TEST_PRODUCT;
  const updateQuery = {
    $set: updateProduct,
  };
  const unsetFields = {};
  fieldsToRemove.forEach((field) => {
    if (!updateProduct.hasOwnProperty(field)) {
      unsetFields[field] = 1;
    }
  });
  if (Object.keys(unsetFields).length > 0) {
    updateQuery.$unset = unsetFields;
  }
  const product = await productRepository.findOneAndUpdate({
    _id: id?.id,
    ...updateQuery,
  });
  if (removedImagesId.length != 0) {
      await productImageRepository.deleteMany(
      removedImagesId
    );
  }
  if (productImages.length != 0) {
    const updateProductImages = productImages.map((image) => ({
      ...image,
      productId: product._id,
    }));
     await productImageRepository.insertMany(
      updateProductImages
    );
  }
  return product;
};

const deleteProduct = async (id, user) => {
  const checkProduct =
    await productRepository.findOneWithDetailsOfOrderCartOrderItem({
      _id: id?.id,
      tenantId: user?.userId?.tenantId?.tenantId,
      isActive: true,
    });
  if (checkProduct.length == 0) {
    throw new customError.NotFoundError(
      `The ${CONSTANT.PRODUCT} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  if (checkProduct[0]?.orderDetails.length !== 0) {
    throw new customError.BadRequestError(
      CONSTANT.COULD_NOT_DELETE_PRODUCT_BECAUSE_OF_ORDERS
    );
  }
  if (checkProduct[0]?.orderItemDetails.length !== 0) {
    throw new customError.BadRequestError(
      CONSTANT.COULD_NOT_DELETE_PRODUCT_BECAUSE_OF_ORDER_ITEMS
    );
  }
  if (checkProduct[0]?.cartItems.length !== 0) {
    throw new customError.BadRequestError(
      CONSTANT.COULD_NOT_DELETE_PRODUCT_BECAUSE_OF_CARTS
    );
  }
  const reviewsIds = checkProduct.flatMap((product) =>
    product.reviews.map((review) => review._id)
  );
  const reviews = await reviewRepository.deleteReviewsForProductDeletion({
    productId: id?.id,
    tenantId: user.userId?.tenantId?.tenantId,
    userId: user?.userId?._id,
  });
  if (reviewsIds.length !== reviews.modifiedCount) {
    throw new customError.ForbiddenError(
      CONSTANT.PRODUCT_ASSOCIATED_REVIEWS_DELETION_FAILED
    );
  }
  const product = await productRepository.findOneAndUpdate({
    _id: id?.id,
    isActive: false,
    updatedBy: user?.userId?._id,
    updatedAt: Date.now(),
  });
  return product;
};

const listProduct=async(user,query)=>{
  let parameter ={
    tenantId : user.userId?.tenantId?.tenantId,
    isActive:true
  }
  if (query.categoryId) {
    parameter.categoryId = query.categoryId;
    }
  const products = await productRepository.findAllWithProduct(parameter);
  if(!products){
    throw new customError.NotFoundError(`Product ${CONSTANT.RECORD_DOES_NOT_FOUND}`);
  }
  return products;
}

const filterProducts = async (filterParameters, user) => {
  const { page, limit, ...options } = filterParameters;
  if (Number(page) <= 0 || Number(limit) <= 0) {
    throw new customError.BadRequestError(CONSTANT.INVALID_PAYLOAD);
  }
  const pageNo = Number(page) || 1;
  const pageLimit = Number(limit) || 1;
  const skip = (pageNo - 1) * pageLimit;
  if (!options?.stateId) {
    throw new customError.BadRequestError(CONSTANT.PLEASE_PROVIDE_STATE_ID);
  }
  let filterOptions = {
    tenantId: user?.userId?.tenantId.tenantId,
    isAvailable: true,
    isActive: true,
    ...options,
  };
  const state = await stateRepository.findOne({
    _id: filterOptions.stateId,
    tenantId: filterOptions.tenantId,
    isActive: true,
  });
  if (
    state?.tenantId.toLowerCase() !=
    user?.userId?.tenantId?.tenantId.toLowerCase()
  ) {
    throw new customError.BadRequestError(
      `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU}`
    );
  }
  const products = await productRepository.findProductsWithPagination(
    pageLimit,
    skip,
    filterOptions
  );
  return products;
};

const createSubscriptionMode = async(user,parameter)=>{

  const {title, description, price,categoryId,tenantId,id} = parameter;
  
  if (!title || !description || !price || !categoryId || !tenantId ) {
    throw new customError.BadRequestError(
      `${CONSTANT.INVALID_PAYLOAD}`
    );
  }
  
  const checkTenant = await tenantRepository.findOne({tenantId: tenantId});
  if (!checkTenant) {
    throw new customError.NotFoundError(
      `The ${CONSTANT.TENANT} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  const category = await categoryRepository.findOne({
    _id: categoryId,
    tenantId: tenantId,
    isActive: true,
  });
  if (!category) {
    throw new customError.NotFoundError(
      `The ${CONSTANT.CATEGORY} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  }
  if (
    user?.userId?.tenantId?.tenantId.toLowerCase() !==
    parameter?.tenantId.toLowerCase()) {
    throw new customError.BadRequestError(
      `${CONSTANT.CREATE_PRODUCT_ONLY_FOR_YOUR_TENANT}`
    );
  }
  if(!id){    
    return await productRepository.createProduct(parameter);
  }else{
    parameter.updatedBy = user.userId._id;
    parameter.updatedAt = Date.now();
    delete parameter.id;
    return await productRepository.findOneAndUpdate({_id:id,...parameter});
  }
}

module.exports = {
  createProduct,
  editProduct,
  deleteProduct,
  listProduct,
  filterProducts,
  createSubscriptionMode,
};
