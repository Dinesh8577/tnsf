const subscriber = require("../model/subscriber");

const findOne = async (parameter) => {
  return await subscriber
    .findOne(parameter)
    .collation({ locale: "en", strength: 2 });
};

const findAll = async (parameter) => {
  return await subscriber.findOne(parameter);
};

const createUserAddress = async (UserAddressDetails) => {
  return await subscriber.create(UserAddressDetails);
};

const updateUserAddress = async (id) => {
  return await subscriber.findOne(id);
};

const findOneAndUpdate = async (parameter) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }
  return await subscriber
    .findOneAndUpdate({ _id: parameter._id }, parameter, {
      new: true,
      runValidators: true,
    })
    .collation({ locale: "en", strength: 2 });
};

const create = async (parameter) => {
  return await subscriber.create(parameter);
}

module.exports = {
  findOne,
  findAll,
  createUserAddress,
  updateUserAddress,
  findOneAndUpdate,
  create
};