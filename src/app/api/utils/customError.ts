import { StatusCodes } from "http-status-codes";
import { ApiError } from "../middleware/errorHandler";

/** Domain errors thrown by services; each carries the HTTP status the API answers with. */
export class CustomApiError extends ApiError {
  constructor(message: string, statusCode: number = StatusCodes.INTERNAL_SERVER_ERROR) {
    super(message, statusCode);
  }
}

export class BadRequestError extends CustomApiError {
  constructor(message: string) {
    super(message, StatusCodes.BAD_REQUEST);
  }
}

export class UnauthenticatedError extends CustomApiError {
  constructor(message: string) {
    super(message, StatusCodes.UNAUTHORIZED);
  }
}

export class ForbiddenError extends CustomApiError {
  constructor(message: string) {
    super(message, StatusCodes.FORBIDDEN);
  }
}

export class NotFoundError extends CustomApiError {
  constructor(message: string) {
    super(message, StatusCodes.NOT_FOUND);
  }
}

export class UnprocessibleEntity extends CustomApiError {
  constructor(message: string) {
    super(message, StatusCodes.UNPROCESSABLE_ENTITY);
  }
}

export class UserLockedError extends CustomApiError {
  constructor(message: string) {
    super(message, StatusCodes.LOCKED);
  }
}

