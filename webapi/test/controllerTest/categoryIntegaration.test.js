const supertest = require("supertest");
const app = require("../../index");
const request = supertest(app);
const CONSTANT = require("../../utils/const");
const testSetup = require("../setup");
const CONSTANT_API = require("../const");
const data  = require("../data");

let superAdminToken
let stateAdminToken
let categoryId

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
    superAdminToken=superAdminLogin.body.resultObject.token
    const stateAdminLogin = await request.post(CONSTANT_API.ACCOUNT_LOGIN_API)
    .set("Authorization", `Bearer ${process.env.DEFAULT_AUTHENTICATION_TOKEN}`)
    .send({
      email: "testuserone@gmail.com",
      password: "Apsi@123",
    });
    stateAdminToken=stateAdminLogin.body.resultObject.token
    
});


describe("Create Category", () => {
    it("Super admin creates category successfully", async () => {
        const response = await request.post(CONSTANT_API.CATEGORY_CREATE_API)
        .set("Authorization", `Bearer ${superAdminToken}`)
        .send({
          categoryName: "Vikatan",
          categoryType: "book",
          tenantId: data.CATEGORY_DATA.categoryOne.tenantId
        });
        expect(response.status).toBe(201); 
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe(CONSTANT.CATEGORY_CREATED);
      });

      it("Super admin creates category with empty categoryName", async () => {
        const response = await request.post(CONSTANT_API.CATEGORY_CREATE_API)
        .set("Authorization", `Bearer ${superAdminToken}`)
        .send({
          categoryName: "", 
          categoryType: "book",
          tenantId: "T001",
        });
        expect(response.status).toBe(400); 
        expect(response.body.success).toBe(false);
        expect(response.body.errorMessage).toBe("Please Provide CategoryName");
    });

    it("Super admin creates category with empty categoryType", async () => {
        const response = await request.post(CONSTANT_API.CATEGORY_CREATE_API)
        .set("Authorization", `Bearer ${superAdminToken}`)
        .send({
          categoryName: "Thulir s",
          categoryType: "", 
          tenantId: "T001",
        });
        expect(response.status).toBe(400); 
        expect(response.body.success).toBe(false);
        expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_CATEGORY_TYPE);
    });

    it("Super admin creates category with existing categoryName and same categoryType", async () => {
        const response = await request.post(CONSTANT_API.CATEGORY_CREATE_API)
        .set("Authorization", `Bearer ${superAdminToken}`)
        .send({
            categoryName: "VIKATAN",
            categoryType: "book",
            tenantId: "T001",
        });
        expect(response.status).toBe(403); 
        expect(response.body.success).toBe(false);
        expect(response.body.errorMessage).toBe (CONSTANT.CATEGORY_ALREADY_EXISTS);
    });

    it("State admin creates category successfully", async () => {
        const response = await request.post(CONSTANT_API.CATEGORY_CREATE_API)
        .set("Authorization", `Bearer ${stateAdminToken}`)
        .send({
          categoryName: "vigadan",
          categoryType: "book",
          tenantId: "T001",
        });
        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe(CONSTANT.CATEGORY_CREATED);
        categoryId = response.body.resultObject.id;
    });

    it("Access category creation route without token", async () => {
        const response = await request.post(CONSTANT_API.CATEGORY_CREATE_API)
        .send({
            categoryName: "Chennai",
            categoryType: "book",
            tenantId: "T001",
        });
        expect(response.status).toBe(401); 
        expect(response.body.success).toBe(false);
        expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED); 
    });
});

describe("View Category",()=>{
    it("Super admin View Category successfully", async () => {
        const response = await request
        .get(
          `${CONSTANT_API.CATEGORY_VIEW_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&id=${data.CATEGORY_DATA.categoryOne._id}`
        )
        .set("Authorization", `Bearer ${superAdminToken}`)
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe(CONSTANT.CATEGORY_RETRIEVED );
      });
     
      it("State admin View Category successfully", async () => {
        const response = await request
        .get(
          `${CONSTANT_API.CATEGORY_VIEW_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&id=${data.CATEGORY_DATA.categoryOne._id}`
        )
        .set("Authorization", `Bearer ${stateAdminToken}`)
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe(CONSTANT.CATEGORY_RETRIEVED );
      });

      it("If access this route without token", async () => {
        const response = await request.get(
            `${CONSTANT_API.CATEGORY_VIEW_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&id=${data.CATEGORY_DATA.categoryOne._id}`
        ); 
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
    });
})

