const Country = require('../model/country')
const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;

const findOne = async (parameter)=>{
    return await Country.findOne(parameter).collation({ locale: "en", strength: 2 })
}

const findAll = async (parameter)=>{
    return await Country.find(parameter)
}

const createCountry = async(CountryDetails)=>{
    return await Country.create(CountryDetails)
}

const updateCountry = async(id)=>{
    return await Country.findOne(id)
}

const findOneAndUpdate = async(parameter)=>{
    for (let key in parameter) {
        if (parameter[key] === undefined) {
          delete parameter[key];
        }
      }
      return await Country
        .findOneAndUpdate({ _id: parameter._id }, parameter, {
          new: true,
          runValidators: true,
        })
        .collation({ locale: "en", strength: 2 });
}

const countryWithState = async (id) => {
  const result = await Country.aggregate([
    {
      $match: {
        _id:new ObjectId(id),
        isActive:true
      },
    },
    {
      $lookup: {
        from: 'state',
        let: { countryId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ["$countryId", "$$countryId"] },
                  { $eq: ["$isActive", true] },
                ],
              },
            },
          },
        ],
        as: "states",
      },
    },
  ]);
  return result[0];
};


module.exports = {findOne,findAll,createCountry,updateCountry,findOneAndUpdate,countryWithState}