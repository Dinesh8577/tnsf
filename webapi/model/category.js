const mongoose = require("mongoose");
const validator = require("validator");
const CONSTANT = require("../utils/const");

const CategorySchema = new mongoose.Schema({
    categoryName: {
        type: String,
        trim: true,
        required: true,
        validate: {
            validator: async function(value) {
                const Model = this.constructor;
                const exists = await Model.findOne({
                    categoryName: new RegExp(`^${value}$`, 'i'),
                    tenantId: this.tenantId,
                    categoryType: this.categoryType,
                    isActive: true,
                    _id: { $ne: this._id }
                });
                return !exists;
            },
            message: CONSTANT.ALREADY_EXISTS, 
        }
    },
    categoryType: {
        type: String,
        trim: true,
        uppercase: true,
        required: true,
    },
    categoryId: {
        type: mongoose.Types.ObjectId,
        ref: CONSTANT.COLLECTION_CATEGORY,
        trim: true,
    },
    tenantId: {
        type: String,
        trim: true,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    createdAt: {
        type: Date,
        required: [true, CONSTANT.PLEASE_PROVIDE_CREATED_DATE],
        validate: {
            validator: validator.isDate,
            message: CONSTANT.PLEASE_PROVIDE_VALID_DATE,
        },
        default: Date.now(),
        immutable: true,
    },
    createdBy: {
        type: mongoose.Types.ObjectId,
        ref: CONSTANT.COLLECTION_USERS,
    },
    updatedAt: {
        type: Date,
        required: [true, CONSTANT.PLEASE_PROVIDE_UPDATED_DATE],
        validate: {
            validator: validator.isDate,
            message: CONSTANT.PLEASE_PROVIDE_VALID_DATE,
        },
        default: Date.now(),
    },
    updatedBy: {
        type: mongoose.Types.ObjectId,
        ref: CONSTANT.COLLECTION_USERS,
    },
});

// Keep the case-insensitive unique index as a backup
CategorySchema.index(
    { categoryName: 1, tenantId: 1, categoryType: 1, categoryId: 1 },
    { 
        unique: true, 
        partialFilterExpression: { isActive: true },
        collation: { locale: 'en', strength: 2 }
    }
);

module.exports = mongoose.model(
    CONSTANT.COLLECTION_CATEGORY,
    CategorySchema,
    CONSTANT.COLLECTION_CATEGORY
);