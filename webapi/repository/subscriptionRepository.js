const subscription = require("../model/subscription");
const CONSTANT = require("../utils/const");
const mongoose = require("mongoose");
const { ObjectId } = mongoose.Types;
const subscriber = require("../model/subscriber");


const create = async (parameter) => {
  return await subscription.create(parameter);
}
const find = async (parameter) => {
  return await subscription.find(parameter).collation({ locale: "en", strength: 2 });
}

const findOne = async (parameter) => {
  return await subscription
    .findOne(parameter)
    .collation({ locale: "en", strength: 2 });
};

const findOneAndUpdate = async (parameter) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }
  return await subscription
    .findOneAndUpdate({ _id: parameter._id }, parameter, {
      new: true,
      runValidators: true,
    })
    .collation({ locale: "en", strength: 2 });
};

const findOneAndUpdateWithCheck = async ({parameter,query}) => {
  for (let key in parameter) {
    if (parameter[key] === undefined) {
      delete parameter[key];
    }
  }  
  return await subscription
  .findOneAndUpdate(query, parameter, {
    new: true,
    runValidators: true,
  })
  .collation({ locale: "en", strength: 2 });
};

const createSubscription = async (createParameter) => {
  return await subscription.create(createParameter);
};

const findSubscriptionAll = async (params, user) => {
  const filterQuery = [{ isActive: true }];
  const standardQuery = {
    isActive: true,
    ...(user?.userId?.tenantId?.tenantId && {
      tenantId: user?.userId?.tenantId?.tenantId,
    }),
  };

  if (params.subscriberName) {
    if (params.subscriberName?.trim()) {
      const names = params.subscriberName.split(" ");
      if (names.length == 1) {
        filterQuery.push({
          $or: [
            { "subscriberData.firstName": new RegExp(names[0], "i") },
            { "subscriberData.lastName": new RegExp(names[0], "i") },
          ],
        });
      }
      if (names.length > 1) {
        filterQuery.push(
          { "subscriberData.firstName": new RegExp(names[0], "i") },
          { "subscriberData.lastName": new RegExp(names[1], "i") }
        );
      }
    }
  }
  if (
    user?.districtIds &&
    Array.isArray(user?.districtIds) &&
    user?.districtIds.length > 0
  ) {
    const districtIdArray = user?.districtIds
      .map((d) => (d._id ? new ObjectId(d._id) : null))
      .filter(Boolean);
    if (districtIdArray.length > 0) {
      const isStateAdmin = user.roleId.role == CONSTANT.STATE_ADMIN_ROLE;
      if (isStateAdmin) {
        standardQuery.$or = [
          { districtId: { $in: districtIdArray } },
          { districtId: { $exists: false } },
          { districtId: null },
          { from: 'Portal' }
        ];
      } else {
        standardQuery.districtId = { $in: districtIdArray };
      }
    }
  }

  const fieldMappings = {
    subscription: "product.title",
    subscriber: "category.categoryName",
    email: "subscriberData.email",
    districtName: "district.districtName",
    stateName: "state.stateName",
    status: "status",
    subscriptionStatus: "subscriptionStatus",
    subscriptionType: "subscriptionType",
    price: "price",
    startDate: "startDate",
    autoRenewal: "autoRenewal",
    subUniqueId: "subUniqueId",
  };
  Object.entries(fieldMappings).forEach(([paramKey, dbField]) => {
    if (params[paramKey] === false || params[paramKey] === true) {
      filterQuery.push({
        [dbField]: params[paramKey],
      });
    } else if (params[paramKey]?.trim()) {
      filterQuery.push({
        [dbField]: new RegExp(params[paramKey], "i"),
      });
    }
  });

  if(params.isBulk!=undefined){
    filterQuery.push({numberOfSubscription:params.isBulk?{$gt :1}:{$eq:1}})
  }
  if(params.complaintStatus){
    filterQuery.push({complaintStatus:params.complaintStatus})
  }
  if(params.productId){
    filterQuery.push({productId:new ObjectId(params.productId)})
  }
  if(params.categoryId){
    filterQuery.push({categoryId:new ObjectId(params.categoryId)})
  }

  const query = { $and: filterQuery };

  
  const pipeline = [
    {
      $match: standardQuery,
    },
    {
      $lookup: {
        from: "product",
        let: { productId: "$productId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$productId"] } } },
          { $project: { _id: 1, title: 1, description: 1, price: 1 } },
        ],
        as: "product",
      },
    },
    {
      $lookup: {
        from: "category",
        let: { categoryId: "$categoryId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$categoryId"] } } },
          { $project: { _id: 1, categoryName: 1, categoryType: 1 } },
        ],
        as: "category",
      },
    },
    {
      $lookup: {
        from: "district",
        let: { districtId: "$districtId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$districtId"] } } },
          { $project: { _id: 1, districtName: 1, districtCode: 1 } },
        ],
        as: "district",
      },
    },
    {
      $lookup: {
        from: "state",
        let: { stateId: "$stateId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$stateId"] } } },
          { $project: { _id: 1, stateName: 1, stateCode: 1 } },
        ],
        as: "state",
      },
    },
    {
      $lookup: {
        from: "subscriber",
        let: { subscriptionId: "$_id" },
        pipeline: [
          {
            $match: { $expr: { $eq: ["$subscriptionId", "$$subscriptionId"] } },
          },
        ],
        as: "subscriberData",
      },
    },
    {
      $unwind: { path: "$subscriberData", preserveNullAndEmptyArrays: true },
    },
    {
      $unwind: { path: "$product", preserveNullAndEmptyArrays: true },
    },
    {
      $unwind: { path: "$category", preserveNullAndEmptyArrays: true },
    },
    {
      $unwind: { path: "$district", preserveNullAndEmptyArrays: true },
    },
    {
      $unwind: { path: "$state", preserveNullAndEmptyArrays: true },
    },
    {
      $match: query,
    },
    {
      $group: {
        _id: "$_id",
        createdAt: { $first: "$createdAt" },
        startDate: { $first: "$startDate" },
        subscriptionType: { $first: "$subscriptionType" },
        endDate: { $first: "$endDate" },
        price: { $first: "$price" },
        discountPercentage: { $first: "$discountPercentage" },
        totalPrice: { $first: "$totalPrice" },
        autoRenewal: { $first: "$autoRenewal" },
        subscriptionStatus: { $first: "$subscriptionStatus" },
        status: { $first: "$status" },
        numberOfSubscription: { $first: "$numberOfSubscription" },
        tenantId: { $first: "$tenantId" },
        isActive: { $first: "$isActive" },
        product: { $push: "$product" },
        category: { $push: "$category" },
        district: { $push: "$district" },
        state: { $push: "$state" },
        subscriberData: { $push: "$subscriberData" },
        testType: { $push: "$testType" },
        subUniqueId: { $first: "$subUniqueId" },
        extendedDate: { $first: "$extendedDate"},
        adminRemarks: { $first: "$adminRemarks" },
        complaint: { $first: "$complaint" },
        complaintStatus: { $first: "$complaintStatus" },
      },
    },
    {
      $project: {
        _id: 1,
        startDate: 1,
        subscriptionType: 1,
        endDate: 1,
        price: 1,
        discountPercentage: 1,
        totalPrice: 1,
        autoRenewal: 1,
        subscriptionStatus: 1,
        status: 1,
        numberOfSubscription: 1,
        tenantId: 1,
        isActive: 1,
        product: { $arrayElemAt: ["$product", 0] },
        category: { $arrayElemAt: ["$category", 0] },
        district: { $ifNull: [{ $arrayElemAt: ["$district", 0] }, ""] },
        state: { $arrayElemAt: ["$state", 0] },
        subscriberData: { $arrayElemAt: ["$subscriberData", 0] },
        subUniqueId: 1,
        testType: { $arrayElemAt: ["$testType", 0] },
        extendedDate: 1,
        adminRemarks: 1,
        complaint: 1,
        complaintStatus: 1,
      },
    },
    {
      $sort: { createdAt: -1, _id: -1 },
    },
  ];
  const result = await subscription.aggregate(pipeline);
  return result;
};

