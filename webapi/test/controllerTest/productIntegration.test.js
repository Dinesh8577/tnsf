const supertest = require("supertest");
const app = require("../../index");
const request = supertest(app);
const CONSTANT = require("../../utils/const");
const testSetup = require("../setup");
const CONSTANT_API = require("../const");
const data = require("../data");

let superAdminToken;
let stateAdminToken;
let districtAdminToken;

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
});

afterAll(async () => {
  await testSetup.teardown();
});

beforeAll(async () => {
  const superAdminLogin = await request
    .post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "superAdmin@gmail.com",
      password: "Apsi@123",
    });
  superAdminToken = superAdminLogin.body.resultObject.token;
  const stateAdminLogin = await request
    .post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "testuserone@gmail.com",
      password: "Apsi@123",
    });
  stateAdminToken = stateAdminLogin.body.resultObject.token;
  const districtAdminLogin = await request
    .post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "districtAdminOne@gmail.com",
      password: "Apsi@123",
    });
  districtAdminToken = districtAdminLogin.body.resultObject.token;
});



/** Currently, the createProduct, editProduct, deleteProduct, and filterProducts APIs are not in use.
 * When using these APIs in the future, make sure to assign appropriate roles and update the jest test cases
 */
// describe("Create Product", () => {
//   it("Super admin create product successfully", async () => {
//     const response = await request
//       .post(CONSTANT_API.PRODUCT_CREATE_API)
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
//       )
//       .field("title", "The Book")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId);
//     expect(response.body).toBe(201);
//     expect(response.body.success).toBe(true);
//     expect(response.body.message).toBe(
//       `${CONSTANT.PRODUCT} ${CONSTANT.CREATED_SUCCESSFULLY}`
//     );
//   });
//   it("Super admin create product with existed data", async () => {
//     const response = await request
//       .post(CONSTANT_API.PRODUCT_CREATE_API)
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
//       )
//       .field("title", "The Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId);
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(`Title already exists`);
//   });
//   it("Super admin create product with invalid tenant", async () => {
//     const response = await request
//       .post(CONSTANT_API.PRODUCT_CREATE_API)
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
//       )
//       .field("title", "The Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", "T00a");
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       `${CONSTANT.CREATE_PRODUCT_ONLY_FOR_YOUR_TENANT}`
//     );
//   });
//   it("Super admin create product with invalid category", async () => {
//     const response = await request
//       .post(CONSTANT_API.PRODUCT_CREATE_API)
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
//       )
//       .field("title", "GOAT")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId);
//     expect(response.status).toBe(404);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       `The category ${CONSTANT.RECORD_DOES_NOT_FOUND}`
//     );
//   });
//   it("Super admin create product with invalid state", async () => {
//     const response = await request
//       .post(CONSTANT_API.PRODUCT_CREATE_API)
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
//       )
//       .field("title", "The Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", `66f54bf4cf7af4f51a435526`)
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId);
//     expect(response.status).toBe(404);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       `The State ${CONSTANT.RECORD_DOES_NOT_FOUND}`
//     );
//   });
//   it("Super admin create product without image", async () => {
//     const response = await request
//       .post(CONSTANT_API.PRODUCT_CREATE_API)
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .field("title", "The Book")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId);
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       CONSTANT.PRODUCT_IMAGE_UPLOAD_LIMIT
//     );
//   });
//   it("Super admin create product with invalid image", async () => {
//     const response = await request
//       .post(CONSTANT_API.PRODUCT_CREATE_API)
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-1.webp"))
//       )
//       .field("title", "The Book 1")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId);
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(CONSTANT.IMAGES_UPLOAD_TYPE_ERROR);
//   });
//   it("Super admin create product with large image", async () => {
//     const response = await request
//       .post(CONSTANT_API.PRODUCT_CREATE_API)
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(
//           path.join(__dirname, "../testImages/premium_book.jpg")
//         )
//       )
//       .field("title", "The Book 1")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId);
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       CONSTANT.IMAGES_UPLOAD_SIZE_LIMIT_EXCEED
//     );
//   });
//   it("If access this route with unauthorized user", async () => {
//     const response = await request
//       .post(CONSTANT_API.PRODUCT_CREATE_API)
//       .set("Authorization", `Bearer ${districtAdminToken}`);
//     expect(response.status).toBe(403);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(CONSTANT.NOT_AUTHORIZE);
//   });

//   it("If access this route without token", async () => {
//     const response = await request.post(CONSTANT_API.PRODUCT_CREATE_API);
//     expect(response.status).toBe(401);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
//   });
// });

// describe("Update Product", () => {
//   it("Super admin update product successfully", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataOne._id}`
//       )
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
//       )
//       .field("title", "Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId)
//       .field(
//         "recoveredImagesId",
//         `["${data.MOCK_IMAGES_SET_1.image1._id}","${data.MOCK_IMAGES_SET_1.image2._id}"]`
//       )
//       .field("removedImagesId", `[]`);
//     expect(response.status).toBe(200);
//     expect(response.body.success).toBe(true);
//     expect(response.body.message).toBe(
//       `${CONSTANT.PRODUCT} ${CONSTANT.UPDATED_SUCCESSFULLY}`
//     );
//   });
//   it("Super admin update product with existed data", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataTwo._id}`
//       )
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
//       )
//       .field("title", "Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId)
//       .field("recoveredImagesId", `[]`)
//       .field("removedImagesId", `[]`);
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(`Title already exists`);
//   });
//   it("Super admin update product with invalid tenant", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataOne._id}`
//       )
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
//       )
//       .field("title", "The Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", "T00a")
//       .field(
//         "recoveredImagesId",
//         `["${data.MOCK_IMAGES_SET_1.image1._id}","${data.MOCK_IMAGES_SET_1.image2._id}"]`
//       )
//       .field("removedImagesId", `[]`);
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       `${CONSTANT.UPDATE_PRODUCT_ONLY_FOR_YOUR_TENANT}`
//     );
//   });
//   it("Super admin update product with invalid category", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataOne._id}`
//       )
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
//       )
//       .field("title", "The Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId)
//       .field(
//         "recoveredImagesId",
//         `["${data.MOCK_IMAGES_SET_1.image1._id}","${data.MOCK_IMAGES_SET_1.image2._id}"]`
//       )
//       .field("removedImagesId", `[]`);
//     expect(response.status).toBe(404);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       `The category ${CONSTANT.RECORD_DOES_NOT_FOUND}`
//     );
//   });
//   it("Super admin update product with invalid state", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataOne._id}`
//       )
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
//       )
//       .field("title", "The Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", `66f54bf4cf7af4f51a435526`)
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId)
//       .field(
//         "recoveredImagesId",
//         `["${data.MOCK_IMAGES_SET_1.image1._id}","${data.MOCK_IMAGES_SET_1.image2._id}"]`
//       )
//       .field("removedImagesId", `[]`);
//     expect(response.status).toBe(404);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       `The State ${CONSTANT.RECORD_DOES_NOT_FOUND}`
//     );
//   });
//   it("Super admin update product for other tenant", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.OtherTenantProductDataOne._id}`
//       )
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .field("title", "The Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId)
//       .field("recoveredImagesId", `[]`)
//       .field("removedImagesId", `[]`);
//     expect(response.status).toBe(404);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       `The product ${CONSTANT.RECORD_DOES_NOT_FOUND}`
//     );
//   });
//   it("State admin admin update product", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataTwo._id}`
//       )
//       .set("Authorization", `Bearer ${stateAdminToken}`)
//       .field("title", "The Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId)
//       .field("recoveredImagesId", `[]`)
//       .field("removedImagesId", `[]`);
//     expect(response.status).toBe(200);
//     expect(response.body.success).toBe(true);
//     expect(response.body.message).toBe(
//       `${CONSTANT.PRODUCT} ${CONSTANT.UPDATED_SUCCESSFULLY}`
//     );
//   });
//   it("State admin admin update product with Invalid id for recovered or removed images", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataTwo._id}`
//       )
//       .set("Authorization", `Bearer ${stateAdminToken}`)
//       .field("title", "The Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId)
//       .field(
//         "recoveredImagesId",
//         `["672efadc647c070dae24df03","672eff620c9f74b8d0979fea"]`
//       )
//       .field(
//         "removedImagesId",
//         `["672efadc647c070dae24df03","672eff620c9f74b8d0979fea"]`
//       );
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       CONSTANT.INVALID_IMAGES_ID_FOR_PRODUCT
//     );
//   });
//   it("State admin admin update product with Invalid id for recovered or removed images array", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataTwo._id}`
//       )
//       .set("Authorization", `Bearer ${stateAdminToken}`)
//       .field("title", "The Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId)
//       .field(
//         "recoveredImagesId",
//         `["672efadc647c070dae24df03","672eff620c9f74b8d0979fea","672efadc647c070dae24df03","672eff620c9f74b8d0979fea"]`
//       )
//       .field(
//         "removedImagesId",
//         `["672efadc647c070dae24df03","672eff620c9f74b8d0979fea"]`
//       );
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       CONSTANT.INVALID_IMAGES_ID_FOR_PRODUCT
//     );
//   });
//   it("State admin admin update product without image deletion", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataTwo._id}`
//       )
//       .set("Authorization", `Bearer ${stateAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
//       )
//       .field("title", "The Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId)
//       .field(
//         "recoveredImagesId",
//         `["672efadc647c070dae24df03","672eff620c9f74b8d0979fea","672efadc647c070dae24df01","672eff620c9f74b8d0979fe0","672eff620c9f74b8d0979fe5"]`
//       )
//       .field("removedImagesId", `[]`);
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       CONSTANT.CANNOT_UPLOAD_PRODUCT_IMAGES
//     );
//   });
//   it("Super admin update product with invalid image", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataOne._id}`
//       )
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-1.webp"))
//       )
//       .field("title", "Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId)
//       .field(
//         "recoveredImagesId",
//         `["${data.MOCK_IMAGES_SET_1.image1._id}","${data.MOCK_IMAGES_SET_1.image2._id}"]`
//       )
//       .field("removedImagesId", `[]`);
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(CONSTANT.IMAGES_UPLOAD_TYPE_ERROR);
//   });
//   it("Super admin update product with large image", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataOne._id}`
//       )
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(
//           path.join(__dirname, "../testImages/premium_book.jpg")
//         )
//       )
//       .field("title", "Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId)
//       .field(
//         "recoveredImagesId",
//         `["${data.MOCK_IMAGES_SET_1.image1._id}","${data.MOCK_IMAGES_SET_1.image2._id}"]`
//       )
//       .field("removedImagesId", `[]`);
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       CONSTANT.IMAGES_UPLOAD_SIZE_LIMIT_EXCEED
//     );
//   });
//   it("Super admin update product with Invalid id for recovered or removed images", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataOne._id}`
//       )
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .attach(
//         "images",
//         fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
//       )
//       .field("title", "Great Adventure")
//       .field("description", "A thrilling journey through unknown lands")
//       .field("price", 29.99)
//       .field("stockQuantity", 150)
//       .field("language", "English")
//       .field("type", data.CATEGORY_DATA.categoryOne._id.toString())
//       .field("subFrequency", "Monthly")
//       .field("isAvailable", `true`)
//       .field("ageGroup", "All Ages")
//       .field("categoryId", data.CATEGORY_DATA.categoryTwo._id.toString())
//       .field("isbn", "978-3-16-148410-0")
//       .field("author", "John Doe")
//       .field("publisher", "Amazing")
//       .field("publishedDate", "2022-10-10")
//       .field("stateId", data.STATE_DATA.dataOne._id.toString())
//       .field("tenantId", data.TENANT_DATA.dataOne.tenantId)
//       .field("recoveredImagesId", `["${data.MOCK_IMAGES_SET_1.image1._id}"]`)
//       .field("removedImagesId", `[]`);
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       CONSTANT.INVALID_IMAGES_ID_FOR_PRODUCT
//     );
//   });
//   it("If access this route with unauthorized user", async () => {
//     const response = await request
//       .put(
//         `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataOne._id}`
//       )
//       .set("Authorization", `Bearer ${districtAdminToken}`);
//     expect(response.status).toBe(403);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(CONSTANT.NOT_AUTHORIZE);
//   });

//   it("If access this route without token", async () => {
//     const response = await request.put(
//       `${CONSTANT_API.PRODUCT_UPDATE_API}/${data.PRODUCT_DATA.productDataOne._id}`
//     );
//     expect(response.status).toBe(401);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
//   });
// });

// describe("Delete Product", () => {
//   it("Super admin delete product successfully", async () => {
//     const response = await request
//       .delete(
//         `${CONSTANT_API.PRODUCT_DELETE_API}/${data.PRODUCT_DATA.deleteProductData._id}`
//       )
//       .set("Authorization", `Bearer ${superAdminToken}`);
//     expect(response.status).toBe(200);
//     expect(response.body.success).toBe(true);
//     expect(response.body.message).toBe(
//       `${CONSTANT.PRODUCT} ${CONSTANT.DELETED_SUCCESSFULLY}`
//     );
//   });
//   it("Super admin delete product failed by orders", async () => {
//     const response = await request
//       .delete(
//         `${CONSTANT_API.PRODUCT_DELETE_API}/${data.PRODUCT_DATA.productDataOne._id}`
//       )
//       .set("Authorization", `Bearer ${superAdminToken}`);
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       `${CONSTANT.COULD_NOT_DELETE_PRODUCT_BECAUSE_OF_ORDERS}`
//     );
//   });
//   it("Super admin delete product failed by order items", async () => {
//     const response = await request
//       .delete(
//         `${CONSTANT_API.PRODUCT_DELETE_API}/${data.PRODUCT_DATA.productWithOrderItemData._id}`
//       )
//       .set("Authorization", `Bearer ${superAdminToken}`);
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       `${CONSTANT.COULD_NOT_DELETE_PRODUCT_BECAUSE_OF_ORDER_ITEMS}`
//     );
//   });
//   it("Super admin delete product failed by cart", async () => {
//     const response = await request
//       .delete(
//         `${CONSTANT_API.PRODUCT_DELETE_API}/${data.PRODUCT_DATA.productWithCartData._id}`
//       )
//       .set("Authorization", `Bearer ${superAdminToken}`);
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       `${CONSTANT.COULD_NOT_DELETE_PRODUCT_BECAUSE_OF_CARTS}`
//     );
//   });
//   it("Super admin delete product failed by not found product", async () => {
//     const response = await request
//       .delete(`${CONSTANT_API.PRODUCT_DELETE_API}/671b6c37f4f2066699b79b2b`)
//       .set("Authorization", `Bearer ${superAdminToken}`);
//     expect(response.status).toBe(404);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       `The ${CONSTANT.PRODUCT} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
//     );
//   });
//   it("Super admin delete product failed invalid id", async () => {
//     const response = await request
//       .delete(`${CONSTANT_API.PRODUCT_DELETE_API}/123`)
//       .set("Authorization", `Bearer ${superAdminToken}`);
//     expect(response.status).toBe(422);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(`${CONSTANT.INVALID_PRODUCT_ID}`);
//   });
//   it("If access this route with unauthorized user", async () => {
//     const response = await request
//       .delete(
//         `${CONSTANT_API.PRODUCT_DELETE_API}/${data.PRODUCT_DATA.productDataOne._id}`
//       )
//       .set("Authorization", `Bearer ${districtAdminToken}`);
//     expect(response.status).toBe(403);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(CONSTANT.NOT_AUTHORIZE);
//   });
//   it("If access this route without token", async () => {
//     const response = await request.delete(
//       `${CONSTANT_API.PRODUCT_DELETE_API}/${data.PRODUCT_DATA.productDataOne._id}`
//     );
//     expect(response.status).toBe(401);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
//   });
// });


// describe("Filter Products by state", () => {
//   it("Super admin filter product successfully", async () => {
//     const response = await request
//       .post(`${CONSTANT_API.PRODUCT_FILTER_BY_STATE_API}`)
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .send({
//         page: 1,
//         limit: 25,
//         stateId: data.STATE_DATA.dataOne._id,
//       });
//     expect(response.status).toBe(200);
//     expect(response.body.success).toBe(true);
//     expect(response.body.message).toBe(
//       `${CONSTANT.PRODUCT} ${CONSTANT.RETRIEVED_SUCCESSFULLY}`
//     );
//   });
//   it("Super admin filter product successfully", async () => {
//     const response = await request
//       .post(`${CONSTANT_API.PRODUCT_FILTER_BY_STATE_API}`)
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .send({
//         page: -1,
//         limit: 25,
//         stateId: data.STATE_DATA.dataOne._id,
//       });
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(CONSTANT.INVALID_PAYLOAD);
//   });
//   it("Super admin filter product by without state", async () => {
//     const response = await request
//       .post(`${CONSTANT_API.PRODUCT_FILTER_BY_STATE_API}`)
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .send({
//         page: 1,
//         limit: 25,
//       });
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_STATE_ID);
//   });
//   it("Super admin filter product by invalid state", async () => {
//     const response = await request
//       .post(`${CONSTANT_API.PRODUCT_FILTER_BY_STATE_API}`)
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .send({
//         page: 1,
//         limit: 25,
//         stateId: data.STATE_DATA.stateSix._id,
//       });
//     expect(response.status).toBe(400);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(
//       `The ${CONSTANT.STATE} ${CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU}`
//     );
//   });
//   it("If access this route without token", async () => {
//     const response = await request.post(
//       `${CONSTANT_API.PRODUCT_FILTER_BY_STATE_API}`
//     );
//     expect(response.status).toBe(401);
//     expect(response.body.success).toBe(false);
//     expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
//   });
// });
  
describe("List Product", () => {
    it("Super Admin access with product list", async () => {
      const response = await request
        .get(
          `${CONSTANT_API.PRODUCT_LIST_API}?&categoryId=${data.CATEGORY_DATA.categoryOne._id}`
        )
        .set("Authorization", `Bearer ${superAdminToken}`);
      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        `${CONSTANT.PRODUCT_LISTED}`
      );
    });
  
    it("State Admin access with product list", async () => {
      const response = await request
        .get(
          `${CONSTANT_API.PRODUCT_LIST_API}?&categoryId=${data.CATEGORY_DATA.categoryOne._id}`
        )
        .set("Authorization", `Bearer ${stateAdminToken}`);
      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        `${CONSTANT.PRODUCT_LISTED}`
      );
    });
  
    it("District Admin access with product list", async () => {
      const response = await request
        .get(
          `${CONSTANT_API.PRODUCT_LIST_API}?&categoryId=${data.CATEGORY_DATA.categoryOne._id}`
        )
        .set("Authorization", `Bearer ${districtAdminToken}`);
      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        `${CONSTANT.PRODUCT_LISTED}`
      );
    });
  
    it("If access this route without token", async () => {
      const response = await request
        .get(
          `${CONSTANT_API.PRODUCT_LIST_API}?&categoryId=${data.CATEGORY_DATA.categoryOne._id}`
      )
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
  })

describe("Create Subscription Mode", () => {
  it("State admin creates subscription mode successfully", async () => {
    const response = await request
      .post(CONSTANT_API.CREATE_SUBSCRIPTION_MODE)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        title: "Monthly Subscription",
        description: "A monthly subscription for exclusive content",
        price: 9.99,
        categoryId: data.CATEGORY_DATA.categoryOne._id.toString(),
        tenantId: data.TENANT_DATA.dataOne.tenantId,
        stateId: data.STATE_DATA.dataOne._id.toString(),
      });
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.PRODUCT} ${CONSTANT.CREATED_SUCCESSFULLY}`
    );
  });
  it("if tenantId is invalid", async () => {
    const response = await request
      .post(CONSTANT_API.CREATE_SUBSCRIPTION_MODE)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        title: "Monthly Subscription",
        description: "A monthly subscription for exclusive content",
        price: 9.99,
        categoryId: data.CATEGORY_DATA.categoryOne._id.toString(),
        tenantId: "invalidTenantId",
        stateId: data.STATE_DATA.dataOne._id.toString(),
      });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
       `The ${CONSTANT.TENANT} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  })
  it("if categoryId is invalid", async () => {
    const response = await request
      .post(CONSTANT_API.CREATE_SUBSCRIPTION_MODE)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        title: "Monthly Subscription",
        description: "A monthly subscription for exclusive content",
        price: 9.99,
        categoryId: data.MEMBERSHIP_FORM_DATA.dataFive._id,
        tenantId: data.TENANT_DATA.dataOne.tenantId,
        stateId: data.STATE_DATA.dataOne._id.toString(),
      });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
       `The ${CONSTANT.CATEGORY} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });
});
