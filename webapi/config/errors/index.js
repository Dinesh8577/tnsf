const CustomApiError = require("./customApi");
const BadRequestError = require("./badRequest");
const UnauthenticatedError = require("./unauthenticated");
const UnprocessibleEntity = require("./unprocessibleEntity");
const NotFoundError = require("./notFound");
const ForbiddenError = require("./forbiddenError");
const UserLockedError = require("./userLockedError");
const MultiStatusError = require("./multiStatusError");

module.exports = {
  CustomApiError,
  BadRequestError,
  UnauthenticatedError,
  NotFoundError,
  UnprocessibleEntity,
  ForbiddenError,
  UserLockedError,
  MultiStatusError,
};