const createSubscriptionWithAll = async (payload) => {
  let Subscription;
  try {
    Subscription = await subscription.create(payload.subscriptionData);
    if (Subscription) {
      payload.subscriberData.subscriptionId = Subscription._id;
      await subscriber.create(payload.subscriberData);
      return Subscription;
    }
  } catch (error) {
    if (Subscription) {
      await subscription.deleteOne({ _id: Subscription._id });
    }
    throw error;
  }
};

const subscriptionWithAllData = async (parameter) => {
  const subscriptionDetails = await mongoose
    .model(CONSTANT.COLLECTION_SUBSCRIPTION)
    .aggregate([
      {
        $match: {
          _id: new ObjectId(parameter._id),
        },
      },
      {
        $lookup: {
          from: CONSTANT.COLLECTION_SUBSCRIBER,
          localField: "_id",
          foreignField: "subscriptionId",
          as: "subscriberDetails",
        },
      },
      {
        $unwind: {
          path: "$subscriberDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: CONSTANT.COLLECTION_CATEGORY,
          localField: "categoryId",
          foreignField: "_id",
          as: "categoryDetails",
        },
      },
      {
        $unwind: {
          path: "$categoryDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: CONSTANT.COLLECTION_PRODUCT,
          localField: "productId",
          foreignField: "_id",
          as: "productDetails",
        },
      },
      {
        $unwind: {
          path: "$productDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: CONSTANT.COLLECTION_DISTRICT,
          localField: "districtId",
          foreignField: "_id",
          as: "districtDetails",
        },
      },
      {
        $unwind: {
          path: "$districtDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
    ]);
  return subscriptionDetails[0];
};

const subscriptionActiveData = async (parameter) => {
  const currentDate = new Date();
  const sixMonthsFromNow = new Date();
  sixMonthsFromNow.setMonth(currentDate.getMonth() + 6);
  sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 1);
  sixMonthsFromNow.setDate(0);

  const subscriptions = await subscription.find({
    status: "Active",
    districtId: parameter,
  });
  const monthFormatter = new Intl.DateTimeFormat("en-US", { month: "long" });

  const result = Array.from({ length: 6 }, (_, i) => {
    const month = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + i,
      2
    );
    const monthName = monthFormatter.format(month);
    return { month: monthName, count: 0 };
  });

  subscriptions.forEach((subscription) => {
    const expiryDate = new Date(subscription.endDate);
    if (expiryDate >= currentDate && expiryDate <= sixMonthsFromNow) {
      const expiryMonthName = monthFormatter.format(expiryDate);
      const res = result.find((item) => item.month === expiryMonthName);
      if (res) {
        res.count++;
      }
    }
  });
  return result;
};
const subscriptionUpcomingData = async (districtId) => {
  if (!districtId) {
    throw new Error("District ID is required");
  }

  const currentDate = new Date();
  const sixMonthsFromNow = new Date();
  sixMonthsFromNow.setMonth(currentDate.getMonth() + 6);

  const subscriptions = await subscription.aggregate([
    {
      $match: {
        status: "Active",
        districtId: new ObjectId(districtId),
        endDate: {
          $gte: currentDate,
          $lte: sixMonthsFromNow,
        },
      },
    },
    {
      $lookup: {
        from: "product",
        localField: "productId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              title: 1,
              description: 1,
              price: 1,
            },
          },
        ],
        as: "product",
      },
    },
    {
      $lookup: {
        from: "category",
        localField: "categoryId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              categoryName: 1,
              categoryType: 1,
            },
          },
        ],
        as: "category",
      },
    },
    {
      $lookup: {
        from: "district",
        localField: "districtId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              districtName: 1,
              districtCode: 1,
            },
          },
        ],
        as: "district",
      },
    },
    {
      $lookup: {
        from: "state",
        localField: "stateId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              stateName: 1,
              stateCode: 1,
            },
          },
        ],
        as: "state",
      },
    },
    {
      $lookup: {
        from: "subscriber",
        localField: "_id",
        foreignField: "subscriptionId",
        as: "subscriberData",
      },
    },
    {
      $lookup: {
        from: "subscription",
        localField: "_id",
        foreignField: "_id",
        as: "subUniqueId",
      },
    },
    {
      $addFields: {
        product: { $arrayElemAt: ["$product", 0] },
        category: { $arrayElemAt: ["$category", 0] },
        district: { $arrayElemAt: ["$district", 0] },
        state: { $arrayElemAt: ["$state", 0] },
        subUniqueId: { $arrayElemAt: ["$subUniqueId.subUniqueId", 0] },
        subscriberData: { $arrayElemAt: ["$subscriberData", 0] },
      },
    },
    {
      $group: {
        _id: "$subscriptionStatus",
        count: { $sum: 1 },
        records: {
          $push: {
            _id: "$_id",
            startDate: "$startDate",
            endDate: "$endDate",
            subscriptionType: "$subscriptionType",
            price: "$price",
            autoRenewal: "$autoRenewal",
            status: "$status",
            subscriptionStatus: "$subscriptionStatus",
            numberOfSubscription: "$numberOfSubscription",
            tenantId: "$tenantId",
            isActive: "$isActive",
            product: "$product",
            category: "$category",
            subUniqueId: "$subUniqueId",
            district: "$district",
            state: "$state",
            subscriberData: "$subscriberData",
          },
        },
      },
    },
    {
      $project: {
        subscriptionStatus: "$_id",
        count: 1,
        records: 1,
        _id: 0,
      },
    },
  ]);

  const monthFormatter = new Intl.DateTimeFormat("en-US", { month: "long" });

  const result = Array.from({ length: 6 }, (_, index) => {
    const monthDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + index,
      1
    );
    return {
      month: monthFormatter.format(monthDate),
      subscriptions: [],
      count: 0,
    };
  });

  subscriptions.forEach((statusGroup) => {
    statusGroup.records.forEach((subscription) => {
      const expiryDate = new Date(subscription.endDate);
      const expiryMonth = monthFormatter.format(expiryDate);

      const monthBucket = result.find((item) => item.month === expiryMonth);
      if (monthBucket) {
        monthBucket.subscriptions.push(subscription);
        monthBucket.count++;
      }
    });
  });

  return result;
};

