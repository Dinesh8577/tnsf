const supertest = require("supertest");
const app = require("../../index");
const request = supertest(app);
const CONSTANT = require("../../utils/const");
const testSetup = require("../setup");
const CONSTANT_API = require("../const");
const data = require("../data");
const fs = require("fs");
const path = require("path");


let superAdminToken
let stateAdminToken
let districtAdminToken

beforeAll(async () => {
  await testSetup.setup();
  await testSetup.seedDatabase();
});


afterAll(async () => {
  await testSetup.teardown();
});

beforeAll(async () => {
  const superAdminLogin = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "superAdmin@gmail.com",
      password: "Apsi@123",
    });
  superAdminToken = superAdminLogin.body.resultObject.token
  const stateAdminLogin = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "testuserone@gmail.com",
      password: "Apsi@123",
    });
  stateAdminToken = stateAdminLogin.body.resultObject.token
  const districtAdminLogin = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "districtAdminOne@gmail.com",
      password: "Apsi@123",
    });
  districtAdminToken = districtAdminLogin.body.resultObject.token
});

describe("User list", () => {
  it("Super admin list district user successfully", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtIds: [data.DISTRICT_DATA.districtOne._id]
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.USER_LISTED)
  });

  it("Super admin list other tenant district user", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        districtIds: [data.DISTRICT_DATA.districtThree._id]
      });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU)
  });

  it("Super admin list sate user successfully", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.USER_LISTED)
  });

  it("Super admin list other tenant district user", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        stateId: data.STATE_DATA.stateSix._id
      });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU)
  });

  it("state admin list district user successfully", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        districtIds: [data.DISTRICT_DATA.districtTwo._id]
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.USER_LISTED)
  });

  it("state admin list other country district user", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        districtIds: [data.DISTRICT_DATA.districtThree._id]
      });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU)
  });

  it("state admin list country user successfully", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.USER_LISTED)
  });

  it("state admin list other country district user", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        stateId: data.STATE_DATA.stateSix._id
      });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU)
  });

  it("District admin list state user successfully", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({
        districtIds: [data.DISTRICT_DATA.districtTwo._id]
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.USER_LISTED)
  });

  it("District admin list other state district user", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({
        districtIds: [data.DISTRICT_DATA.districtThree._id]
      });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU)
  });

  it("District admin list state user successfully", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({
        stateId: data.STATE_DATA.dataOne._id
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.USER_LISTED)
  });

  it("District admin list other state district user", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({
        stateId: data.STATE_DATA.stateSix._id
      });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.RECORD_DOES_NOT_BELONGS_TO_YOU)
  });

  it("if user access with invalid stateId", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send({
        stateId: "67203a90a608b88391da454d"
      });
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.STATE_NOT_FOUND)
  });

  it("If access this route without token", async () => {
    const response = await request.post(CONSTANT_API.USER_LIST_API)
      .send({
        districtIds: [data.DISTRICT_DATA.districtOne._id]
      });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});

