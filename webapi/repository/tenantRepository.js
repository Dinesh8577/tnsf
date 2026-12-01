const Tenant = require("../model/tenant");

const findOne = async (parameter) => {
  return await Tenant.findOne(parameter).collation({
    locale: "en",
    strength: 2,
  });
};

const findAll = async (parameter) => {
  return await Tenant.findOne(parameter);
};

const createTenant = async (TenantDetails) => {
  return await Tenant.create(TenantDetails);
};

const updateTenant = async (id) => {
  return await Tenant.findOne(id);
};

const findOneAndUpdate = async (parameter) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }
  return await Tenant.findOneAndUpdate({ _id: parameter._id }, parameter, {
    new: true,
    runValidators: true,
  }).collation({ locale: "en", strength: 2 });
};

module.exports = {
  findOne,
  findAll,
  createTenant,
  updateTenant,
  findOneAndUpdate,
};