const getSubscriptionStatusCount = async (parameter) => {
  const possibleStatuses = ["OnHold", "Approved", "New"];
  const aggregationResult = await subscription.aggregate([
    {
      $match: parameter,
    },
    {
      $group: {
        _id: "$subscriptionStatus",
        count: { $sum: 1 },
      },
    },
  ]);

  const counts = aggregationResult.reduce((acc, { _id, count }) => {
    acc[_id] = count;
    return acc;
  }, {});

  return Object.keys(counts).length
    ? possibleStatuses.map((status) => ({
        subscriptionStatus: status,
        count: counts[status] || 0,
      }))
    : [];
};

const getSubscriptionStatus = async (parameter) => {
  const possibleStatuses = CONSTANT.POSSIBLE_STATUSES;
  const aggregationResult = await subscription.aggregate([
    {
      $match: parameter,
    },
    {
      $group: {
        _id: "$subscriptionStatus",
        count: { $sum: 1 },
        records: { $push: "$$ROOT" },
      },
    },
    {
      $project: {
        subscriptionStatus: "$_id",
        count: 1,
        records: 1,
        _id: 0,
      },
    },
    {
      $unwind: "$records",
    },
    {
      $lookup: {
        from: "product",
        let: { productId: "$records.productId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$productId"] } } },
          { $project: { _id: 1, title: 1, description: 1, price: 1 } },
        ],
        as: "records.product",
      },
    },
    {
      $lookup: {
        from: "category",
        let: { categoryId: "$records.categoryId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$categoryId"] } } },
          { $project: { _id: 1, categoryName: 1, categoryType: 1 } },
        ],
        as: "records.category",
      },
    },
    {
      $lookup: {
        from: "district",
        let: { districtId: "$records.districtId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$districtId"] } } },
          { $project: { _id: 1, districtName: 1, districtCode: 1 } },
        ],
        as: "records.district",
      },
    },
    {
      $lookup: {
        from: "state",
        let: { stateId: "$records.stateId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$stateId"] } } },
          { $project: { _id: 1, stateName: 1, stateCode: 1 } },
        ],
        as: "records.state",
      },
    },
    {
      $lookup: {
        from: "subscriber",
        let: { subscriptionId: "$records._id" },
        pipeline: [
          {
            $match: { $expr: { $eq: ["$subscriptionId", "$$subscriptionId"] } },
          },
        ],
        as: "records.subscriberData",
      },
    },
    {
      $addFields: {
        "records.product": { $arrayElemAt: ["$records.product", 0] },
        "records.category": { $arrayElemAt: ["$records.category", 0] },
        "records.district": { $arrayElemAt: ["$records.district", 0] },
        "records.state": { $arrayElemAt: ["$records.state", 0] },
        "records.subscriberData": {
          $arrayElemAt: ["$records.subscriberData", 0],
        },
      },
    },
    {
      $group: {
        _id: "$records._id",
        createdAt: { $first: "$records.createdAt" },
        startDate: { $first: "$records.startDate" },
        subscriptionType: { $first: "$records.subscriptionType" },
        endDate: { $first: "$records.endDate" },
        price: { $first: "$records.price" },
        discountPercentage: { $first: "$records.discountPercentage" },
        totalPrice: { $first: "$records.totalPrice" },
        autoRenewal: { $first: "$records.autoRenewal" },
        subscriptionStatus: { $first: "$records.subscriptionStatus" },
        status: { $first: "$records.status" },
        numberOfSubscription: { $first: "$records.numberOfSubscription" },
        tenantId: { $first: "$records.tenantId" },
        isActive: { $first: "$records.isActive" },
        product: { $push: "$records.product" },
        category: { $push: "$records.category" },
        district: { $push: "$records.district" },
        state: { $push: "$records.state" },
        subscriberData: { $push: "$records.subscriberData" },
        testType: { $push: "$records.testType" },
        subUniqueId: { $first: "$records.subUniqueId" },
      },
    },
    {
      $project: {
        _id: 1,
        startDate: 1,
        subscriptionType: 1,
        endDate: 1,
        price: 1,
        discountPercentage: 1,
        totalPrice: 1,
        autoRenewal: 1,
        subscriptionStatus: 1,
        status: 1,
        numberOfSubscription: 1,
        tenantId: 1,
        isActive: 1,
        subUniqueId: 1,
        product: { $arrayElemAt: ["$product", 0] },
        category: { $arrayElemAt: ["$category", 0] },
        district: { $arrayElemAt: ["$district", 0] },
        state: { $arrayElemAt: ["$state", 0] },
        subscriberData: { $arrayElemAt: ["$subscriberData", 0] },
        testType: { $arrayElemAt: ["$testType", 0] },
      },
    },
    {
      $group: {
        _id: "$subscriptionStatus",
        count: { $sum: 1 },
        records: { $push: "$$ROOT" },
      },
    },
    {
      $project: {
        subscriptionStatus: "$_id",
        count: 1,
        records: 1,
      },
    },
  ]);
  const resultsMap = aggregationResult.reduce(
    (acc, { subscriptionStatus, count, records }) => {
      acc[subscriptionStatus] = { count, records };
      return acc;
    },
    {}
  );

  return Object.keys(resultsMap).length
    ? possibleStatuses.map((status) => ({
        subscriptionStatus: status,
        count: resultsMap[status]?.count || 0,
        records: resultsMap[status]?.records || [],
      }))
    : [];
};