describe("User create", () => {
  it("Super admin create district user successfully", async () => {
    const response = await request.post(CONSTANT_API.USER_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send(data.USER_DATA.createDistrictUserDataOne);
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.USER} ${CONSTANT.CREATED_SUCCESSFULLY}`)
  });

  it("Super admin create district for other tenant", async () => {
    data.USER_DATA.createDistrictUserDataOne.districtIds = [data.DISTRICT_DATA.districtThree._id]
    const response = await request.post(CONSTANT_API.USER_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send(data.USER_DATA.createDistrictUserDataOne);
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.CREATE_USER_ONLY_FOR_YOUR_TENANT)
  });

  it("Super admin create sate user successfully", async () => {
    const response = await request.post(CONSTANT_API.USER_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send(data.USER_DATA.createStateUserDataOne);
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.USER} ${CONSTANT.CREATED_SUCCESSFULLY}`)
  });

  it("Super admin create other tenant district user", async () => {
    data.USER_DATA.createStateUserDataOne.stateId = data.STATE_DATA.stateSix._id
    const response = await request.post(CONSTANT_API.USER_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send(data.USER_DATA.createStateUserDataOne);
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.CREATE_USER_ONLY_FOR_YOUR_TENANT)
  });

  it("District admin create other state district user", async () => {
    data.USER_DATA.dummyDistrictCreateUser.districtIds = [data.DISTRICT_DATA.districtOne._id]
    const response = await request.post(CONSTANT_API.USER_CREATE_API)
      .set("Authorization", `Bearer ${districtAdminToken}`)
      .send(data.USER_DATA.dummyDistrictCreateUser);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.CREATE_ONLY_DISTRICT_USER)
  });

  it("create state user with districtId", async () => {
    data.USER_DATA.dummyStateCreateUser.stateId = data.STATE_DATA.dataOne._id
    data.USER_DATA.dummyStateCreateUser.roleId = data.ROLE_DATA[2]._id
    const response = await request.post(CONSTANT_API.USER_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send(data.USER_DATA.dummyStateCreateUser);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.ONLY_STATE_ADMIN_AND_MEMBER)
  });

  it("create super admin user", async () => {
    data.USER_DATA.dummyDistrictCreateUser.districtIds = [data.DISTRICT_DATA.districtOne._id]
    data.USER_DATA.dummyDistrictCreateUser.roleId = data.ROLE_DATA[0]._id
    const response = await request.post(CONSTANT_API.USER_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send(data.USER_DATA.dummyDistrictCreateUser);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.CANT_CREATE_MEMBER_OR_SUPER_ADMIN)
  });

  it("create user with invalid email format", async () => {
    data.USER_DATA.dummyStateCreateUser.roleId = data.ROLE_DATA[1]._id
    data.USER_DATA.dummyStateCreateUser.email = "samgamil.com"
    const response = await request.post(CONSTANT_API.USER_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send(data.USER_DATA.dummyStateCreateUser);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_VALID_EMAIL)
  });

  it("create user with sateId email format", async () => {
    data.USER_DATA.dummyStateCreateUser.roleId = data.ROLE_DATA[1]._id
    data.USER_DATA.dummyStateCreateUser.email = "sam@gamil.com"
    data.USER_DATA.dummyStateCreateUser.stateId = "67220675c16e03d8cf8e7c0d"
    const response = await request.post(CONSTANT_API.USER_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send(data.USER_DATA.dummyStateCreateUser);
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.STATE_NOT_FOUND)
  });

  it("create user with invalid roleId", async () => {
    data.USER_DATA.dummyDistrictCreateUser.roleId = "67220675c16e03d8cf8e7c0d"
    const response = await request.post(CONSTANT_API.USER_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send(data.USER_DATA.dummyDistrictCreateUser);
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.ROLE_NOT_FOUND)
  });

  it("create user with invalid districtId", async () => {
    data.USER_DATA.dummyDistrictCreateUser.roleId = data.ROLE_DATA[2]._id
    data.USER_DATA.dummyDistrictCreateUser.districtIds = ["67220675c16e03d8cf8e7c0d"] 
    const response = await request.post(CONSTANT_API.USER_CREATE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send(data.USER_DATA.dummyDistrictCreateUser);
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.DISTRICT_NOT_FOUND)
  });


  it("If access this route without token", async () => {
    const response = await request.post(CONSTANT_API.USER_CREATE_API)
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});

