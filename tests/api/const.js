// URLs of the API under test (`/api/v1/...` is routed to `/api/...` by tests/api/helpers/request.js).
const ACCOUNT_LOGIN_API = "/api/v1/account/login";
const ACCOUNT_FORGOT_PASSWORD_API = "/api/v1/account/forgot-password";
const ACCOUNT_VERIFY_TOKEN_API = "/api/v1/account/verify-reset-token";
const ACCOUNT_RESET_PASSWORD_API = "/api/v1/account/reset-password";

module.exports = { ACCOUNT_LOGIN_API, ACCOUNT_FORGOT_PASSWORD_API, ACCOUNT_VERIFY_TOKEN_API, ACCOUNT_RESET_PASSWORD_API };