const getSubscriptionStatusCountByState = async (parameter) => {
  const possibleStatuses = ["OnHold", "Approved", "New"];
  const aggregationResult = await subscription.aggregate([
    {
      $match: parameter,
    },
    {
      $group: {
        _id: "$subscriptionStatus",
        count: { $sum: 1 },
      },
    },
  ]);

  const counts = aggregationResult.reduce((acc, { _id, count }) => {
    acc[_id] = count;
    return acc;
  }, {});
  return Object.keys(counts).length
    ? possibleStatuses.map((status) => ({
        subscriptionStatus: status,
        count: counts[status] || 0,
      }))
    : [];
};

const findLastSubscriptionByDistrict = async (districtId) => {
  // Fetch the last subscription sorted by subUniqueId
  const lastSubscription = await subscription
    .findOne({ districtId }) // Filter by district ID
    .sort({ subUniqueId: -1 }) // Sort descending by subUniqueId
    .exec();
  return lastSubscription;
};

const getSubscriptionStatusByState = async (parameter) => {
  const possibleStatuses = CONSTANT.POSSIBLE_STATUSES;
  const aggregationResult = await subscription.aggregate([
    {
      $match: parameter,
    },
    {
      $group: {
        _id: "$subscriptionStatus",
        count: { $sum: 1 },
        records: { $push: "$$ROOT" },
      },
    },
    {
      $project: {
        subscriptionStatus: "$_id",
        count: 1,
        records: 1,
        _id: 0,
      },
    },
    {
      $unwind: "$records",
    },
    {
      $lookup: {
        from: "product",
        let: { productId: "$records.productId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$productId"] } } },
          { $project: { _id: 1, title: 1, description: 1, price: 1 } },
        ],
        as: "records.product",
      },
    },
    {
      $lookup: {
        from: "category",
        let: { categoryId: "$records.categoryId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$categoryId"] } } },
          { $project: { _id: 1, categoryName: 1, categoryType: 1 } },
        ],
        as: "records.category",
      },
    },

    {
      $lookup: {
        from: "district",
        let: { districtId: "$records.districtId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$districtId"] } } },
          { $project: { _id: 1, districtName: 1, districtCode: 1 } },
        ],
        as: "records.district",
      },
    },
    {
      $lookup: {
        from: "state",
        let: { stateId: "$records.stateId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$stateId"] } } },
          { $project: { _id: 1, stateName: 1, stateCode: 1 } },
        ],
        as: "records.state",
      },
    },
    {
      $lookup: {
        from: "subscriber",
        let: { subscriptionId: "$records._id" },
        pipeline: [
          {
            $match: { $expr: { $eq: ["$subscriptionId", "$$subscriptionId"] } },
          },
        ],
        as: "records.subscriberData",
      },
    },
    {
      $addFields: {
        "records.product": { $arrayElemAt: ["$records.product", 0] },
        "records.category": { $arrayElemAt: ["$records.category", 0] },
        "records.district": { $arrayElemAt: ["$records.district", 0] },
        "records.state": { $arrayElemAt: ["$records.state", 0] },
        "records.subscriberData": {
          $arrayElemAt: ["$records.subscriberData", 0],
        },
      },
    },
    {
      $group: {
        _id: "$records._id",
        createdAt: { $first: "$records.createdAt" },
        startDate: { $first: "$records.startDate" },
        subscriptionType: { $first: "$records.subscriptionType" },
        endDate: { $first: "$records.endDate" },
        price: { $first: "$records.price" },
        discountPercentage: { $first: "$records.discountPercentage" },
        totalPrice: { $first: "$records.totalPrice" },
        autoRenewal: { $first: "$records.autoRenewal" },
        subscriptionStatus: { $first: "$records.subscriptionStatus" },
        status: { $first: "$records.status" },
        numberOfSubscription: { $first: "$records.numberOfSubscription" },
        tenantId: { $first: "$records.tenantId" },
        isActive: { $first: "$records.isActive" },
        product: { $push: "$records.product" },
        category: { $push: "$records.category" },
        district: { $push: "$records.district" },
        state: { $push: "$records.state" },
        subscriberData: { $push: "$records.subscriberData" },
        testType: { $push: "$records.testType" },
        subUniqueId: { $first: "$records.subUniqueId" },
      },
    },
    {
      $project: {
        _id: 1,
        startDate: 1,
        subscriptionType: 1,
        endDate: 1,
        price: 1,
        discountPercentage: 1,
        totalPrice: 1,
        autoRenewal: 1,
        subscriptionStatus: 1,
        status: 1,
        numberOfSubscription: 1,
        tenantId: 1,
        isActive: 1,
        subUniqueId: 1,
        product: { $arrayElemAt: ["$product", 0] },
        category: { $arrayElemAt: ["$category", 0] },
        district: { $arrayElemAt: ["$district", 0] },
        state: { $arrayElemAt: ["$state", 0] },
        subscriberData: { $arrayElemAt: ["$subscriberData", 0] },
      },
    },
    {
      $group: {
        _id: "$subscriptionStatus",
        count: { $sum: 1 },
        records: { $push: "$$ROOT" },
      },
    },
    {
      $project: {
        subscriptionStatus: "$_id",
        count: 1,
        records: 1,
      },
    },
  ]);

  const resultsMap = aggregationResult.reduce(
    (acc, { subscriptionStatus, count, records }) => {
      acc[subscriptionStatus] = { count, records };
      return acc;
    },
    {}
  );

  return possibleStatuses.map((status) => ({
    subscriptionStatus: status,
    count: resultsMap[status]?.count || 0,
    records: resultsMap[status]?.records || [],
  }));
};

