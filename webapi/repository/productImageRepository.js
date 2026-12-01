const productImage = require("../model/productImage");

const insertMany = async (parameter) => {
  return productImage.insertMany(parameter);
};

const deleteMany = async (parameter) => {
  return productImage.deleteMany({
    _id: { $in: parameter },
  });
};

module.exports = { insertMany, deleteMany };
