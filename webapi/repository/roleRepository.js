const Role = require("../model/role");

const findOne = async (parameter) => {
  return await Role.findOne(parameter).collation({ locale: "en", strength: 2 });
};

const findAll = async (parameter) => {
  return await Role.find(parameter);
};

const createRole = async (RoleDetails) => {
  return await Role.create(RoleDetails);
};

const updateRole = async (id) => {
  return await Role.findOne(id);
};

const findOneAndUpdate = async (parameter) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }
  return await Role.findOneAndUpdate({ _id: parameter._id }, parameter, {
    new: true,
    runValidators: true,
  }).collation({ locale: "en", strength: 2 });
};

module.exports = { findOne, findAll, createRole, updateRole, findOneAndUpdate };