describe("user profile", () => {
  it("login as super admin to upload a profile picture", async () => {
    const response = await request.post(CONSTANT_API.USER_PROFILE_UPLOAD_API)
      .set("Authorization", `Bearer ${superAdminToken}`).attach(
        "images",
        fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
      );
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.PROFILE_IMAGE} ${CONSTANT.UPDATED_SUCCESSFULLY}`)
  });
  it("login as district admin to upload a profile picture", async () => {
    const response = await request.post(CONSTANT_API.USER_PROFILE_UPLOAD_API)
      .set("Authorization", `Bearer ${districtAdminToken}`).attach(
        "images",
        fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
      );

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.PROFILE_IMAGE} ${CONSTANT.UPDATED_SUCCESSFULLY}`)
  });

  it("login as state admin to upload a profile picture", async () => {
    const response = await request.post(CONSTANT_API.USER_PROFILE_UPLOAD_API)
      .set("Authorization", `Bearer ${stateAdminToken}`).attach(
        "images",
        fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
      );
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.PROFILE_IMAGE} ${CONSTANT.UPDATED_SUCCESSFULLY}`)
  });


  it("login as super admin to again upload profile picture", async () => {
    const response = await request.post(CONSTANT_API.USER_PROFILE_UPLOAD_API)
      .set("Authorization", `Bearer ${superAdminToken}`).attach(
        "images",
        fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
      );
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.PROFILE_IMAGE} ${CONSTANT.UPDATED_SUCCESSFULLY}`)
  });
  it("login as district admin to again upload a profile picture", async () => {
    const response = await request.post(CONSTANT_API.USER_PROFILE_UPLOAD_API)
      .set("Authorization", `Bearer ${districtAdminToken}`).attach(
        "images",
        fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
      );

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.PROFILE_IMAGE} ${CONSTANT.UPDATED_SUCCESSFULLY}`)
  });

  it("login as state admin to again upload a profile picture", async () => {
    const response = await request.post(CONSTANT_API.USER_PROFILE_UPLOAD_API)
      .set("Authorization", `Bearer ${stateAdminToken}`).attach(
        "images",
        fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
      );
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.PROFILE_IMAGE} ${CONSTANT.UPDATED_SUCCESSFULLY}`)
  });

  it("If access this route without token", async () => {
    const response = await request.post(CONSTANT_API.USER_PROFILE_UPLOAD_API)
      .attach(
        "images",
        fs.createReadStream(path.join(__dirname, "../testImages/Book-2.jpg"))
      );
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });

});