const listExpiringSubscriptionCountByNextSixMonths = async (params) => {
  const now = new Date();
  const sixMonthsLater = new Date();
  sixMonthsLater.setMonth(now.getMonth() + 6);

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const pipeline = [
    {
      $match: {
        endDate: { $gte: now, $lte: sixMonthsLater },
        isActive: true,
        ...params,
      },
    },
    {
      $lookup: {
        from: "product",
        localField: "productId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              title: 1,
              description: 1,
              price: 1,
            },
          },
        ],
        as: "product",
      },
    },
    {
      $lookup: {
        from: "category",
        localField: "categoryId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              categoryName: 1,
              categoryType: 1,
            },
          },
        ],
        as: "category",
      },
    },
    {
      $lookup: {
        from: "district",
        localField: "districtId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              districtName: 1,
              districtCode: 1,
            },
          },
        ],
        as: "district",
      },
    },
    {
      $lookup: {
        from: "state",
        localField: "stateId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              stateName: 1,
              stateCode: 1,
            },
          },
        ],
        as: "state",
      },
    },
    {
      $lookup: {
        from: "subscriber",
        localField: "_id",
        foreignField: "subscriptionId",
        as: "subscriberData",
      },
    },
    {
      $lookup: {
        from: "subscription",
        localField: "subUniqueId",
        foreignField: "subscriptionId",
        as: "subUniqueId",
      },
    },
    {
      $addFields: {
        product: { $arrayElemAt: ["$product", 0] },
        category: { $arrayElemAt: ["$category", 0] },
        district: { $arrayElemAt: ["$district", 0] },
        state: { $arrayElemAt: ["$state", 0] },
        subscriberData: { $arrayElemAt: ["$subscriberData", 0] },
        subUniqueId: { $arrayElemAt: ["$subUniqueId", 0] },
      },
    },
    {
      $project: {
        year: { $year: "$endDate" },
        month: { $month: "$endDate" },
      },
    },
    {
      $group: {
        _id: { year: "$year", month: "$month" },
        count: { $sum: 1 },
      },
    },
    {
      $group: {
        _id: null,
        data: {
          $push: {
            month: "$_id.month",
            year: "$_id.year",
            count: "$count",
          },
        },
      },
    },
    {
      $set: {
        data: {
          $concatArrays: [
            {
              $map: {
                input: { $range: [0, 6] },
                as: "offset",
                in: {
                  month: {
                    $add: [
                      { $mod: [{ $add: [now.getMonth(), "$$offset"] }, 12] },
                      1,
                    ],
                  },
                  year: {
                    $add: [
                      now.getFullYear(),
                      {
                        $floor: {
                          $divide: [{ $add: [now.getMonth(), "$$offset"] }, 12],
                        },
                      },
                    ],
                  },
                  count: 0,
                },
              },
            },
            "$data",
          ],
        },
      },
    },
    {
      $unwind: "$data",
    },
    {
      $group: {
        _id: { month: "$data.month", year: "$data.year" },
        count: { $max: "$data.count" },
      },
    },
    {
      $sort: { "_id.year": 1, "_id.month": 1 },
    },
    {
      $project: {
        _id: 0,
        month: { $arrayElemAt: [months, { $subtract: ["$_id.month", 1] }] },
        count: "$count",
      },
    },
  ];
  const result = await subscription.aggregate(pipeline);
  return result;
};

