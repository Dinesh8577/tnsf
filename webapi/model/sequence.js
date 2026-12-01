const mongoose = require("mongoose")
const CONSTANT = require("../utils/const")

const SequenceSchema = new mongoose.Schema({
    id: { type: String, unique: true },
    seq: { type: Number, default: 0 }
})

module.exports = mongoose.model(
   CONSTANT.COLLECTION_SEQUENCE,
   SequenceSchema,
   CONSTANT.COLLECTION_SEQUENCE
)