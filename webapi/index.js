require("dotenv").config();
require("express-async-errors");
const express = require("express");
const CONSTANT = require("./utils/const");
const infoLogger = require("./utils/logger");
const swaggerJsDoc = require("swagger-jsdoc");
const swaggerUI = require("swagger-ui-express");
const connect = require("./config/db/connectDb");
const options = require("./utils/swagger");
const notFoundMiddleware = require("./middleware/routeNotFoundError");
const nodeCron = require("node-cron");
 const cors = require("cors");

//route
const accountRoute = require("./route/accountRoute");
const userRoute = require("./route/userRoute");
const stateRoute = require("./route/stateRoute");
const countryRoute = require("./route/countryRoute");
const districtRoute = require("./route/districtRoute");
const membershipRoute = require("./route/membershipRoute");
const productRoute = require("./route/productRoute");
const categoryRoute = require("./route/categoryRoute");
const subscriptionRoute = require("./route/subscriptionRoute");
const roleRoute = require("./route/roleRoute");
const thulirRoute = require("./route/thulirRoute");
const paymentRoute = require("./route/paymentsRoute");
const seeding = require("./config/scripts/seeding");
const ThulirCompareMissedData = require("./config/scripts/thulirRetrieveScript");


const app = express();
app.use(express.json());
app.use(cors());
const swaggerDocsMiddleware = (req, res, next) => {
  const host = req.get('host');
  options.definition.servers = [
    {
      url: `${req.protocol}://${host}`,
    },
  ];
  next();
};

const specs = swaggerJsDoc(options);
app.use(swaggerDocsMiddleware);
app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(specs));
app.use("/api/v1/account", accountRoute);
app.use("/api/v1/users", userRoute);
app.use("/api/v1/state", stateRoute);
app.use("/api/v1/membership", membershipRoute);
app.use("/api/v1/subscription", subscriptionRoute);
app.use("/api/v1/country", countryRoute);
app.use("/api/v1/district", districtRoute);
app.use("/api/v1/product", productRoute);
app.use("/api/v1/category", categoryRoute);
app.use("/api/v1/role", roleRoute);
app.use("/api/v1/thulir", thulirRoute)
app.use("/api/v1/payments",paymentRoute)


app.use(notFoundMiddleware);

//port
const PORT = process.env.PORT || 5001;

//server with db
const start = async (url) => {
  try {
    if (!process.env.NODE_ENV && process.env.NODE_ENV != CONSTANT.TEST) {
      await connect(url);
      seeding()
      //12 clock every day at midnight "0 0 * * *"
      nodeCron.schedule("0 0 * * *", async () => {
        await ThulirCompareMissedData();
      });
      app.listen(PORT, console.log(`Server is on Live ${PORT} connected to DB`));
      infoLogger.info(`${CONSTANT.HIT_THE_SERVER}`);
    }
  } catch (error) {
    console.log(error);
  }
};
start(process.env.MONGODB);

module.exports = app