const listExpiringSubscriptionDetailsByNextSixMonths = async (params) => {
  const now = new Date();
  const sixMonthsLater = new Date();
  sixMonthsLater.setMonth(now.getMonth() + 6);

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const pipeline = [
    {
      $match: {
        endDate: { $gte: now, $lte: sixMonthsLater },
        isActive: true,
        ...params,
      },
    },
    {
      $lookup: {
        from: "product",
        localField: "productId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              title: 1,
              description: 1,
              price: 1,
            },
          },
        ],
        as: "product",
      },
    },
    {
      $lookup: {
        from: "category",
        localField: "categoryId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              categoryName: 1,
              categoryType: 1,
            },
          },
        ],
        as: "category",
      },
    },
    {
      $lookup: {
        from: "district",
        localField: "districtId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              districtName: 1,
              districtCode: 1,
            },
          },
        ],
        as: "district",
      },
    },
    {
      $lookup: {
        from: "state",
        localField: "stateId",
        foreignField: "_id",
        pipeline: [
          {
            $project: {
              stateName: 1,
              stateCode: 1,
            },
          },
        ],
        as: "state",
      },
    },
    {
      $lookup: {
        from: "subscriber",
        localField: "_id",
        foreignField: "subscriptionId",
        as: "subscriberData",
      },
    },
    {
      $addFields: {
        product: { $arrayElemAt: ["$product", 0] },
        category: { $arrayElemAt: ["$category", 0] },
        district: { $arrayElemAt: ["$district", 0] },
        state: { $arrayElemAt: ["$state", 0] },
        subscriberData: { $arrayElemAt: ["$subscriberData", 0] },
      },
    },
    {
      $project: {
        year: { $year: "$endDate" },
        month: { $month: "$endDate" },
        subscription: {
          _id: "$_id",
          startDate: "$startDate",
          endDate: "$endDate",
          subscriptionType: "$subscriptionType",
          price: "$price",
          discountPercentage: "$discountPercentage",
          totalPrice: "$totalPrice",
          autoRenewal: "$autoRenewal",
          status: "$status",
          subscriptionStatus: "$subscriptionStatus",
          numberOfSubscription: "$numberOfSubscription",
          tenantId: "$tenantId",
          isActive: "$isActive",
          product: "$product",
          category: "$category",
          district: "$district",
          state: "$state",
          subscriberData: "$subscriberData",
          subUniqueId: "$subUniqueId",
        },
      },
    },
    {
      $group: {
        _id: { year: "$year", month: "$month" },
        subscriptions: { $push: "$subscription" },
        count: { $sum: 1 },
      },
    },
    {
      $group: {
        _id: null,
        data: {
          $push: {
            month: "$_id.month",
            year: "$_id.year",
            count: "$count",
            subscriptions: "$subscriptions",
          },
        },
      },
    },
    {
      $set: {
        data: {
          $concatArrays: [
            {
              $map: {
                input: { $range: [0, 6] },
                as: "offset",
                in: {
                  month: {
                    $add: [
                      { $mod: [{ $add: [now.getMonth(), "$$offset"] }, 12] },
                      1,
                    ],
                  },
                  year: {
                    $add: [
                      now.getFullYear(),
                      {
                        $floor: {
                          $divide: [{ $add: [now.getMonth(), "$$offset"] }, 12],
                        },
                      },
                    ],
                  },
                  count: 0,
                  subscriptions: [],
                },
              },
            },
            "$data",
          ],
        },
      },
    },
    {
      $unwind: "$data",
    },
    {
      $group: {
        _id: { month: "$data.month", year: "$data.year" },
        count: { $max: "$data.count" },
        subscriptions: { $push: "$data.subscriptions" },
      },
    },
    {
      $sort: { "_id.year": 1, "_id.month": 1 },
    },
    {
      $project: {
        _id: 0,
        month: { $arrayElemAt: [months, { $subtract: ["$_id.month", 1] }] },
        count: "$count",
        subscriptions: {
          $reduce: {
            input: "$subscriptions",
            initialValue: [],
            in: { $concatArrays: ["$$value", "$$this"] },
          },
        },
      },
    },
  ];
  const result = await subscription.aggregate(pipeline);
  return result;
};

