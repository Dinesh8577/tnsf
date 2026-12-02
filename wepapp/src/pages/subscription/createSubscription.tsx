import { useEffect, useRef, useState } from "react";
import { Form, Input, Select, DatePicker, Switch, Button, Flex, InputNumber } from "antd";
import dayjs from "dayjs";
import { useLocation, useNavigate } from "react-router-dom";
import CreateSubscriber from "./createSubscriber";
import { useSelector, useDispatch } from "react-redux";
import { districtAction } from "../../actions/districtAction";
import { categoryAction } from "../../actions/categoryAction";
import { productAction } from "../../actions/productAction";
import { subscribeAction } from "../../actions/subscribeAction";
import BackButton from "../../components/backButton";
import { role } from "../../actions/constants/common";
import { subscriberConstants, subscriptionConstants } from "../../actions/constants/commonConstant";
import { sessionStorageGet, sessionStorageSet } from "../../services/helper";
import { formatDiscount } from "../../components/formatPrice";
const CreateSubscription = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state } = useLocation();

  const authData = sessionStorage.getItem("AUTHDATA");

  if (state?.isEdit || state?.isView) {
    sessionStorageSet(subscriptionConstants.editViewState, state);
  } else {
    if (!sessionStorageGet(subscriptionConstants.createState)) {
      sessionStorageSet(subscriptionConstants.createState, state);
    }
  }
  useEffect(() => {
    if (!authData) {
      navigate("/");
    }
  }, [authData, useNavigate]);
  const currentState =
    sessionStorageGet(subscriptionConstants.editViewState) || sessionStorageGet(subscriptionConstants.createState) || "";
  const authValues = authData ? JSON.parse(authData) : "";

  const listDistrictResponse = useSelector((list: any) => list.listDistrictReducer);
  const listCategoryResponse = useSelector((list: any) => list.listCategoryReducer);
  const listProductResponse = useSelector((list: any) => list.listProductReducer);
  const listSubscriptionResponse = useSelector((list: any) => list.viewSubscribeReducer);

  const [listDistrict, setListDistrict] = useState<any[]>([]);
  const [listCategory, setListCategory] = useState<any[]>([]);
  const [listProduct, setListProduct] = useState<any[]>([]);
  const [isTestType, setTestType] = useState<any[]>([]);
  const [nextForm, setNextForm] = useState(() => {
    const storedFormState = sessionStorageGet(subscriptionConstants.formState);
    return storedFormState ? JSON.parse(storedFormState) : false;
  });
  const [price, setPrice] = useState(0);
  const [currentId, setCurrentId] = useState(0);
  const [bookCount, setBookCount] = useState(1);
  const [discountPercentage, setDiscountPercentage] = useState<any>(0);

  const [subscriptionMode, setSubscriptionMode] = useState("");
  const [subscriptionType, setSubscriptionType] = useState("");
  const [subscriptionStatus, setSubscriptionStatus] = useState("");
  const [startDate, setStartDate] = useState(dayjs());
  const testTypeList = ["Online", "Offline"];
  const typeList = ["Single", "Bulk"];
  const subscriptionModeList = ["Yearly", "Life"];
  const [form1] = Form.useForm();
  const [form2] = Form.useForm();
  const title = () => {
    if (currentState?.isEdit) {
      return "Edit";
    } else if (currentState?.isView) {
      return "View";
    } else {
      return "Add";
    }
  };
  const hasFetched = useRef(false);
  const [subscriptionData, setSubscriptionData] = useState(() => {
    const utils = {
      getSubscriptionType: (bulk: any) => {
        return bulk ? "Bulk" : "Single";
      },

      formatTestType: (testType: any) => ({
        offline: !testType?.online,
        online: !!testType?.online,
      }),

      formatTypeObject: (numberOfSubscription: any) => ({
        single: numberOfSubscription <= 1,
        bulk: numberOfSubscription > 1,
      }),

      setCommonState: (parsedData: any) => {
        setSubscriptionMode(parsedData.categoryName || "");
        setBookCount(parsedData.numberOfSubscription || 1);
        setPrice(parsedData.price / parsedData.numberOfSubscription);
        setDiscountPercentage(parsedData.discountPercentage || 0);
        setSubscriptionStatus(parsedData.subscriptionStatus);
        setSubscriptionType(utils.getSubscriptionType(parsedData.type.bulk));
        if (parsedData.categoryId) {
          dispatch(productAction.listProductRequest(parsedData.categoryId));
        }
      },

      formatDates: (data: any) => ({
        startDate: dayjs(data.startDate || new Date()),
        endDate: dayjs(data.endDate || new Date()),
      }),
    };
    const defaultModel = {
      productId: "",
      subscriptionType: "",
      testType: { offline: true, online: false },
      startDate: "",
      endDate: "",
      price: 0,
      discountPercentage: 0,
      totalPrice: 0,
      type: { single: true, bulk: false },
      numberOfSubscription: 1,
      autoRenewal: false,
      districtId: "",
      nameOfInstitution: "",
      headOfInstitution: "",
      subUniqueId: "",
      remarks: "",
      subscriptionStatus: "",
    };
    const stateHandlers = {
      edit: (data: any) => {
        utils.setCommonState(data);
        const formValues = {
          ...data,
          ...utils.formatDates(data),
          type: utils.getSubscriptionType(data.type.bulk),
          subscriptionMode: data.subscriptionMode || data.categoryName,
        };
        form1.setFieldsValue(formValues);
        return data;
      },

      view: (data: any) => {
        utils.setCommonState(data);
        form1.setFieldsValue({
          ...data,
          ...utils.formatDates(data),
          type: utils.getSubscriptionType(data.type.bulk),
          subscriptionMode: data.subscriptionMode || data.categoryName,
        });                
        return data;
      },

      default: (data: any) => {
        const transformedData = {
          productId: data.productId,
          subscriptionMode: subscriptionMode || data.categoryName,
          categoryName: data.categoryName,
          categoryId: data.categoryId,
          districtName: data.districtName,
          districtId: data.districtId,
          testType: utils.formatTestType(data.testType),
          type: utils.formatTypeObject(data.numberOfSubscription),
          numberOfSubscription: data.numberOfSubscription || 1,
          nameOfInstitution: data.nameOfInstitution || "",
          headOfInstitution: data.headOfInstitution || "",
          discountPercentage: data.discountPercentage || 0,
          totalPrice: data.totalPrice || 0,
          price: data.price,
          subUniqueId: data.subUniqueId,
          subscriptionType: data.subscriptionType || "",
          ...utils.formatDates(data),
          autoRenewal: !!data.autoRenewal,
          remarks: data.remarks || "",
          subscriptionStatus: data.subscriptionStatus || "",
        };

        utils.setCommonState(data);
        form1.setFieldsValue({
          ...transformedData,
          type: utils.getSubscriptionType(data.type.bulk),
          testType: data.testType?.online ? "Online" : "Offline",
        });
        return transformedData;
      },
    };
    const parsedData = sessionStorageGet(subscriptionConstants.SubscriptionDataState);

    if (!Object.keys(parsedData).length) {
      return defaultModel;
    }
    if (currentState?.isEdit) {
      return stateHandlers.edit(parsedData);
    } else if (currentState?.isView) {
      return stateHandlers.view(parsedData);
    } else {
      return stateHandlers.default(parsedData);
    }
  });
  const [subscriberData, setSubscriberData] = useState({
    firstName: "",
    lastName: "",
    gender: "",
    email: "",
    phoneNumber: "",
    address: "",
    postalCode: "",
    city: "",
    state: "",
  });

  const updateSubscriptionData = (newData: Partial<typeof subscriptionData>) => {
    const localSubscriptionData = sessionStorageGet(subscriptionConstants.SubscriptionDataState) || {};
    const updatedData = { ...subscriptionData,...localSubscriptionData,...newData};
    setSubscriptionData(updatedData);
    sessionStorageSet(subscriptionConstants.SubscriptionDataState, updatedData);
  };
  const handleDistrictSelect = (e: any) => {
    const districtName = listDistrictResponse.districtList?.find((item: any) => item._id === e)?.districtName || "";
    const update = currentState.isCreate ? { districtId: e, districtName } : { districtId: e };
    updateSubscriptionData(update);
  };

  const handleSubscriptionTypeSelect = (e: any) => {
    setSubscriptionMode(e);
    updateSubscriptionData({ subscriptionType: e });
  };

  const handleProductSelect = (e: any) => {
    const product = listProductResponse.list?.find((item: any) => item._id === e);
    const update = currentState.isCreate
      ? { productId: e, productTitle: product.title, price: product.price }
      : { productId: e, productTitle: product.title };
    form1.setFieldsValue({
      price: Math.round(product?.price * bookCount) || 0,
      totalPrice: discountPercentage === 0 ? Math.round(product?.price * bookCount) || 0 : 0,
    });
    setPrice(Math.round(product?.price) || 0);
    updateSubscriptionData(update);
  };

  const handleTestTypeSelect = (e: any) => {
    const testType = { offline: e === "Offline", online: e === "Online" };
    updateSubscriptionData({ testType });
  };

  const handleOnChange = (e: any) => {
    const { name, value } = e.target;
    if (subscriptionType == "Bulk" && name === "numberOfSubscription" && value > 1) {
      setBookCount(value);
    }
    if (name === "discountPercentage") {
      setDiscountPercentage(value);
      updateSubscriptionData({ [name]: value });
    } else {
      updateSubscriptionData({ [name]: value });
    }
  };

  const handleAutoRenewal = (name: string, value: any) => {
    updateSubscriptionData({ [name]: value });
  };

  const handleSubscriptionType = (e: any) => {
    const type = {
      single: e === "Single",
      bulk: e === "Bulk",
    };
    setSubscriptionType(e);
    const typeData = {
      type,
      ...(e == "Single"
        ? {
            numberOfSubscription: 1,
            nameOfInstitution: "",
            headOfInstitution: "",
            price: price || 0,
          }
        : {
          numberOfSubscription: 2,
        }),
    };
    if (e == "Single") {
      form1.setFieldsValue({ price, numberOfSubscription: 1,nameOfInstitution: "",headOfInstitution: "" });
      setPrice(price);
      setBookCount(1);
    }else{
      form1.setFieldsValue({ price, numberOfSubscription: 2})
    }
    updateSubscriptionData(typeData);
  };

  useEffect(() => {
    if (subscriptionType === "Bulk") {
      const calculatedPrice = Math.round(price * bookCount);
      const totalPrice = Math.round(calculatedPrice - (calculatedPrice / 100) * discountPercentage);
      updateSubscriptionData({ price: calculatedPrice, totalPrice });
      form1.setFieldsValue({ price: calculatedPrice, totalPrice });
    }
    if (subscriptionType === "Single") {
      const totalPrice = Math.round(price - (price / 100) * discountPercentage);
      updateSubscriptionData({ price, totalPrice });
      form1.setFieldsValue({ price, totalPrice });
    }
  }, [discountPercentage, bookCount, price]);

  useEffect(() => {
    if (startDate && subscriptionMode && subscriptionMode !== "") {
      const sDate = dayjs(startDate);
      const endDate = subscriptionMode === "Yearly" ? sDate.add(1, "year") : sDate.add(10, "year");
      form1.setFieldsValue({ endDate });
      updateSubscriptionData({
        startDate: sDate.format("YYYY-MM-DD"),
        endDate: endDate.format("YYYY-MM-DD"),
      });
    }
  }, [subscriptionMode, startDate]);

  const handleOnCategoryChange = (id: any) => {
    dispatch(productAction.listProductRequest(id));
    const getCategoryName = (id: string | undefined) =>
      listCategoryResponse.list?.find((item: any) => item.id === id)?.categoryName || "";
    const categoryName = getCategoryName(id);
    const isTest = categoryName === "TEST";
    if (isTest) {
      setTestType([categoryName]);
    } else {
      setTestType([]);
    }
    const categoryData = {
      categoryId: id,
      categoryName,
      ...(!isTest
        ? {
            testType: {
              offline: true,
              online: false,
            },
          }
        : null),
    };
    if (currentState?.isEdit && listCategoryResponse.isSuccess) {
      setSubscriptionMode(categoryName);
      updateSubscriptionData(categoryData);
    }
    if (currentState?.isCreate) {
      updateSubscriptionData(categoryData);
    }
    form1.setFieldsValue({
      productId: "",
      price: 0,
      totalPrice: 0,
    });
  };

  useEffect(() => {
    if (authData) {
      dispatch(districtAction.listDistrictRequest(authValues.tenantId));
      dispatch(categoryAction.listCategoryRequest("PRODUCT_TYPE"));
      if (state?.isEdit || state?.isView) {
        dispatch(subscribeAction.viewSubscriptionRequest(currentState._id));
      }
    }
    if (authData && !currentState) {
      navigate(-1);
    }
    return () => {
      hasFetched.current = false;
    };
  }, []);

  useEffect(() => {
    if ((currentState?.isEdit || currentState?.isView) && listSubscriptionResponse.isSuccess) {
      hasFetched.current = true;
      const sub = listSubscriptionResponse.list;
      handleOnCategoryChange(sub?.categoryDetails?._id);
      const getCategoryName = (id: string | undefined) => listCategory.find((item: any) => item.id === id)?.categoryName || "";
      const isBulk = sub?.numberOfSubscription > 1;
      const internalData = {
        ...subscriptionData,
        categoryId: sub.categoryDetails?._id,
        productId: sub.productDetails?._id,
        districtId: sub.districtDetails?._id,
        testType: {
          offline: sub.testType?.offline,
          online: sub.testType?.online,
        },
        type: {
          single: !isBulk,
          bulk: isBulk,
        },
        numberOfSubscription: sub.numberOfSubscription,
        nameOfInstitution: sub.nameOfInstitution || "",
        headOfInstitution: sub.headOfInstitution || "",
        price: sub.price,
        subscriptionType: sub.subscriptionType,
        startDate: dayjs(sub.startDate).format("YYYY-MM-DD"),
        endDate: dayjs(sub.endDate).format("YYYY-MM-DD"),
        autoRenewal: sub.autoRenewal,
        subUniqueId: sub.subUniqueId || "",
        subscriptionStatus: sub.subscriptionStatus || "",
        remarks: sub.remarks || "",
        discountPercentage: sub.discountPercentage || 0,
        totalPrice: sub.totalPrice || 0,
      };
      setCurrentId(sub.productDetails?._id);
      const formValues = {
        productId: sub.productDetails?.title,
        subscriptionMode: sub.categoryDetails?.categoryName,
        districtId: sub.districtDetails?.districtName,
        testType: sub.testType?.online ? "Online" : "Offline",
        type: isBulk ? "Bulk" : "Single",
        numberOfSubscription: sub.numberOfSubscription || 0,
        nameOfInstitution: sub.nameOfInstitution || "",
        headOfInstitution: sub.headOfInstitution || "",
        price: sub.price || 0,
        subscriptionType: sub.subscriptionType || "",
        startDate: dayjs(sub.startDate || new Date()),
        endDate: dayjs(sub.endDate || new Date()),
        autoRenewal: !!sub.autoRenewal,
        subUniqueId: sub.subUniqueId || "",
        subscriptionStatus: sub.subscriptionStatus || "",
        remarks: sub.remarks || "",
        discountPercentage: sub.discountPercentage || 0,
        totalPrice: sub.totalPrice || 0,
      };
      const details = listSubscriptionResponse?.list?.subscriberDetails || {};
      const subscriberData = {
        firstName: details.firstName || "",
        lastName: details.lastName || "",
        gender: details.gender || "",
        email: details.email || "",
        phoneNumber: details.phoneNumber || "",
        address: details.address || "",
        postalCode: details.postalCode || "",
        city: details.city || "",
        state: details.state || "",
      };
      
      setBookCount(sub.numberOfSubscription || 1);
      setDiscountPercentage(sub.discountPercentage);
      setSubscriberData(subscriberData);
      setSubscriptionMode(internalData.subscriptionMode);
      setSubscriptionStatus(sub.subscriptionStatus);
      setSubscriptionType(isBulk ? "Bulk" : "Single");
      setTestType(internalData.subscriptionMode == "TEST" ? ["Online"] : []);
      setSubscriptionData(internalData);
      sessionStorageSet(subscriptionConstants.SubscriberDataState, subscriberData);
      sessionStorageSet(subscriptionConstants.SubscriptionDataState, {
        ...internalData,
        categoryName: getCategoryName(sub.categoryDetails?._id),
        categoryId: sub.categoryDetails?._id,
      });
      form1.setFieldsValue(formValues);
    }
    listSubscriptionResponse.isSuccess = false;
  }, [listSubscriptionResponse]);

  useEffect(() => {
    if (listDistrictResponse.isSuccess) {
      setListDistrict(listDistrictResponse.districtList);
    }
    if (listCategoryResponse.isSuccess) {
      setListCategory(listCategoryResponse.list);
    }
    if (listProductResponse.isSuccess) {
      setListProduct(listProductResponse.list);
      const productId = listProductResponse.list?.find((item: any) => item._id === currentId); 
      setPrice(productId?.price || price);
    }
  }, [listDistrictResponse.isSuccess, listCategoryResponse.isSuccess, listProductResponse.isSuccess, subscriptionType]);

  const onNext = () => {
    setNextForm(true);
    sessionStorageSet(subscriptionConstants.formState, true);
  };

  const onReset = () => {
    form1.resetFields();
    sessionStorage.removeItem(subscriptionConstants.SubscriptionDataState);
    sessionStorage.removeItem(subscriptionConstants.formState);
    sessionStorage.removeItem(subscriberConstants.editViewState);
    sessionStorage.removeItem(subscriberConstants.createState);
    sessionStorage.removeItem(subscriberConstants.subscriberDataState);
    setSubscriptionData({});
  };

  const handleBackClick = () => {
    navigate("/subscriptions");
  };

  const handleStartDateChange = (e:any) => {
     if(currentState.isEdit){
      setStartDate(e)
      setSubscriptionMode(subscriptionData?.subscriptionType)
     }else { 
      setStartDate(e)
     }
  }

  return (
    <div className="subscription-layout">
      <ul className="subscription-nav-ul">
        <li className={`subscription-nav-li ${!nextForm ? "active" : ""}`}>{`${title()} Subscription`}</li>
        <li className={`subscription-nav-li ${nextForm ? "active" : ""}`}>{`${title()} Subscriber`}</li>
      </ul>
      <div className="subscription-form-layout">
        {!nextForm ? (
          <Form
            className={`create-form ${currentState?.isView && "formDisable"}`}
            requiredMark={currentState?.isView ? false : true}
            layout="vertical"
            form={form1}
            initialValues={{ startDate: dayjs() }}
            onFinish={onNext}
            validateTrigger={currentState?.isView ? [] : ["onChange", "onBlur"]}
          >
              <div className="top-left-container">
              <BackButton callback={handleBackClick} />
            </div>
            {(currentState?.isView || currentState.isEdit) && (
              <Form.Item
                label="UniqueId"
                required={currentState?.isView || currentState.isEdit ? true : false}
                name="subUniqueId"
              >
                <Input
                  name="subUniqueId"
                  onChange={handleOnChange}
                  disabled={currentState?.isView || currentState.isEdit ? true : false}
                ></Input>
              </Form.Item>
            )}
            <Form.Item
              label="District"
              name="districtId"
              colon={currentState?.isView}
              // rules={currentState?.isView ? [] : [{ required: true, message: "Please select a District!" }]}
              required={false}
            >
              <Select
                placeholder="select a option"
                onSelect={handleDistrictSelect}
                disabled={currentState?.isView || (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")}
                autoFocus={!currentState?.isView}
              >
                {listDistrict &&
                  listDistrict.filter((dis) => authValues.districtList.some((i:any) => i.districtId === dis._id.toString())).map((item, index) => (
                    <Select.Option key={index} value={item._id}>
                      {item.districtName}
                    </Select.Option>
                  ))}
              </Select>
            </Form.Item>
            <Form.Item
              label="Subscription Mode"
              name="subscriptionMode"
              colon={currentState?.isView}
              // rules={currentState?.isView ? [] : [{ required: true, message: "Please select a Subscription Mode!" }]}
              required={false}
            >
              <Select
                placeholder="select a option"
                onSelect={(value) => handleOnCategoryChange(value)}
                disabled={currentState?.isView || (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")}
              >
                {listCategory &&
                  listCategory
                    .filter((item) => item.categoryName !== "BOOK")
                    .map((item, index) => (
                      <Select.Option key={index} value={item.id}>
                        {item.categoryName}
                      </Select.Option>
                    ))}
              </Select>
            </Form.Item>
            <Form.Item
              label="Subscribe"
              name="productId"
              colon={currentState?.isView}
              // rules={currentState?.isView ? [] : [{ required: true, message: "Please select a Subscribe!" }]}
              required={false}
            >
              <Select
                placeholder="select a option"
                onSelect={handleProductSelect}
                disabled={currentState?.isView || (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")}
              >
                {listProduct &&
                  listProduct.map((item, index) => (
                    <Select.Option key={index} value={item._id}>
                      {item.title}
                    </Select.Option>
                  ))}
              </Select>
            </Form.Item>
            {isTestType.length != 0 && (
              <Form.Item
                label="Test Type"
                name="testType"
                colon={currentState?.isView}
                // rules={currentState?.isView ? [] : [{ required: true, message: "Please select a Test Type!" }]}
                required={false}
              >
                <Select
                  placeholder="select a option"
                  onSelect={handleTestTypeSelect}
                  disabled={
                    currentState?.isView || (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")
                  }
                >
                  {testTypeList.map((item, index) => (
                    <Select.Option key={index} value={item}>
                      {item}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            )}
            <Form.Item
              label="Type"
              name="type"
              colon={currentState?.isView}
              // rules={currentState?.isView ? [] : [{ required: true, message: "Please select a Type!" }]}
              required={false}
            >
              <Select
                placeholder="select a option"
                onSelect={handleSubscriptionType}
                disabled={currentState?.isView || (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")}
              >
                {typeList.map((item, index) => (
                  <Select.Option key={index} name="type" value={item}>
                    {item}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            {subscriptionType == "Bulk" && (
              <Form.Item
                label="No of Subscription"
                name="numberOfSubscription"
                colon={currentState?.isView}
                rules={
                  currentState?.isView
                    ? []
                    : [
                        { required: true, message: "No of Subscription is required!" },
                        {
                          validator: (_, value) => {
                            if (!value) {
                              return Promise.resolve();
                            }
                            return value > 1 ? Promise.resolve() : Promise.reject(new Error("Must be greater than 1"));
                          },
                        },
                      ]
                }
                required={false}
              >
                <Input
                  name="numberOfSubscription"
                  type="number"
                  onChange={handleOnChange}
                  disabled={
                    currentState?.isView || (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")
                  }
                  min={2}
                />
              </Form.Item>
            )}
            <Form.Item label="Price" name="price" colon={currentState?.isView} required={false} >
              <InputNumber name="price" prefix={"₹"} formatter={value => value.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} title="This field is read-only" onChange={handleOnChange} readOnly />
            </Form.Item>
            <Form.Item
              label="Discount (%)"
              name="discountPercentage"
              colon={currentState?.isView}
              rules={currentState?.isView ? [] : [
                { required: true, 
                  message: "Discount is required!" 
                },{
                  validator: (_, value) => {
                    if (!value) {
                      return Promise.resolve();
                    }
                    return value >= 0 && value <= 100 ? Promise.resolve() : Promise.reject(new Error("Must be between 0 and 100"));
                  },
                }
              ]}

              required={false}
            >
              <InputNumber name="discountPercentage" formatter={(value) => formatDiscount(value)} controls={false}   onChange={(e) => handleOnChange({ target: { name: "discountPercentage", value: e }})} min={0} max={100}  readOnly={currentState?.isView} />
            </Form.Item>
            <Form.Item label="Total Price" name="totalPrice" colon={currentState?.isView} required={false}>
              <InputNumber name="totalPrice" prefix={"₹"}  formatter={value => value.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}  title="This field is read-only" onChange={handleOnChange} readOnly />
            </Form.Item>
            {subscriptionType == "Bulk" && (
              <Form.Item
                label="Name of Institution"
                name="nameOfInstitution"
                colon={currentState?.isView}
                rules={currentState?.isView ? [] : [{ required: true, message: "Name of Institution is required!" }]}
                required={false}
              >
                <Input
                  name="nameOfInstitution"
                  type="string"
                  onChange={handleOnChange}
                  disabled={
                    currentState?.isView || (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")
                  }
                />
              </Form.Item>
            )}
            {subscriptionType == "Bulk" && (
              <Form.Item
                label="Head of Institution"
                name="headOfInstitution"
                colon={currentState?.isView}
                rules={currentState?.isView ? [] : [{ required: true, message: "Head of Institution is required!" }]}
                required={false}
              >
                <Input
                  name="headOfInstitution"
                  type="string"
                  onChange={handleOnChange}
                  disabled={
                    currentState?.isView || (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")
                  }
                />
              </Form.Item>
            )}
            <Form.Item
              label="Subscription Type"
              name="subscriptionType"
              colon={currentState?.isView}
              // rules={currentState?.isView ? [] : [{ required: true, message: "Please select a Subscription Type!" }]}
              required={false}
            >
              <Select
                placeholder="select a option"
                onSelect={handleSubscriptionTypeSelect}
                disabled={currentState?.isView || (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")}
              >
                {subscriptionModeList.map((item, index) => (
                  <Select.Option key={index} name="subscriptionType" value={item}>
                    {item}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              label="Start Date"
              name="startDate"
              colon={currentState?.isView}
              rules={currentState?.isView ? [] : [{ required: true, message: "Please pick a Start Date!" }]}
              required={false}
            >
              <DatePicker
                name="startDate"
                onChange={(e) => handleStartDateChange(e)}
                disabled={currentState?.isView || (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")}
              ></DatePicker>
            </Form.Item>
            <Form.Item label="End Date" name="endDate" colon={currentState?.isView} required={false}>
              <DatePicker name="endDate" onChange={handleOnChange} disabled></DatePicker>
            </Form.Item>
            <Form.Item label="Auto Renewal" name="autoRenewal" colon={currentState?.isView} required={false}>
              {!currentState?.isView ? (
                <Switch
                  checkedChildren="On"
                  unCheckedChildren="Off"
                  defaultChecked={false}
                  onChange={(value) => handleAutoRenewal("autoRenewal", value)}
                  disabled={
                    currentState?.isView || (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")
                  }
                ></Switch>
              ) : (
                 <Switch
                  checkedChildren="On"
                  unCheckedChildren="Off"
                  defaultChecked={false}
                  disabled={
                    currentState?.isView || (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")
                  }
                ></Switch>
              )}
            </Form.Item>
            {title() != "Add" && (
              <Form.Item label="Subscription Status" name="subscriptionStatus" colon={currentState?.isView} required={false}>
                <Input name="subscriptionStatus" disabled></Input>
              </Form.Item>
            )}

            {subscriptionStatus == "OnHold" && (
              <Form.Item label="Remarks" name="remarks" colon={currentState?.isView} required={false}>
                <Input name="remarks" disabled></Input>
              </Form.Item>
            )}

            <Flex gap={40} justify="center" style={{flexDirection:"row-reverse"}}>
              <Button className="submit-button" type="primary" htmlType="submit">
                Next
              </Button>
              {!currentState?.isEdit && !currentState?.isView && (
                <Button className="reset-button" onClick={onReset}>
                  Reset
                </Button>
              )}
            </Flex>
          </Form>
        ) : (
          <CreateSubscriber
            setNextForm={setNextForm}
            currentState={currentState}
            subscriptionData={subscriberData}
            setSubscriptionData={setSubscriberData}
            subscriptionStatus={subscriptionStatus}
            form2={form2}
            startDate={startDate}
          />
        )}
      </div>
    </div>
  );
};
export default CreateSubscription;
