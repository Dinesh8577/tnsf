import { StatusCodes } from "http-status-codes";
import CONSTANT from "./const";
import infoLogger from "./logger";



const errorHandlerMiddleware = (err: any, req: any) => {
  let customError = {
    statusCode: err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
    msg: err.message || CONSTANT.SOMETHING_WENT_WRONG,
  };
  if (err.name === CONSTANT.VALIDATION_ERROR) {
    let field = Object.values<any>(err.errors)[0].path.replace(/_/g, " ");
    field = field.replace(" id", "");
    const message = Object.values<any>(err.errors)[0].message;
    if (
      (Object.values<any>(err.errors)[0].reason &&
        Object.values<any>(err.errors)[0].reason.code === CONSTANT.ERR_ASSERTION) ||
      Object.values<any>(err.errors)[0].kind == `ObjectId`
    ) {
      customError.msg = `${field} ${CONSTANT.HAS_VALID_INPUT}`;
    }
    if ([`regexp`, `required`].includes(Object.values<any>(err.errors)[0].kind)) {
      customError.msg = message;
    }
    if (
      [`minlength`, `maxlength`].includes(Object.values<any>(err.errors)[0].kind)
    ) {
      customError.msg = `${field} ${message
        .split(")")[1]
        .slice(0, message.split(")")[1].lastIndexOf("("))
        .trim()}`;
    }
    if (
      String(Object.values<any>(err.errors)[0].value).split(" ")[0].toLowerCase() ==
      "Invalid".toLowerCase()
    ) {
      customError.msg = String(Object.values<any>(err.errors)[0].value);
    }
    customError.statusCode = StatusCodes.FORBIDDEN;
  }
  if (err.code && err.code === 11000) {
    let field = Object.keys(err.keyValue)[0].replace(
      /([a-z])([A-Z])/g,
      "$1 $2"
    );
    field = field.replace(" id ", "");
    field = field.charAt(0).toUpperCase().concat(field.substring(1));
    (customError.msg = `${field} ${CONSTANT.ALREADY_EXISTS}`),
      (customError.statusCode = StatusCodes.BAD_REQUEST);
  }
  if (err.name === CONSTANT.CAST_ERROR) {
    let field = Object.values<any>(err)[4].replace(/_/g, " ");
    field = field.replace(" id ", "");
    customError.msg = `${CONSTANT.RECORD_NOT_FOUND}`;
    customError.statusCode = StatusCodes.NOT_FOUND;
    if (
      Object.values<any>(err)[5] &&
      Object.values<any>(err)[5].code === CONSTANT.ERR_ASSERTION
    ) {
      customError.msg = `${field} ${CONSTANT.HAS_VALID_INPUT}`;
      customError.statusCode = StatusCodes.UNPROCESSABLE_ENTITY;
    }
  }
  if (err.name === CONSTANT.JWT_ERROR) {
    customError.msg = err.message;
    customError.statusCode = StatusCodes.UNAUTHORIZED;
  }
  const resJson = {
    success: false,
    statusCode: customError.statusCode,
    errorMessage: customError.msg,
  };
  infoLogger.error(
    `${req.url} ${CONSTANT.SUCCESS} ${resJson.success} ${CONSTANT.MESSAGE} ${
      resJson.errorMessage
    } ${req.user?._id ? CONSTANT.USERID + req.user._id : ""}`
  );
  return resJson;
};

export { errorHandlerMiddleware };