const countByDistricts = async (parameter) => {
  let filter = {
    isActive: true,
    status: "Active",
  };

  if (parameter.stateIds) {
    filter.stateId = { $in: parameter.stateIds };
  }
  if (parameter.districtId) {
    filter.districtId = parameter.districtId;
  }

  try {
    const result = await subscription.aggregate([
      {
        $match: filter,
      },
      {
        $lookup: {
          from: CONSTANT.COLLECTION_DISTRICT,
          localField: "districtId",
          foreignField: "_id",
          as: "districtDetails",
        },
      },
      { $unwind: "$districtDetails" },
      {
        $match: {
          "districtDetails.isActive": true,
        },
      },
      {
        $lookup: {
          from: CONSTANT.COLLECTION_STATE,
          localField: "stateId",
          foreignField: "_id",
          as: "stateDetails",
        },
      },
      { $unwind: "$stateDetails" },
      {
        $group: {
          _id: {
            stateId: "$stateId",
            districtId: "$districtId",
          },
          stateName: { $first: "$stateDetails.stateName" },
          districtName: { $first: "$districtDetails.districtName" },
          districtCode: { $first: "$districtDetails.districtCode" },
          subscriptionsCount: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: "$_id.stateId",
          stateName: { $first: "$stateName" },
          districts: {
            $push: {
              districtId: "$_id.districtId",
              districtName: "$districtName",
              districtCode: "$districtCode",
              subscriptionsCount: "$subscriptionsCount",
            },
          },
        },
      },
    ]);

    return result;
  } catch (err) {
    console.error("Error in aggregation:", err);
  }
};

