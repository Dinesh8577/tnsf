import dayjsLib from "dayjs";
import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { subscribeAction } from "../../actions/subscribeAction";
import { Button, Flex, Form, Input, Select } from "antd";
import { role } from "../../actions/constants/common";
import {
  subscriberConstants,
  subscriptionConstants,
} from "../../actions/constants/commonConstant";
import { sessionStorageGet, sessionStorageSet } from "../../services/helper";

const CreateSubscriber = ({
  setNextForm,
  subscriptionData,
  currentState,
  setSubscriptionData,
  subscriptionStatus,
  form2,
  startDate
}: any) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state } = useLocation();
  const subscriberForm = Form.useForm()[0];
  const phoneInputRef:any = useRef(null);

  const authData = sessionStorage.getItem("AUTHDATA");
  const authValues = authData ? JSON.parse(authData) : null;

  const createSubscribe = useSelector((state: any) => state.createSubscribeReducer);
  const editSubscribe = useSelector((state: any) => state.editSubscribeReducer);

  const genders = ["Male", "Female"];

  useEffect(() => {
    if (!authData) {
      navigate("/");
    }
  }, [authData, navigate]);

  useEffect(() => {
    setSubscriptionData(() => {
      const subscriptionModel = {
        firstName: "",
        lastName: "",
        gender: "",
        email: "",
        phoneNumber: "",
        address: "",
        postalCode: "",
        city: "",
        state: "",
      };
      let savedData = null;
      if (currentState?.isEdit || currentState?.isView) {
        savedData = sessionStorageGet(subscriberConstants.subscriberDataState);
      } else {
        savedData = sessionStorageGet(subscriberConstants.subscriberDataState);
      }
      subscriberForm.setFieldsValue(savedData);

      return savedData ? savedData : subscriptionModel;
    });
  }, [state]);

  const handleOnChange = (e: any) => {
    const { name, value } = e.target;
    const updatedData = { ...subscriptionData, [name]: value };
    setSubscriptionData(updatedData);
    sessionStorageSet(subscriberConstants.subscriberDataState, updatedData);
  };

  const handleGenderSelect = (gender: string) => {
    const updatedData = { ...subscriptionData, gender };
    setSubscriptionData(updatedData);
    sessionStorageSet(subscriberConstants.subscriberDataState, updatedData);
  };
  // Dispatch create or edit action
  const handleCreateDispatch = () => {
    const finalData = sessionStorageGet(subscriptionConstants.SubscriptionDataState);
    const data = {
      productId: finalData.productId,
      districtId: finalData.districtId,
      testType: {
        offline: finalData.testType?.offline,
        online: finalData.testType?.online,
      },
      type: {
        single: finalData.numberOfSubscription > 1 ? false : true,
        bulk: finalData.numberOfSubscription > 1 ? true : false,
      },
      numberOfSubscription: finalData.numberOfSubscription,
      nameOfInstitution: finalData.nameOfInstitution ? finalData.nameOfInstitution : "",
      headOfInstitution: finalData.headOfInstitution ? finalData.headOfInstitution : "",
      price: finalData.price,
      subscriptionType: finalData.subscriptionType,
      startDate: dayjsLib(finalData.startDate).format("YYYY-MM-DD"),
      endDate: dayjsLib(finalData.endDate).format("YYYY-MM-DD"),
      autoRenewal: finalData.autoRenewal,
      discountPercentage: finalData.discountPercentage || 0,
      totalPrice: finalData.totalPrice || 0,
    };

    if (!currentState?.isEdit) {
      dispatch(subscribeAction.createSubscriptionRequest({ ...data, ...subscriptionData }));
    } else if (!currentState?.isView && currentState?.isEdit) {
      dispatch(
        subscribeAction.editSubscriptionRequest(
          { ...data, ...subscriptionData },
          currentState._id,
        ),
      );
    }
  };

  // Handle success and navigation
  useEffect(() => {
    if (createSubscribe?.isSuccess && createSubscribe?.isCreated) {
      navigate("/subscriptions");
      createSubscribe.isCreated = false;
    }
  }, [createSubscribe, navigate, dispatch]);

  useEffect(() => {
    if (editSubscribe?.isSuccess && editSubscribe?.isEdited) {
      navigate("/subscriptions");
      editSubscribe.isEdited = false;
    }
  }, [editSubscribe, navigate, dispatch]);

  useEffect(() => {
    const input: any = phoneInputRef?.current?.input
    if(!input) return;

    const handleWheel = (e:any) => e.preventDefault();
    input?.addEventListener("wheel",handleWheel, { passive: false });
  
    return () => {
      input?.removeEventListener("wheel",handleWheel)
    }
  },[])

  const handleOnReset = () => {
    sessionStorage.removeItem(subscriberConstants.createState);
    sessionStorage.removeItem(subscriptionConstants.formState);
    sessionStorage.removeItem(subscriberConstants.editViewState);
    sessionStorage.removeItem(subscriberConstants.subscriberDataState);
    subscriberForm.resetFields();
    setSubscriptionData({});
  };
  // Handle navigating to the previous form
  const onPrevious = () => {
    setNextForm(false);
    sessionStorageSet(subscriptionConstants.formState, false);
  };

  return (
    <Form
      className={`create-form ${currentState?.isView && "formDisable"}`}
      layout="vertical"
      requiredMark={false}
      colon={currentState?.isView ? true : false}
      form={subscriberForm}
      onFinish={handleCreateDispatch}
      initialValues={subscriptionData ? subscriptionData : ""}
      validateTrigger="onBlur"
    >
      <Form.Item
        label="First Name"
        name="firstName"
        rules={[{ required: true, message: "First Name is required!" }]}
        required={currentState?.isView ? true : false}
      >
        <Input
          name="firstName"
          onChange={handleOnChange}
          disabled={
            currentState?.isView ||
            (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")
          }
          autoFocus={!currentState?.isView}
        />
      </Form.Item>
      <Form.Item
        label="Last Name"
        name="lastName"
        required={currentState?.isView ? true : false}
				rules={[{ required: true, message: "Last Name is required!" }]}
      >
        <Input
          name="lastName"
          onChange={handleOnChange}
          disabled={
            currentState?.isView ||
            (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")
          }
        />
      </Form.Item>
      <Form.Item
        label="Gender"
        name="gender"
        colon={currentState?.isView ? true : false}
        rules={[{ required: true, message: "Please select a Gender!" }]}
        required={currentState?.isView ? true : false}
      >
        <Select
          placeholder="select a option"
          onSelect={handleGenderSelect}
          disabled={
            currentState?.isView ||
            (authValues.role == role.districtAdmin && subscriptionStatus == "Approved")
          }
        >
          {genders.map((item, index) => (
            <Select.Option key={index} value={item}>
              {item}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
      <Form.Item
        label="Email"
        name="email"
        colon={currentState?.isView ? true : false}
        rules={[
          { required: true, message: "Email is required!" },
          { type: "email", message: "Enter a valid mail" },
        ]}
        required={currentState?.isView ? true : false}
      >
        <Input
          name="email"
          type="email"
          onChange={handleOnChange}
          disabled={currentState?.isView ? true : false}
        />
      </Form.Item>
      <Form.Item
        label="Phone Number"
        name="phoneNumber"
        rules={[
          { required: true, message: "Phone Number is required!" },
          { pattern: new RegExp(/^[0-9\b]+$/), message: "Enter a valid phone number" },
          { min: 10, message: "Phone number should be minimum 10 digits" },
          { max: 10, message: "Phone number should be maximum 10 digits" },
        ]}
        required={currentState?.isView ? true : false}
      >
        <Input
          ref={phoneInputRef}
          name="phoneNumber"
          type="number"
          onChange={handleOnChange}
          maxLength={10}
          disabled={currentState?.isView ? true : false}
          className="no-spinner"
          onKeyDown={(e) => {
            if(["ArrowUp","ArrowDown"].includes(e.key)){
              e.preventDefault()
            }
          }}
        />
      </Form.Item>
      <Form.Item
        label="Address"
        name="address"
        colon={currentState?.isView ? true : false}
        rules={[{ required: true, message: "Address is required!" }]}
        required={currentState?.isView ? true : false}
      >
        <Input
          name="address"
          onChange={handleOnChange}
          disabled={currentState?.isView ? true : false}
        />
      </Form.Item>
      <Form.Item
        label="City"
        name="city"
        rules={[{ required: true, message: "City is required!" }]}
        required={currentState?.isView ? true : false}
      >
        <Input
          name="city"
          onChange={handleOnChange}
          disabled={currentState?.isView ? true : false}
        />
      </Form.Item>
      <Form.Item
        label="State"
        name="state"
        rules={[{ required: true, message: "State is required!" }]}
        required={currentState?.isView ? true : false}
      >
        <Input
          name="state"
          onChange={handleOnChange}
          disabled={currentState?.isView ? true : false}
        />
      </Form.Item>
      <Form.Item
        label="PinCode"
        name="postalCode"
        rules={[
          { required: true, message: "PinCode is required!" },
          { pattern: new RegExp(/^[0-9\b]+$/), message: "Enter a valid PinCode" },
          { min: 6, message: "PinCode should be minimum 6 digits" },
          { max: 6, message: "PinCode should be maximum 6 digits" },
        ]}
        required={currentState?.isView ? true : false}
      >
        <Input
          name="postalCode"
          onChange={handleOnChange}
          disabled={currentState?.isView ? true : false}
        />
      </Form.Item>
      <Flex gap={40} justify="center" style={{ flexDirection: "row-reverse" }}>
        {!currentState?.isView && (
          <Button className="submit-button" type="primary" htmlType="submit">
            Submit
          </Button>
        )}
        {!currentState?.isEdit && !currentState?.isView && (
          <Button className="reset-button" htmlType="reset" onClick={handleOnReset}>
            Reset
          </Button>
        )}
        <Button className="pervious-button" onClick={onPrevious}>
          Previous
        </Button>
      </Flex>
    </Form>
  );
};

export default CreateSubscriber;
