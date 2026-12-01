const path = require("path");
const { mongoose } = require("mongoose");
const { fetchOrders } = require("../../utils/helperMethods");
const categoryRepository = require("../../repository/categoryRepository");
const productRepository = require("../../repository/productRepository");
const subscriptionService = require("../../service/subscriptionService");
const CONSTANT = require("../../utils/const");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const categories = [
  {
    categoryName: "thulir-talent-test",
    categoryType: "PRODUCT_TYPE",
    tenantId: "T001",
    userId: "6703a6edd17947ed0d56b41f",
    product: [
      {
        title: "Thulir",
        description: "Thulir Talent Test Product",
        price: 500,
        categoryId: null,
        tenantId: "T001",
        stateId: "6703a6edd17947ed0d56b418",
      },
      {
        title: "Jantar Mantar",
        description: "Jantar Mantar Product",
        price: 300,
        categoryId: null,
        tenantId: "T001",
        stateId: "6703a6edd17947ed0d56b418",
      },
    ],
  },
  {
    categoryName: "Magazine - Vignana Siragu",
    categoryType: "PRODUCT_TYPE",
    tenantId: "T001",
    userId: "6703a6edd17947ed0d56b41f",
    product: [
      {
        title: "விரியும் பரபஞ்சம்",
        description: "விரியும் பரபஞ்சம் Product",
        price: 150,
        categoryId: null,
        tenantId: "T001",
        stateId: "6703a6edd17947ed0d56b418",
        productId: 7078,
      },
      {
        title: "Vignana Siragu-book – விஞ்ஞான சிறகு",
        description: "Vignana Siragu-book – விஞ்ஞான சிறகு Product",
        price: 150,
        categoryId: null,
        tenantId: "T001",
        stateId: "6703a6edd17947ed0d56b418",
        productId: 2888 ,
      },
    ],
  },
  {
    categoryName: "Magazine - Arivu Thenral",
    categoryType: "PRODUCT_TYPE",
    tenantId: "T001",
    userId: "6703a6edd17947ed0d56b41f",
    product: [
      {
        title: "Arivu Thenral",
        description: "Arivu Thenral Product",
        price: 100,
        categoryId: null,
        tenantId: "T001",
        stateId: "6703a6edd17947ed0d56b418",
        productId: 3254 ,
      }
    ],
  },
  {
    categoryName: "Magazine - Puthu Vizhuthu",
    categoryType: "PRODUCT_TYPE",
    tenantId: "T001",
    userId: "6703a6edd17947ed0d56b41f",
    product: [],
  },
  {
    categoryName: "Magazine - Kuzhanthaikal Thulir",
    categoryType: "PRODUCT_TYPE",
    tenantId: "T001",
    userId: "6703a6edd17947ed0d56b41f",
    product: [
      {
        title:"Kuzhanthaikal Thulir",
        description:"Kuzhanthaikal Thulir Product",
        price:220,
        categoryId:null,
        tenantId:"T001",
        stateId:"6703a6edd17947ed0d56b418",
        productId:7606
      }
    ],
  },
  {
    categoryName: "Magazine - Thulir",
    categoryType: "PRODUCT_TYPE",
    tenantId: "T001",
    userId: "6703a6edd17947ed0d56b41f",
    product: [
      {
        title: "Thulir Ariviyal katturaikal / துளிர் அறிவியல் கட்டுரைகள்",
        description: "Thulir Ariviyal katturaikal / துளிர் அறிவியல் கட்டுரைகள் Product",
        price: 150,
        categoryId: null,
        tenantId: "T001",
        stateId: "6703a6edd17947ed0d56b418",
        productId:3576
      },
      {
        title: "Thulir-book (துளிர்)",
        description: "Thulir-book (துளிர்) Product",
        price: 200,
        categoryId: null,
        tenantId: "T001",
        stateId: "6703a6edd17947ed0d56b418",
        productId:2705
      }
    ],
  },
];

const orderFetchParams = {
  id: CONSTANT.TNSF_PRODUCT_ID, // Array of product IDs
  status: "completed",
};

const extractAndSaveThulirTalentTests = async () => {
  try {
    const orders = await fetchOrders(orderFetchParams);
    if (!orders.length) {
      return;
    }
    for (const order of orders) {
      if (!order || typeof order !== "object") return null;
      await subscriptionService.subscriptionWebhook(order);
    }
  } catch (err) {
    console.error("Error extracting Thulir Talent Tests:", err.message);
    if (err.name === "ValidationError") {
      console.error("Validation details:", err.message);
    }
  }
};

const createCategory = async () => {
  try {
    const createdCategories = [];

    for (const categoryData of categories) {
      // Check if category already exists
      const exists = await categoryRepository.findOne({
        categoryName: categoryData.categoryName,
        tenantId: categoryData.tenantId,
      });

      if (exists) {
        console.log(`Category already exists: ${categoryData.categoryName}`);
        createdCategories.push(exists);
        continue;
      }

      // Create new category
      const category = await categoryRepository.createCategory(categoryData);
      category.createdBy = categoryData.userId;
      category.updatedBy = categoryData.userId;
      category.createdAt = Date.now();
      category.updatedAt = Date.now();
      await category.save();
      console.log(
        `Category created successfully: ${categoryData.categoryName}`
      );
      createdCategories.push(category);
    }

    return createdCategories;
  } catch (err) {
    console.log(err);
    
    console.error("Error creating categories:", err.message);
    throw err;
  }
};

const createProduct = async () => {
  try {
    const createdCategories = await createCategory();
    const createdProducts = [];

    // Process products for each category
    for (const categoryData of categories) {
      // Find the matching category from created categories
      const category = createdCategories.find(
        (cat) => cat.categoryName === categoryData.categoryName
      );

      if (!category) {
        console.log(`Category not found: ${categoryData.categoryName}`);
        continue;
      }
      console.log(
        `Processing products for category: ${category.categoryName} (ID: ${category._id})`
      );

      // Process products for this category
      if (categoryData.product && Array.isArray(categoryData.product)) {
        for (const productData of categoryData.product) {
          productData.categoryId = category._id;

          // Check if product exists by title only (not tied to category)
          const exists = await productRepository.findOne({
            title: productData.title,
          });

          if (exists) {
            console.log(
              `Product already exists in db: ${productData.title} - Skipping`
            );
            createdProducts.push(exists);
            continue;
          }

          // Product doesn't exist, create it
          const createdProduct = await productRepository.createProduct(
            productData
          );
          createdProduct.createdBy = categoryData.userId;
          createdProduct.updatedBy = categoryData.userId;
          await createdProduct.save();
          createdProducts.push(createdProduct);
          console.log(
            `Created product: ${productData.title} under category: ${category.categoryName}`
          );
        }
      }
    }

    console.log(`Total products processed: ${createdProducts.length}`);
    return createdProducts;
  } catch (err) {
    console.error("Error creating products:", err.message);
    throw err;
  }
};

const main = async () => {
  mongoose
    .connect(process.env.MONGODB)
    .then(() => {})
    .catch((err) => console.error("MongoDB connection error:", err.message));
  try {
    const productWithCategories = await createProduct();
    await extractAndSaveThulirTalentTests(productWithCategories);
    console.log("Thulir Talent Tests extraction completed.");
  } catch (err) {
    console.error("Main execution error:", err.message);
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log("MongoDB connection closed");
    }
    process.exit(0);
  }
};

if (require.main === module) {
  main();
}
