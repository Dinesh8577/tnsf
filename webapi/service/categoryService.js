const validationMiddleware = require("../middleware/validator");
const {
  createCategorySchema, updateCategorySchema
} = require("../schemas/categorySchema");
const customError = require("../config/errors/index");
const categoryRepository = require("../repository/categoryRepository");
const CONSTANT = require("../utils/const");
const { createCategoryDetails } = require("../utils/helperMethods");

const createCategory = async (createParameter, user) => {
  const error = validationMiddleware(createCategorySchema, createParameter);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  if (user?.roleId?.tenantId !== createParameter.tenantId) {
    throw new customError.UnprocessibleEntity(CONSTANT.INVALID_TENANT);
  }

  if (createParameter.categoryId) {
    const parentCategory = await categoryRepository.findOne({ _id: createParameter.categoryId, tenantId: createParameter.tenantId });
    if (!parentCategory) {
      throw new customError.NotFoundError(`Category ${CONSTANT.RECORD_DOES_NOT_FOUND}`);
    }
  }
  const category = await categoryRepository.createCategory(createParameter);
  category.createdBy = user.userId?._id;
  category.updatedBy = user.userId?._id;
  category.createdAt = Date.now();
  category.updatedAt = Date.now();
  await category.save();

  return createCategoryDetails(category);
}

const viewCategory = async (query, user) => {
  const { tenantId, id } = query
  const category = await categoryRepository.findOne({ _id: id });
  if (!category) {
    throw new customError.NotFoundError(`Category ${CONSTANT.RECORD_DOES_NOT_FOUND}`);
  }
  if (user?.roleId?.tenantId != tenantId) {
    throw new customError.UnprocessibleEntity(CONSTANT.CANT_VIEW_CATEGORY);
  }
  return category;
};

const updateCategory = async (query, user, body) => {
  const { tenantId, id } = query
  const { _id, ...updateParameter } = body; // eslint-disable-line no-unused-vars
  const error = validationMiddleware(updateCategorySchema, updateParameter);
  if (error) {
    throw new customError.BadRequestError(error);
  }
  const category = await categoryRepository.findOne({
    _id: id,
    tenantId: tenantId,
    isActive: true,
  });
  if (!category) {
    throw new customError.NotFoundError(`Category ${CONSTANT.RECORD_DOES_NOT_FOUND}`);
  }
  if (body.categoryId) {
    const mainCategory = await categoryRepository.findOne({
      _id: body.categoryId,
      tenantId: tenantId,
      isActive: true,
    });
    if (!mainCategory) {
      throw new customError.NotFoundError(`Main Category ${CONSTANT.RECORD_DOES_NOT_FOUND}`);
    }
    category.categoryId = body.categoryId
  }
  if (
    user?.roleId?.tenantId != tenantId
  ) {
    throw new customError.UnprocessibleEntity(CONSTANT.CANT_VIEW_CATEGORY);
  }
  category.categoryName = body.categoryName;
  category.categoryType = body.categoryType;
  category.updatedBy = user.userId?._id;
  category.updatedAt = Date.now();
  await category.save();
  return createCategoryDetails(category);
};

const deleteCategory = async (query, user) => {
  const { tenantId, id } = query;
  const category = await categoryRepository.categoryWithTable(id);
  if (!category) {
    throw new customError.NotFoundError(`Category ${CONSTANT.RECORD_DOES_NOT_FOUND}`);
  }

  if (user?.roleId?.tenantId != tenantId) {
    throw new customError.UnprocessibleEntity(CONSTANT.INVALID_TENANT);
  }

  if (category?.categoryData.length !== 0) {
    throw new customError.UnprocessibleEntity(CONSTANT.CATEGORY_ASSOCIATED_WITH_OTHERS);
  }
  if (category?.productData.length !== 0) {
    throw new customError.UnprocessibleEntity(CONSTANT.CATEGORY_ASSOCIATED_WITH_PRODUCTS);
  }
  const parameter = {
    _id: id,
    isActive: false,
    updatedBy: user.userId?.id,
    updatedAt: new Date(),
  };
  await categoryRepository.findOneAndUpdate(parameter);

  return createCategoryDetails(category)
};

const listCategory = async (user, query) => {
  if(!query.categoryType){
    throw new customError.UnprocessibleEntity(CONSTANT.PLEASE_PROVIDE_CATEGORY_TYPE);
  }
  const categories = await categoryRepository.findAll({tenantId:user?.userId?.tenantId?.tenantId,categoryType:query.categoryType});
  if (!categories || categories.length === 0) {
    throw new customError.NotFoundError(`Category ${CONSTANT.RECORD_DOES_NOT_FOUND}`);
  }
  const result = categories.map((value) => createCategoryDetails(value));
  return result;
};

module.exports = {
  createCategory,
  viewCategory,
  updateCategory,
  deleteCategory,
  listCategory
};