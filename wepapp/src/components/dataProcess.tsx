import React, { useState, useCallback, useMemo } from "react";
import { Input, DatePicker, Select, Switch, Form } from "antd";
import { EditableProps } from "../types/subscriptionTypes";

export const DataProcessor = {
  // Validation helpers
  validateSubscription(item: any, allCategoryList: any) {
    const isValidSubscription = allCategoryList.find(
      (book: any) =>
        book.title === item.subscribe && item.subscriptionMode === book.categoryName,
    );
    return isValidSubscription
      ? [isValidSubscription.title, isValidSubscription.price]
      : [undefined, 0];
  },

  // Data transformation helpers
  getSubscriptionType(subscriptionType: any) {
    if (subscriptionType === "Yearly" || subscriptionType === "Life") {
      return subscriptionType;
    }
    return "Yearly"; // default
  },

  calculateEndDate(item: any, convertExcelDate: any, dayjs: any) {
    
    if (item.subscriptionType === "Life") {
      return convertExcelDate(item.startDate,1).add(10, "year").format("YYYY-MM-DD");
    }
    if ( item.subscriptionType === "Yearly" || !item.endDate) {
      return convertExcelDate(item.startDate,1).add(1, "year").format("YYYY-MM-DD");
    }

    return convertExcelDate(item.endDate, 0);
  },

  getTestTypeData(subscriptionMode: any, testType: any) {
    if (subscriptionMode !== "TEST") {
      return "No Data";
    }

    return {
      offline: testType === "Offline",
      online: testType !== "Offline",
    };
  },

  getTypeData(type: string) {
    if (type !== "Bulk" && type !== "Single") {
      return undefined;
    }
    return {
      single: type === "Single",
      bulk: type !== "Single",
    };
  },

  getBulkSpecificData(type: string, item: any, field: any) {
    return type === "Bulk" ? item[field] : "No Data";
  },

  getAutoRenewal(autoRenewal: string) {
    return autoRenewal === "Yes";
  },

  // Side effect handlers
  handleSideEffects(item: any, setSubscriptionType: any, setOrderType: any) {
    if (item.subscriptionMode !== "TEST") {
      setSubscriptionType(item.subscriptionMode);
    }

    if (item.type === "Bulk") {
      setOrderType("Bulk");
    }
  },
  getTotalPrice(
    comparison: boolean,
    price: number,
    noOfSubscription: any,
    discountPercentage: number,
  ) {
    if (comparison && noOfSubscription > 1) {
      return (
        Math.round(price * noOfSubscription) -
        price * noOfSubscription * (discountPercentage / 100)
      );
    }
    return Math.round(price * 1 - (price / 100) * discountPercentage);
  },
  transformDataItem(
    item: any,
    index: any,
    dependencies: any,
    setPrice: any,
    setDiscountPercentage: any,
  ) {
    const { allCategoryList, authValues, convertExcelDate, dayjs } = dependencies;
    const [subscribe, price] = this.validateSubscription(item, allCategoryList);
    item.subscribe = subscribe;
    item.price = price;
    setPrice(price);
    setDiscountPercentage(item.discountPercentage ? Number(item.discountPercentage) : 0);    
    return {
      key: String(index),
      subscriptionType: this.getSubscriptionType(item.subscriptionType),
      startDate: item.startDate ? convertExcelDate(item.startDate, 0)
        : dayjs().format("YYYY-MM-DD"),
      endDate: this.calculateEndDate(item, convertExcelDate, dayjs),
      testType: this.getTestTypeData(item.subscriptionMode, item.testType),
      type: this.getTypeData(item.type),
      noOfSubscription: this.getBulkSpecificData(item.type, item, "noOfSubscription"),
      nameOfInstitution: this.getBulkSpecificData(item.type, item, "nameOfInstitution"),
      headOfInstitution: this.getBulkSpecificData(item.type, item, "headOfInstitution"),
      autoRenewal: this.getAutoRenewal(item.autoRenewal),
      price,
      discountPercentage: item.discountPercentage ? Number(item.discountPercentage) : 0,
      totalPrice:
        this.getTotalPrice(
          item.type == "Bulk",
          price,
          item.noOfSubscription,
          item.discountPercentage ? Number(item.discountPercentage) : 0,
        ) || 0,
      district: authValues?.districtList?.[0]?.districtName,
      firstName: item.firstName || undefined,
      lastName: item.lastName || undefined,
      gender: item.gender || undefined,
      email: item.email || undefined,
      phoneNumber: item.phoneNumber || undefined,
      address: item.address || undefined,
      city: item.city || undefined,
      state: item.state || undefined,
      pinCode: item.pincode || undefined,
      subscribe,
      subscriptionMode: item.subscriptionMode || undefined,
    };
  },
  populateTheData(parsedData: any, dependencies: any, stateMethods: any) {
    const {
      setSubscriptionType,
      setOrderType,
      setUserData,
      setTotalData,
      setPrice,
      setDiscountPercentage,
    } = stateMethods;
    const newData = parsedData.map((item: any, index: any) => {
      this.handleSideEffects(item, setSubscriptionType, setOrderType);
      return this.transformDataItem(
        item,
        index,
        dependencies,
        setPrice,
        setDiscountPercentage,
      );
    });
    setUserData(newData);
    setTotalData(newData.length);
  },
};



