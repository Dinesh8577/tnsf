const UserAddress = require("../model/userAddress");

const findOne = async (parameter) => {
  return await UserAddress.findOne(parameter).collation({
    locale: "en",
    strength: 2,
  });
};

const findAll = async (parameter) => {
  return await UserAddress.findOne(parameter);
};

const createUserAddress = async (UserAddressDetails) => {
  return await UserAddress.create(UserAddressDetails);
};

const updateUserAddress = async (id) => {
  return await UserAddress.findOne(id);
};

const findOneAndUpdate = async (parameter) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }
  return await UserAddress.findOneAndUpdate({ _id: parameter._id }, parameter, {
    new: true,
    runValidators: true,
  }).collation({ locale: "en", strength: 2 });
};

module.exports = {
  findOne,
  findAll,
  createUserAddress,
  updateUserAddress,
  findOneAndUpdate,
};
