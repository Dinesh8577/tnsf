# TNSF Web API

REST API for the TNSF platform, built with Node.js, Express and MongoDB (Mongoose). It provides accounts and authentication, users and roles, locations (country/state/district), memberships and subscriptions, products and categories, Razorpay payments, and Thulir form handling.

## Features
* JWT-based authentication and role-based access (`middleware/authentication.js`)
* Request validation with Joi (`schemas/`, `middleware/validator.js`)
* Interactive Swagger/OpenAPI docs at `/api-docs` (the server URL is set from the incoming request host)
* Razorpay payments and webhook handling
* Email sending via Nodemailer with Handlebars templates
* Winston logging (`logs/`)
* Startup seeding (`config/scripts/seeding`) and a nightly cron job (`0 0 * * *`) that runs `ThulirCompareMissedData` to reconcile missed Thulir data
* Jest and Supertest tests with an in-memory MongoDB (`mongodb-memory-server`)

## Requirements
* Node.js `>=24.11.1`
* A MongoDB instance (local or Atlas)

## Quick start
```bash
npm install
# create a .env file (see "Environment variables" below)
npm start          # runs: node index
```
The server listens on `PORT` (default `5001`). It connects to MongoDB, seeds data, schedules the cron job and starts listening only when `NODE_ENV` is not set. Setting `NODE_ENV` (e.g. in tests) skips this, and `index.js` exports the Express `app` for Supertest.

Swagger docs: `http://localhost:5001/api-docs`

## Scripts
| Script | Command | Description |
|--------|---------|-------------|
| `npm start` | `node index` | Start the server |
| `npm run dev` | `npm run lint && nodemon index.js` | Lint, then start with auto-reload |
| `npm test` | `jest --watchAll=false` | Run the Jest test suite |
| `npm run lint` | `eslint .` | Lint the project |
| `npm run lint:fix` | `eslint . --fix` | Lint and auto-fix |

## Node packages
Install everything with `npm install`.

### Dependencies
| Package | Version | Purpose |
|---------|---------|---------|
| `express` | ^4.22.1 | Web framework |
| `express-async-errors` | ^3.1.1 | Forwards async route errors to the error handler |
| `mongoose` | ^9.1.5 | MongoDB ODM |
| `dotenv` | ^17.2.3 | Loads `.env` into `process.env` |
| `cors` | ^2.8.6 | Cross-origin resource sharing |
| `jsonwebtoken` | ^9.0.2 | JWT signing and verification |
| `bcryptjs` | ^3.0.3 | Password hashing |
| `joi` | ^18.0.2 | Request schema validation |
| `joi-objectid` | ^4.0.2 | Joi validator for MongoDB ObjectIds |
| `validator` | ^13.11.0 | String validation and sanitisation |
| `http-status-codes` | ^2.3.0 | HTTP status code constants |
| `multer` | ^2.0.2 | Multipart/file upload handling |
| `axios` | ^1.13.2 | HTTP client (external TNSF API) |
| `razorpay` | ^2.9.6 | Razorpay payments SDK |
| `nodemailer` | ^7.0.13 | Email sending |
| `handlebars` | ^4.7.8 | Email/HTML templating |
| `node-cron` | ^4.2.1 | Scheduled jobs |
| `winston` | ^3.11.0 | Logging |
| `swagger-jsdoc` | ^6.2.8 | Generates OpenAPI spec from JSDoc comments |
| `swagger-ui-express` | ^5.0.0 | Serves Swagger UI at `/api-docs` |
| `jest` | ^30.2.0 | Test framework |
| `@jest/types` | ^30.2.0 | Jest type definitions |
| `jest-junit` | ^16.0.0 | JUnit test reports |
| `supertest` | ^7.2.2 | HTTP assertions for tests |
| `mongodb-memory-server` | ^11.0.1 | In-memory MongoDB for tests |

### Dev dependencies
| Package | Version | Purpose |
|---------|---------|---------|
| `eslint` | ^9.29.0 | Linting |
| `nodemon` | ^3.1.10 | Auto-restart in development |

## Environment variables
Create a `.env` file in the project root.

| Variable | Purpose |
|----------|---------|
| `PORT` | Server port (default `5001`) |
| `MONGODB` | MongoDB connection string |
| `NODE_ENV` | Leave unset to run the server; set it (e.g. `test`) to skip DB connection and listening |
| `LOGIN_TOKEN_SECRET` | Secret for login JWTs |
| `JWT_LIFETIME` | Login token expiry |
| `JWT_SECRET` | Secret used by `utils/jwt.js` |
| `DEFAULT_AUTHENTICATION_TOKEN_SIGNATURE` | Secret for the default authentication token |
| `RESET_PASSWORD_TOKEN_SIGNATURE` | Secret for password-reset tokens |
| `RESET_PASSWORD_TOKEN_EXPIRATION` | Password-reset token expiry |
| `BLOCK_LIST_COUNT` | Failed login attempts allowed before the account is blocked |
| `IMAGE_FORMATS` | Allowed image MIME types (JSON array string) |
| `PRODUCT_IMAGE_SIZE` | Max image size in bytes |
| `PRODUCT_IMAGES_COUNT` | Max images per product |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay API credentials |
| `RAZORPAY_WEB_HOOK` | Razorpay webhook secret |
| `TNSF_API_URL` | Base URL of the external TNSF API |
| `TNSF_CONSUMER_KEY`, `TNSF_CONSUMER_SECRET` | Credentials for the external TNSF API |

Mail settings (host, sender address and password) are defined in `utils/const.js`.

> Never commit `.env` or real secrets to source control.

## API routes
All routes are prefixed with `/api/v1`.

| Path | Module |
|------|--------|
| `/account` | Login, password reset, token handling |
| `/users` | Users |
| `/role` | Roles |
| `/country`, `/state`, `/district` | Locations |
| `/membership` | Memberships |
| `/subscription` | Subscriptions |
| `/product` | Products |
| `/category` | Categories |
| `/thulir` | Thulir forms |
| `/payments` | Razorpay payments |

Unknown routes are handled by `middleware/routeNotFoundError.js`.

## Project structure
```text
index.js        App entry point (middleware, routes, DB connect, cron)
route/          Express routers
controller/     Request handlers
service/        Business logic
repository/     Database access
model/          Mongoose models
schemas/        Joi validation schemas
middleware/     Auth, validation, 404 handling
config/         DB connection, error classes, seeding and scripts
utils/          Constants, logger, mail, JWT, swagger config, helpers
test/           Jest test data and constants
```
Request flow: `route` → `middleware` → `controller` → `service` → `repository` → `model`.

## Testing
```bash
npm test
```
Coverage output is written to `coverage/` and JUnit results to `test_results/`.

## CI/CD
Azure Pipelines config: `azure-pipelines-dev.yml`.

---