const updateMany =({subscriptionIds,subscriptionStatus,remark})=>{
  return subscription.updateMany(
    { _id: { $in: subscriptionIds } },
    {
      $set: {
        subscriptionStatus,
        remark,
      },
    }
  );

}
const getUserCountWithTopic = async (parameter) => {
  const query = [
    { $match: {...parameter}},
    {
      $lookup : {
        from: CONSTANT.COLLECTION_PRODUCT,
        localField: "productId",
        foreignField: "_id",
        as: "ProductDetails"
      }
    },
    {
      $unwind: "$ProductDetails"
    },
    {
      $group: {
        _id: "$ProductDetails.title",
        count: { $sum: 1 }
      },
    },
    {
      $sort: { count: -1 }
    }
  ];
  const result = await subscription.aggregate(query) 
  return result 
}

const getSubscriptionListByTopic = async (parameter,title) => {
  const query = [
    { $match: { ...parameter }},
    { $lookup: {
      from : CONSTANT.COLLECTION_PRODUCT,
      localField: "productId",
      foreignField: "_id",
      as: "product"
    }
    },
    {
      $lookup : {
        from: CONSTANT.COLLECTION_STATE,
        localField: "stateId",
        foreignField: "_id",
        as: "state"
      }
    },
        {
      $lookup: {
        from: "subscriber",
        localField: "_id",
        foreignField: "subscriptionId",
        as: "subscriberData",
      },
    },
    {
      $lookup: {
        from: CONSTANT.COLLECTION_DISTRICT,
        localField: "districtId",
        foreignField: "_id",
        as: "district"
      }
    },
    {
      $lookup : {
        from: CONSTANT.COLLECTION_CATEGORY,
        localField: "categoryId",
        foreignField: "_id",
        as: "category"
      }
    },
    {
      $unwind: "$district"
    },
    {
      $unwind : "$subscriberData"
    },
    {
      $unwind: "$product"
    },
    {
      $unwind :  "$state"
    },
    {
      $unwind: "$category"
    },
    {
      $match: { "product.title": title }
    },
{
      $group: {
        _id: "$_id",
        testType: { $first: "$testType" },
        subscriptionType: { $first: "$subscriptionType" },
        status: { $first: "$status"},
        startDate: { $first: "$startDate" },
        endDate: { $first: "$endDate" },
        subscriptionStatus: { $first: "$subscriptionStatus" },
        price: { $first: "$price" },
        discountPercentage: { $first: "$discountPercentage" },
        totalPrice: { $first: "$totalPrice" },
        numberOfSubscription: { $first: "$numberOfSubscription" },
        nameOfInstitution: { $first: "$nameOfInstitution" },
        headOfInstitution: { $first: "$headOfInstitution" },
        autoRenewal: { $first: "$autoRenewal" },
        state: { $first: "$state" },             
        district: { $first: "$district" },       
        product: { $first: "$product" },         
        subscriberData: { $first: "$subscriberData" },
        subUniqueId: { $first: "$subUniqueId" },
        category: { $first: "$category" }
      }
    }
  ];
  const result = await subscription.aggregate(query);
  return result
}

const getLastCreatedDate = async (filter = {}) => {
  try {
    const lastSubscription = await subscription
      .findOne(filter)
      .sort({ createdAt: -1 })
      .select('createdAt')
      .collation({ locale: "en", strength: 2 });
    
    return lastSubscription ? lastSubscription.createdAt : null;
  } catch (error) {
    throw new Error(`Error getting last created date: ${error.message}`);
  }
};

const getLastCreatedSubscription = async (filter = {}) => {
  try {
    const lastSubscription = await subscription
      .findOne(filter)
      .sort({ createdAt: -1 })
      .collation({ locale: "en", strength: 2 });
    
    return lastSubscription;
  } catch (error) {
    throw new Error(`Error getting last created subscription: ${error.message}`);
  }
};



module.exports = {
  find,
  findOne,
  createSubscription,
  findOneAndUpdate,
  findSubscriptionAll,
  createSubscriptionWithAll,
  subscriptionWithAllData,
  findOneAndUpdateWithCheck,
  getSubscriptionStatusCount,
  getSubscriptionStatus,
  getSubscriptionStatusCountByState,
  getSubscriptionStatusByState,
  subscriptionActiveData,
  subscriptionUpcomingData,
  findLastSubscriptionByDistrict,
  listExpiringSubscriptionCountByNextSixMonths,
  listExpiringSubscriptionDetailsByNextSixMonths,
  countByDistricts,
  updateMany,
  getUserCountWithTopic,
  getSubscriptionListByTopic,
  create,
  getLastCreatedDate,
  getLastCreatedSubscription
};
