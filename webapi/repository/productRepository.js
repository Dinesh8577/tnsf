const Product = require("../model/product");
const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;
const CONSTANT = require("../utils/const");
const customError = require("../config/errors/index");
const product = require("../model/product");
const category = require("../model/category");

const createProduct = async (product) => {
  return await Product.create(product);
};

const findOne = async (parameter) => {
  return await Product.findOne(parameter).collation({
    locale: "en",
    strength: 2,
  });
};

const findOneAndUpdate = async (parameter) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }
  return await Product.findOneAndUpdate({ _id: parameter._id }, parameter, {
    new: true,
    runValidators: true,
  }).collation({ locale: "en", strength: 2 });
};

const findOneWithDetailsOfOrderCartOrderItem = async (parameter) => {
  if (!ObjectId.isValid(parameter._id)) {
    throw new customError.UnprocessibleEntity(CONSTANT.INVALID_PRODUCT_ID);
  }
  parameter._id = new ObjectId(parameter._id);
  const result = await Product.aggregate([
    {
      $match: parameter,
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_CART,
        let: { productId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$productId", "$$productId"] },
                  { $eq: ["$isActive", true] },
                ],
              },
            },
          },
        ],
        as: "cartItems",
      },
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_ORDER,
        let: { productId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$productId", "$$productId"] },
                  { $eq: ["$isActive", true] },
                ],
              },
            },
          },
        ],
        as: "orderDetails",
      },
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_ORDER_ITEM,
        let: { productId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$productId", "$$productId"] },
                  { $eq: ["$isActive", true] },
                ],
              },
            },
          },
        ],
        as: "orderItemDetails",
      },
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_REVIEW,
        let: { productId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$productId", "$$productId"] },
                  { $eq: ["$isActive", true] },
                ],
              },
            },
          },
        ],
        as: "reviews",
      },
    },
    {
      $project: {
        _id: 1,
        title: 1,
        categoryId: 1,
        stateId: 1,
        tenantId: 1,
        cartItems: 1,
        orderDetails: 1,
        orderItemDetails: 1,
        reviews: 1,
      },
    },
  ]).collation({ locale: "en", strength: 2 });
  return result;
};

const findProductWithImagesId = async (parameter) => {
  if (!ObjectId.isValid(parameter._id)) {
    throw new customError.UnprocessibleEntity(CONSTANT.INVALID_PRODUCT_ID);
  }
  parameter._id = new ObjectId(parameter._id);
  const result = await product.aggregate([
    {
      $match: parameter,
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_PRODUCT_IMAGE,
        localField: "_id",
        foreignField: "productId",
        as: "images",
      },
    },
    {
      $project: {
        title: 1,
        description: 1,
        price: 1,
        stockQuantity: 1,
        language: 1,
        type: 1,
        subFrequency: 1,
        isAvailable: 1,
        ageGroup: 1,
        categoryId: 1,
        isbn: 1,
        author: 1,
        publisher: 1,
        publishedDate: 1,
        stateId: 1,
        tenantId: 1,
        isActive: 1,
        createdAt: 1,
        createdBy: 1,
        updatedAt: 1,
        updatedBy: 1,
        imageIds: { $map: { input: "$images", as: "img", in: "$$img._id" } },
      },
    },
  ]);
  return result.length > 0 ? result[0] : null;
};

const findAllWithProduct = async (parameter) => {
  const filter = parameter.categoryId
    ? { ...parameter, categoryId: new ObjectId(parameter?.categoryId) }
    : { ...parameter };
  const filterQuery = [
    { $match: filter },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_CATEGORY,
        localField: "categoryId",
        foreignField: "_id",
        as: "category",
      },
    },
    {
      $unwind: "$category",
    },
    {
      $project: {
        _id: 1,
        title: 1,
        categoryId: 1,
        type: 1,
        description: 1,
        price: 1,
        categoryName: "$category.categoryName",
      },
    },
  ];
  const result = await product.aggregate(filterQuery);
  return result;
};

const productWithAllDetails = async (parameter) => {
  return await Product.findOne(parameter)
    .collation({
      locale: "en",
      strength: 2,
    })
    .populate({
      path: "categoryId",
      model: category,
    });
};
const findProductsWithPagination = async (pageLimit, skip, filterOptions) => {
  if (filterOptions?.stateId) {
    if (!ObjectId.isValid(filterOptions?.stateId)) {
      throw new customError.UnprocessibleEntity(CONSTANT.INVALID_STATE_ID);
    }
    filterOptions.stateId = new ObjectId(filterOptions?.stateId);
  }
  if (filterOptions?.type) {
    if (!ObjectId.isValid(filterOptions?.type)) {
      throw new customError.UnprocessibleEntity(CONSTANT.INVALID_TYPE);
    }
    filterOptions.type = new ObjectId(filterOptions?.type);
  }
  if (filterOptions?.categoryId) {
    if (!ObjectId.isValid(filterOptions?.categoryId)) {
      throw new customError.UnprocessibleEntity(CONSTANT.INVALID_CATEGORY_ID);
    }
    filterOptions.categoryId = new ObjectId(filterOptions?.categoryId);
  }
  const result = await product
    .aggregate([
      {
        $match: filterOptions,
      },
      {
        $lookup: {
          from: CONSTANT.COLLECTION_PRODUCT_IMAGE,
          localField: "_id",
          foreignField: "productId",
          as: "images",
        },
      },
      { $skip: skip },
      { $limit: pageLimit },
      {
        $project: {
          title: 1,
          description: 1,
          price: 1,
          stockQuantity: 1,
          language: 1,
          type: 1,
          subFrequency: 1,
          isAvailable: 1,
          ageGroup: 1,
          categoryId: 1,
          isbn: 1,
          author: 1,
          publisher: 1,
          publishedDate: 1,
          stateId: 1,
          tenantId: 1,
          isActive: 1,
          createdAt: 1,
          createdBy: 1,
          updatedAt: 1,
          updatedBy: 1,
          images: { $map: { input: "$images", as: "img", in: "$$img" } },
        },
      },
    ])
    .collation({ locale: "en", strength: 2 });
  return result;
};

const productWithAllDetailsForBulk = async (parameter) => {
  return await Product.aggregate([
    {
      $match: parameter,
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_CATEGORY,
        localField: "categoryId",
        foreignField: "_id",
        as: "categoryDetails",
      },
    },
    {
      $unwind: {
        path: "$categoryDetails",
        preserveNullAndEmptyArrays: true,
      },
    },
  ]).collation({ locale: "en", strength: 2 });
};

module.exports = {
  createProduct,
  findOne,
  findOneAndUpdate,
  findOneWithDetailsOfOrderCartOrderItem,
  findProductWithImagesId,
  findAllWithProduct,
  productWithAllDetails,
  findProductsWithPagination,
  productWithAllDetailsForBulk,
};