export const EditableCell: React.FC<EditableProps> = ({
  editing,
  dataIndex,
  title,
  inputType,
  record,
  index,
  dropdownData = [],
  orderType,
  price = 0,
  discountPercentage = 0,
  bookCount = 1,
  subscriptionType,
  setDiscountPercentage,
  setBookCount,
  handleChange,
  ...restProps
}) => {
  const getInput = () => {
    switch (inputType) {
      case "text": {
        if (orderType === "Single") {
          if (
            dataIndex === "noOfSubscription" ||
            dataIndex === "headOfInstitution" ||
            dataIndex === "nameOfInstitution"
          ) {
            return <Input disabled />;
          }
        }

        if (dataIndex === "price") {
          return <Input type="number" value={price} disabled />;
        }

        if (dataIndex === "discountPercentage") {
          return (
            <Input
              type="number"
              value={discountPercentage}
              onChange={(e) => {
                const value = e.target.value ? Number(e.target.value) : 0;
                setDiscountPercentage?.(value);
              }}
              placeholder="Enter Discount Percentage"
              min={0}
              max={100}
            />
          );
        }

        if (dataIndex === "totalPrice") {
          const total = Math.round(price - (price / 100) * discountPercentage);
          return <Input type="number" disabled value={total} />;
        }

        if (orderType === "Bulk" && dataIndex === "noOfSubscription") {
          return (
            <Input
              type="number"
              value={bookCount}
              onChange={(e) => {
                const value = e.target.value ? Number(e.target.value) : 1;
                setBookCount?.(value);
              }}
              placeholder="Enter Number of Subscriptions"
              min={2}
            />
          );
        }

        return <Input />;
      }

      case "date":
        return (
          <DatePicker
            onChange={(date) => handleChange?.(date, record, dataIndex)}
            disabled={dataIndex === "endDate"}
            style={{ width: "100%" }}
          />
        );

      case "dropdown": {
        if (dataIndex === "testType" && subscriptionType !== "TEST") {
          return <Input disabled value="No Data" />;
        }
        return (
          <Select
            style={{ width: "100%" }}
            onChange={(value) => handleChange?.(value, record, dataIndex)}
          >
            {dropdownData.map((item: any, idx: number) => (
              <Select.Option key={idx} value={item.name}>
                {item.name}
              </Select.Option>
            ))}
          </Select>
        );
      }

      case "toggle":
        return <Switch />;

      default:
        return null;
    }
  };
const getValidationRules = (dataIndex: string, title: string, inputType: string, orderType?: string) => {
  if (inputType === "toggle") {
    return [];
  }

  const baseRules = [
    {
      required: true,
      message: `Please Input ${title}!`,
    },
  ];

  const additionalRules = getAdditionalRules(dataIndex, orderType);
  
  return additionalRules.length > 0 ? [...additionalRules] : baseRules;
};

const getAdditionalRules = (dataIndex: string, orderType?: string) => {
  const ruleMap: Record<string, any[]> = {
    noOfSubscription: orderType === "Bulk" 
      ? [
          {
            validator: (_: any, value: any) =>
              value > 1
                ? Promise.resolve()
                : Promise.reject(new Error("Value must be greater than 1")),
          },
        ]
      : [],
    
    email: [
      {
        type: "email" as const,
        message: "Please enter a valid email address!",
      },
      {
        pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        message: "Please enter a valid email format!",
      },
    ],
    
    phoneNumber: [
      {
        pattern: /^[6-9]\d{9}$/,
        message: "Please enter a valid phone number",
      },
    ],
    
    pinCode: [
      {
        pattern: /^[1-9][0-9]{5}$/,
        message: "Please enter a valid pincode!",
      },
    ],
    discountPercentage: [
      {
        pattern:/^(100|[1-9]?[0-9])$/,
        message: "Please enter a valid discount percentage (0-100)!",
      },
    ],
  };

  return ruleMap[dataIndex] || [];
};


  return (
    <td {...restProps}>
      {editing ? (
        <Form.Item
          name={dataIndex}
          style={{ margin: 0, width: "100%" }}
          rules={getValidationRules(dataIndex, title, inputType, orderType)}
          required
        >
          {getInput()}
        </Form.Item>
      ) : (
        restProps?.children
      )}
    </td>
  );
};

export default EditableCell;