describe("Members List", () => {
  it("Super admin access the member list", async () => {
    const response = await request.post(CONSTANT_API.MEMBER_LIST_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        page: 1,
        limit: 3,
        firstName: "a",
        lastName: "s",
        email: "com"
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.MEMBERS_RETRIEVED)
  });
  it("State admin access the member list", async () => {
    const response = await request.post(CONSTANT_API.MEMBER_LIST_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        page: 1,
        limit: 3,
        firstName: "a",
        lastName: "s",
        email: "com"
      });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.MEMBERS_RETRIEVED)
  });
 
  it("If access this route without token", async () => {
    const response = await request.post(CONSTANT_API.MEMBER_LIST_API)
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });

});
describe("Profile", () => {
  it("If access this route without token", async () => {
    const response = await request.get(CONSTANT_API.USER_PROFILE_API)
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
  it("Super admin list profile successfully", async () => {
    const response = await request.get(CONSTANT_API.USER_PROFILE_API)
      .set("Authorization", `Bearer ${superAdminToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.PROFILE_LISTED)
  });
  it("State admin list profile successfully", async () => {
    const response = await request.get(CONSTANT_API.USER_PROFILE_API)
      .set("Authorization", `Bearer ${stateAdminToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.PROFILE_LISTED)
  });
  it("District admin list profile successfully", async () => {
    const response = await request.get(CONSTANT_API.USER_PROFILE_API)
      .set("Authorization", `Bearer ${districtAdminToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.PROFILE_LISTED)
  });
})

describe("Delete User", () => {
  it("Super admin delete any user successfully", async () => {
    const response = await request.delete(`${CONSTANT_API.USER_DELETE_API}${data.USER_DATA.dataOne._id}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.USER} ${CONSTANT.DELETED_SUCCESSFULLY}`);
  });

  it("State admin delete other state user successfully", async () => {
    const response = await request.delete(`${CONSTANT_API.USER_DELETE_API}${data.USER_DATA.stateFourAdmin._id}`)
      .set("Authorization", `Bearer ${stateAdminToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(`${CONSTANT.USER} ${CONSTANT.DELETED_SUCCESSFULLY}`);
  });


  it("Reactivate deleted user", async () => {
    const response = await request.delete(`${CONSTANT_API.USER_DELETE_API}${data.USER_DATA.dataOne._id}`)
      .set("Authorization", `Bearer ${districtAdminToken}`)
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("If accessed this route without a token", async () => {
    const response = await request.delete(`${CONSTANT_API.USER_DELETE_API}${data.USER_DATA.dataOne._id}`)
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
});
});

describe("Update Password API", () => {

  it("User successfully updated password", async () => {
    const response = await request.post(CONSTANT_API.UPDATE_PASSWORD_API)
    .set("Authorization", `Bearer ${stateAdminToken}`)
    .send({
      oldPassword: "Apsi@123",
      newPassword:'Apsi@321',
      confirmPassword: 'Apsi@321'
    });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.PASSWORD_UPDATED);
  });

  it("Old password incorrect", async () => {
    const response = await request.post(CONSTANT_API.UPDATE_PASSWORD_API)
    .set("Authorization", `Bearer ${stateAdminToken}`)
    .send({
      oldPassword: "Pass@123",
      newPassword:'Apsi@321',
      confirmPassword: 'Apsi@321'
    });
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.INCORRECT_PASSWORD);
  });

  it("Old and New password are same", async () => {
    const response = await request.post(CONSTANT_API.UPDATE_PASSWORD_API)
    .set("Authorization", `Bearer ${stateAdminToken}`)
    .send({
      oldPassword: "Apsi@123",
      newPassword:'Apsi@123',
      confirmPassword: 'Apsi@123'
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.SAME_PASSWORD_ERROR);
  });
  
  it("New password and confirm password are not same", async () => {
    const response = await request.post(CONSTANT_API.UPDATE_PASSWORD_API)
    .set("Authorization", `Bearer ${stateAdminToken}`)
    .send({
      oldPassword: "Apsi@123",
      newPassword:'Apsi@321',
      confirmPassword: 'Apsi@323'
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PASSWORD_MISMATCH);
  });

  it("if the user updated password with weak password", async () => {
    const response = await request.post(CONSTANT_API.UPDATE_PASSWORD_API)
    .set("Authorization", `Bearer ${stateAdminToken}`)
    .send({
      oldPassword: "Apsi@123",
      newPassword:'apsi321',
      confirmPassword: 'apsi321'
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_STRONG_PASSWORD);
  });
});

describe("user profile update", () => {
  it("state admin update profile successfully", async () => {
    const response = await request.put(`${CONSTANT_API.USER_PROFILE_UPDATE_API}`)
    .set("Authorization", `Bearer ${stateAdminToken}`)
    .send({
      firstName: "sam",
      lastName: "sung",
    });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(CONSTANT.PROFILE_UPDATED);
  });

  it("should enter empty data", async () => {
    const response = await request.put(`${CONSTANT_API.USER_PROFILE_UPDATE_API}`)
    .set("Authorization", `Bearer ${stateAdminToken}`)
    .send({
      firstName: "",
      lastName: "sung",
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should give invalid contact number", async () => {
    const response = await request.put(`${CONSTANT_API.USER_PROFILE_UPDATE_API}`)
    .set("Authorization", `Bearer ${districtAdminToken}`)
    .send({
      firstName: "sam",
      lastName: "sung",
      contactNumber:"kkkk"
    });
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("If access this route without token", async () => {
    const response = await request.put(
      `${CONSTANT_API.USER_PROFILE_UPDATE_API}`
    );
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});