describe("Update Category", () => {
    it("Super admin update district successfully", async () => {
      const response = await request.put(
        `${CONSTANT_API.CATEGORY_UPDATE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&id=${data.CATEGORY_DATA.categoryOne._id}`
      )
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        categoryName: "Thulir sa",
        categoryType: "book",
      });
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(CONSTANT.CATEGORY_UPDATED);
    });
   
    it("Super admin update district with invalidId", async () => {
        const response = await request.put(
            `${CONSTANT_API.CATEGORY_UPDATE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&id=InvalidId`
          ) 
        .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        categoryName: "Thulir sa",
        categoryType: "book",
      });
      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.RECORD_NOT_FOUND);
    });

    it("Super admin update empty categoryName", async () => {
        const response = await request.put(
            `${CONSTANT_API.CATEGORY_UPDATE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&id=${data.CATEGORY_DATA.categoryOne._id}`
          )
          .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        categoryName: "",
        categoryType: "book",
      });
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.PLEASE_PROVIDE_CATEGORY_NAME);
    });

    it("If state admin update category successfully", async () => {
        const response = await request.put(
            `${CONSTANT_API.CATEGORY_UPDATE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&id=${data.CATEGORY_DATA.categoryOne._id}`
          )
          .set("Authorization", `Bearer ${stateAdminToken}`)
      .send({
        categoryName: "Thulliiir",
        categoryType: CONSTANT.PRODUCT_TYPE,
      });
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(CONSTANT.CATEGORY_UPDATED);
    });
    
    it("If access this route without token", async () => {
        const response = await request.get(
            `${CONSTANT_API.CATEGORY_VIEW_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&id=${data.CATEGORY_DATA.categoryOne._id}`
        ); 
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
    });
});

describe("Delete Category", () => { 
    it ("Super admin deletes category successfully", async () => {
        const response = await request
            .delete(`${CONSTANT_API.CATEGORY_DELETE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&id=${categoryId}`)
            .set("Authorization", `Bearer ${superAdminToken}`);
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe(CONSTANT.CATEGORY_DELETED);
    });
    
    it("Super admin delete category with invalidId", async () => {
        const response = await request.delete(`${CONSTANT_API.CATEGORY_DELETE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&id=${"670630dbfb6dd8aa5a2a65d2"}`)
        .set("Authorization", `Bearer ${superAdminToken}`)
      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.errorMessage).toBe(`Category ${CONSTANT.RECORD_DOES_NOT_FOUND}`);
    });
    

    it("If accessed this route without a token", async () => {
        const response = await request
            .delete(`${CONSTANT_API.CATEGORY_DELETE_API}?tenantId=${data.TENANT_DATA.dataOne.tenantId}&id=${categoryId}`); 
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
    });
});

describe("List Categories", () => {
  it("Super Admin access with category List", async () => {
    const response = await request.get(`${CONSTANT_API.CATEGORY_LIST_API}?categoryType=book`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.CATEGORY_LISTED}`
    );
  });

  it("Super Admin access with category List", async () => {
    const response = await request
    .get(`${CONSTANT_API.CATEGORY_LIST_API}?categoryType=bookjj`) 
    .set("Authorization", `Bearer ${superAdminToken}`);

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(
      `${CONSTANT.CATEGORY} ${CONSTANT.RECORD_DOES_NOT_FOUND}`
    );
  });

  it("State Admin access with category List", async () => {
    const response = await request.get(`${CONSTANT_API.CATEGORY_LIST_API}?categoryType=book`)
      .set("Authorization", `Bearer ${stateAdminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe(
      `${CONSTANT.CATEGORY_LISTED}`
    );
  })

  it("If access this route without token", async () => {
    const response = await request.get(`${CONSTANT_API.CATEGORY_LIST_API}`);
    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.errorMessage).toBe(CONSTANT.AUTH_FAILED);
  });
});
