/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: "node",
  rootDir: ".",
  testMatch: ["<rootDir>/tests/api/**/*.test.js"],
  setupFiles: ["<rootDir>/tests/api/env.js"],
  // SWC compiles the TypeScript route handlers, services and models for Jest; the "@/..." alias mirrors tsconfig.
  transform: {
    "^.+\\.(t|j)sx?$": ["@swc/jest", { jsc: { target: "es2022", parser: { syntax: "typescript", tsx: true } }, module: { type: "commonjs" } }],
  },
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" },
  testTimeout: 60000,
  clearMocks: true,
};
