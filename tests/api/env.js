// Safe, throwaway configuration for the API tests. Real values are only used when explicitly provided.
const defaults = {
  LOGIN_TOKEN_SECRET: "test-login-secret-0123456789abcdef0123456789abcdef",
  JWT_LIFETIME: "1d",
  RESET_PASSWORD_TOKEN_SIGNATURE: "test-reset-secret",
  RESET_PASSWORD_TOKEN_EXPIRATION: "1h",
  BLOCK_LIST_COUNT: "3",
  RAZORPAY_KEY_ID: "rzp_test_dummy",
  RAZORPAY_KEY_SECRET: "dummy",
  RAZORPAY_WEB_HOOK: "dummy",
  MOBILE_APP_TOKEN: "test-mobile-app-token",
  NODE_ENV: "test",
};
for (const [k, v] of Object.entries(defaults)) if (process.env[k] === undefined) process.env[k] = v;
