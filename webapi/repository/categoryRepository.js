const Category = require("../model/category");
const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;

const findOne = async (parameter) => {
  return await Category.findOne(parameter).collation({
    locale: "en",
    strength: 2,
  });
};
/**
 * find all categories
 * @param {object} categoryDetails 
 * @returns {array} created category
 */
const findAll = async (parameter) => {
  return await Category.find(parameter).collation({
    locale: "en",
    strength: 2,
  });
};
/**
 * @param {object} categoryDetails 
 * @returns {array} created category
 */
const createCategory = async (categoryDetails) => {
  return await Category.create(categoryDetails);
};

const findOneAndUpdate = async (parameter) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }
  return await Category.findOneAndUpdate({ _id: parameter._id }, parameter, {
    new: true,
    runValidators: true,
  }).collation({ locale: "en", strength: 2 });
};

/**
 * @param {string} id - Category ID
 * @returns {object} - Category with related categories and products
 */
const categoryWithTable = async (id) => {
  const result = await Category.aggregate([
    {
      $match: {
        _id: new ObjectId(id),
        isActive: true,
      },
    },
    {
      $lookup: {
        from: "category",
        let: { categoryId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$categoryId", "$$categoryId"] },
                  { $eq: ["$isActive", true] },
                ],
              },
            },
          },
        ],
        as: "categoryData",
      },
    },
    {
      $lookup: {
        from: "product",
        let: { categoryId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$categoryId", "$$categoryId"] },
                  { $eq: ["$isActive", true] },
                ],
              },
            },
          },
        ],
        as: "productData",
      },
    },
  ]);
  return result[0];
};

module.exports = {
  findOne,
  findAll,
  createCategory,
  findOneAndUpdate,
  categoryWithTable,
};
