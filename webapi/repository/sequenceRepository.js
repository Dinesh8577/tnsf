const Sequence = require("../model/sequence");

const findOne = async (parameter) => {
  return await Sequence.findOne(parameter);
};

const create = async (sequenceData) => {
  return await Sequence.create(sequenceData);
};

const updateOne = async (filter, update) => {
  return await Sequence.updateOne(filter, update);
};

const findOneAndUpdate = async (filter, update, options = {}) => {
  const defaultOptions = {
    new: true,
    upsert: true,
    runValidators: true,
  };
  return await Sequence.findOneAndUpdate(filter, update, { ...defaultOptions, ...options });
};

const getNextSequence = async (sequenceId) => {
  try {
    const sequence = await Sequence.findOneAndUpdate(
      { id: sequenceId },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    return sequence.seq;
  } catch (error) {
    throw new Error(`Error getting next sequence for ${sequenceId}: ${error.message}`);
  }
};

module.exports = {
  findOne,
  create,
  updateOne,
  findOneAndUpdate,
  getNextSequence
};