const { request } = require("./helpers/request");
const CONSTANT = require("../../src/app/api/utils/const").default;
const testSetup = require("./setup");
const CONSTANT_API = require("./const");
const user = require("../../src/app/api/repositories/userRepository");

let superAdminToken;
// eslint-disable-next-line no-unused-vars
let stateAdminToken;
beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
});

afterAll(async () => {
  await testSetup.teardown();
});

beforeAll(async () => {
  const superAdminLogin = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
  .send({
    email: "superAdmin@gmail.com",
    password: "Apsi@123",
  });

  superAdminToken=superAdminLogin.body.resultObject.token
  const stateAdminLogin = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
  .send({
    email: "testuserone@gmail.com",
    password: "Apsi@123",
  });
  stateAdminToken=stateAdminLogin.body.resultObject.token
});


describe("Login User", () => {
  it("User should login successfully", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .send({
      email: "testuserone@gmail.com",
      password: "Apsi@123",
    });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.LOGIN_SUCCESS);
    expect(response.body.resultObject).toHaveProperty("token");
  });
  
  it("User should login with not exist email", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .send({
      email: "invalid@gmail.com",
      password: "Apsi@123",
    });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.INVALID_CREDENTIAL);
  });
  
  it("User should login with invalid password", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .send({
      email: "testuserone@gmail.com",
      password: "invalid",
    });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.INVALID_CREDENTIAL);
  });
  
  it("User should login with invalid email format", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .send({
      email: "testuserone",
      password: "Apsi@123",
    });
    expect(response.status).toBe(422);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_VALID_EMAIL);
  });

  it("if user login with invalid credential more than three", async () => {
    let response;
    for (let i = 1; i <= 4; i++) {
      response = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
        .send({
          email: "testuserone@gmail.com",
          password: "invalid",
        });
    }
        expect(response.status).toBe(423);
        expect(response.body.success).toBe(false);
        expect(response.body.errorMessage).toBe(CONSTANT.BLACKLISTED);
  });
  

 });

 describe("Forgot password", () => {
  it("if the email is existing means request link send to the email", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_FORGOT_PASSWORD_API)
    .send({
      email: "testuserone@gmail.com"
    });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.FORGOT_PASSWORD_RESPONSE);
  });
  
  it("User should access with not exist email", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_FORGOT_PASSWORD_API)
    .send({
      email: "invalid@gmail.com"
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.USER_NOT_FOUND_OR_INVALID);
  });
  
  it("User should access with invalid email format", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_FORGOT_PASSWORD_API)
    .send({
      email: "testuserone"});
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.USER_NOT_FOUND_OR_INVALID);
  });
  

 });
 

 
 describe("Verify reset token", () => {
  it("if the email is existing means request link send to the email", async () => {
    const userToken=await user.findOne({email:"testuserone@gmail.com"})
    const response = await request.get(`${CONSTANT_API.ACCOUNT_VERIFY_TOKEN_API}?token=${userToken.passwordToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.TOKEN_VERIFICATION_MESSAGE);
  });
  
  it("User should access with not exist email", async () => {
    const response = await request.get(`${CONSTANT_API.ACCOUNT_VERIFY_TOKEN_API}?token=invalid`);
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PASSWORD_RESET_LINK_INVALID);
  });
  

});

describe("Reset password", () => {
  
  it("if the user updated password with weak password", async () => {
    const userToken=await user.findOne({email:"testuserone@gmail.com"})
    const response = await request.post(CONSTANT_API.ACCOUNT_RESET_PASSWORD_API)
    .send({
      token: userToken.passwordToken,
      newPassword:'apsi1235'
    });
    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_STRONG_PASSWORD);
  });

  it("if the user successfully updated password", async () => {
    const userToken=await user.findOne({email:"testuserone@gmail.com"})
    const response = await request.post(CONSTANT_API.ACCOUNT_RESET_PASSWORD_API)
    .send({
      token: userToken.passwordToken,
      newPassword:'Apsi@123'
    });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.PASSWORD_CHANGED_SUCCESS);
  });
  
 it("if the user updated password with invalid token", async () => {
    const response = await request.post(CONSTANT_API.ACCOUNT_RESET_PASSWORD_API)
    .send({
      token: "invalid",
      newPassword:'Apsi@123'
    });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PASSWORD_RESET_LINK_INVALID);
  });
  

 });


 
 


describe("Reset link", () => {
  it("points into the admin portal, where the set-password screen lives", () => {
    expect(CONSTANT.PASSWORD_SETUP_ROUTE).toBe("/admin/passwordSetup/?token=");
  });
});
