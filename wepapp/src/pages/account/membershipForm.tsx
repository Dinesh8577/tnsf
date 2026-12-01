import { useEffect, useRef, useState } from 'react';
import { Button, Form, Input, Radio, Checkbox, Select, Space, Modal,Tooltip, Flex, CheckboxRef } from 'antd';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { membershipActions } from '../../actions/membershipAction';
import { paymentAction } from '../../actions/paymentsAction';
import { IoCopyOutline } from 'react-icons/io5';
import { SiTicktick } from "react-icons/si";
import { InfoCircleOutlined } from '@ant-design/icons';
import { districtAction } from '../../actions/districtAction';

const MembershipForm : React.FC = () =>{
    const [form] = Form.useForm();
    const dispatch = useDispatch();
    const [currentPage, setCurrentPage] = useState(0);
    const memberShipCreatedResponse = useSelector((state: any) => state.membership);
    const createOrderResponse = useSelector((state: any) => state.createOrderReducer);
    const paymentCaptureResponse = useSelector((state: any) => state.paymentCaptureReducer);
    const updateMemberShipPaymentStatusResponse = useSelector((state: any) => state.updateMemberShipPaymentStatus);
    const pendingPaymentResponse = useSelector((state: any) => state.getPendingPaymentMembershipReducer);
    const districtList = useSelector((state:any) => state.listPublicDistrictReducer);
     
    const steps = [
        { fields: ["mobileNumber", "name", "district"] },
        { fields: ["city","age","guardianName"] },
        { fields: ["occupation"] },
        { fields: ["workLocation", "residentialAddress","state", "pinCode"] },
        { fields: ["interestedArea"] },
        { fields: ["participation", "willingToJoin"] },
    ];
    const checkBoxRef = useRef<CheckboxRef>(null);
    const isCheckedRef = useRef(false);

    const initialMemberDetails = {
        tenantId:process.env.TENANT_ID,
        name: "",
        district: "",
        city: "",
        occupation: "",
        workLocation: "",
        residentialAddress: "", 
        state: "",
        pinCode: "",
        age: "",
        guardianName: "",
        mobileNumber: "",
        interestedArea: "",
        paymentStatus: "Pending",
        razorpayPaymentId:"",
        razorpayOrderId:"",
        razorpaySignature:"",
        participation: "",
        willingToJoin: false,
      };

    const [memberDetails, setMemberDetails] = useState(initialMemberDetails);
    const [paymentId, setPaymentId] = useState<string>("");
    const [copied, setCopied] = useState<boolean>(false);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editMode, setEditMode] = useState<boolean>(false);
    const [shouldCheckPendingPayment, setShouldCheckPendingPayment] = useState<boolean>(true);
    const [mobileNumber, setMobileNumber] = useState<string>("");
    const [isCompleted,setIsCompleted] = useState<boolean>(false);
    const [disabledSubmit,setDisableSubmit] = useState<boolean>(false)

  const handleOnSubmit = async () => {
    setDisableSubmit(true)
    try {
        await form.validateFields();
        if(editMode){
          dispatch(membershipActions.membershipRequest({_id:pendingPaymentResponse.pendingPaymentMembership._id,...memberDetails}));    
        }else{
          dispatch(membershipActions.membershipRequest(memberDetails));          
        }
      } 
    catch (error) {
        console.error(error);
      }
  };

  useEffect(() => {
   dispatch(districtAction.listPublicDistrictRequest(process.env.TENANT_ID))
  },[dispatch])

  useEffect(() => {
    if(memberShipCreatedResponse?.isSuccess) {
      dispatch(paymentAction.createOrder(
        {
          amount:checkTestNumber(memberDetails.mobileNumber) ? 3: process.env.MEMBERSHIP_AMOUNT,
          form_type: "Member",
          mobileNumber: memberDetails.mobileNumber
        }));
      }
  }, [memberShipCreatedResponse, dispatch, memberDetails.mobileNumber]);
  
    useEffect(()=>{
      if(paymentCaptureResponse && paymentCaptureResponse.isSuccess){       
        
          const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = paymentCaptureResponse.paymentId;
          setPaymentId(razorpay_payment_id);
          const finalMemberDetails = {
              paymentStatus: "Completed",
              razorpayPaymentId: razorpay_payment_id,
              razorpayOrderId: razorpay_order_id,
              razorpaySignature: razorpay_signature,
          }
          if(!editMode){
            dispatch(membershipActions.updateMemberShipPaymentStatusRequest({data:finalMemberDetails,id:memberShipCreatedResponse.newMember?._id}));
          }else{
            dispatch(membershipActions.updateMemberShipPaymentStatusRequest({data:finalMemberDetails,id:pendingPaymentResponse.pendingPaymentMembership._id}));
          }
      }
      setDisableSubmit(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    },[paymentCaptureResponse])

    useEffect(()=>{
        if(createOrderResponse && createOrderResponse.isSuccess){  
          const { newOrder }:any = createOrderResponse;
          if(process.env.RAZOR_PAY_KEY_ID){
            const options = {
              key: process.env.RAZOR_PAY_KEY_ID,
              amount: newOrder.amount,
              currency: newOrder.currency,
              name: "TNSF Membership",
              description: "Membership Fee",
              order_id: newOrder.id,
              handler: async function (response:any) {             
                dispatch(paymentAction.paymentCapture({
                      razorpay_payment_id: response.razorpay_payment_id,
                      razorpay_order_id: response.razorpay_order_id,
                      razorpay_signature: response.razorpay_signature
                    }));    
                  },
                  modal: {
                    ondismiss: function () {
                      setCurrentPage(8);
                    }
                  },
                  prefill:{
                    name: memberDetails.name,
                  contact: memberDetails.mobileNumber,
              },
              theme: {
                  color: "#c75b73" 
                }
              }
              const razor_pay = new (window as any).Razorpay(options);     
              razor_pay.open();
          }
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    },[createOrderResponse]);

    useEffect(()=>{
      if(updateMemberShipPaymentStatusResponse && updateMemberShipPaymentStatusResponse.isSuccess) {
        setCurrentPage(7);
      }
    },[updateMemberShipPaymentStatusResponse]);

    useEffect(()=>{      
      if(pendingPaymentResponse && pendingPaymentResponse.isSuccess){
        if(pendingPaymentResponse?.pendingPaymentMembership?.paymentStatus === "Completed"){
          setIsCompleted(true);
        }else {
          setIsModalOpen(true)
        }
      }
      setDisableSubmit(false)
    },[pendingPaymentResponse]);

    useEffect(()=>{
      if(mobileNumber.length==10){
        setShouldCheckPendingPayment(true);
        dispatch(membershipActions.getPendingPaymentMembershipRequest({mobileNumber:mobileNumber}));
        setShouldCheckPendingPayment(false);
      }
    },[mobileNumber, dispatch])
    useEffect(() => {
      isCheckedRef.current = form.getFieldValue("willingToJoin") ?? false;
    }, [form]);    

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      const newValue = !isCheckedRef.current;
      isCheckedRef.current = newValue;
      form.setFieldsValue({ willingToJoin: newValue });
    }
  };

  const onFocusCheckbox = () => {
    isCheckedRef.current = form.getFieldValue("willingToJoin") ?? false;
    checkBoxRef.current?.input?.addEventListener("keydown", handleKeyDown);
  };

  const onBlurCheckbox = () => {
    checkBoxRef.current?.input?.removeEventListener("keydown", handleKeyDown);
  };

  const copyToClipboard=()=>{
    navigator.clipboard.writeText(paymentId)
    .then(() => {setCopied(true)})
    .catch(err => {
      console.error("Failed to copy: ", err);
    });
    setTimeout(()=>{
      setCopied(false);
    },5000)
  }
  const checkTestNumber = (mobileNumber:string)=>{
    if(mobileNumber=="9597806925" || 
      mobileNumber === "9786863821" || 
      mobileNumber ==="8489174516")
      return true;
    return false;
  }

    const handleSelectChange = (value: string, fieldName: string) => {
        setMemberDetails({ ...memberDetails, [fieldName]: value });
    };

    const handleNext = async () => {
        try {
            const currentFields = steps[currentPage].fields;
            await form.validateFields(currentFields);
            const values = form.getFieldsValue(currentFields);
            setMemberDetails({ ...memberDetails, ...values });
            const newMemberDetails = { ...memberDetails, ...values };
            if(newMemberDetails.mobileNumber && shouldCheckPendingPayment){
                dispatch(membershipActions.getPendingPaymentMembershipRequest({mobileNumber:newMemberDetails.mobileNumber}));
            }
            setCurrentPage(currentPage + 1);
        } catch (error) {}
    };
    const fillFormValues = () => {
      setEditMode(true)
      setIsModalOpen(false)
      setCurrentPage(0);
      setShouldCheckPendingPayment(false);
      const reData = {
        name: pendingPaymentResponse.pendingPaymentMembership.name,
        district: pendingPaymentResponse.pendingPaymentMembership.district,
        city: pendingPaymentResponse.pendingPaymentMembership.city,
        occupation: pendingPaymentResponse.pendingPaymentMembership.occupation,
        workLocation: pendingPaymentResponse.pendingPaymentMembership.workLocation,
        residentialAddress: pendingPaymentResponse.pendingPaymentMembership.residentialAddress,
        state: pendingPaymentResponse.pendingPaymentMembership.state,
        pinCode: pendingPaymentResponse.pendingPaymentMembership.pinCode,
        age: pendingPaymentResponse.pendingPaymentMembership.age,
        guardianName: pendingPaymentResponse.pendingPaymentMembership.guardianName,
        mobileNumber:  pendingPaymentResponse.pendingPaymentMembership.mobileNumber,
        interestedArea: pendingPaymentResponse.pendingPaymentMembership.interestedArea,
        participation: pendingPaymentResponse.pendingPaymentMembership.participation,
        willingToJoin: pendingPaymentResponse.pendingPaymentMembership.willingToJoin=="Yes"?true:false,
      }
      form.setFieldsValue(reData);      
    }

    const handlePrevious = () => {
        setCurrentPage(currentPage - 1);
    };

    const getCustomLabel = (labelText:any, isRequired:any) => {
        return (
            <span>
                {labelText}
                {isRequired && <span style={{ color: '#ff4d4f', marginLeft: '4px' }}>*</span>}
            </span>
        );
    };

    const formReset = () => {
      switch(currentPage) {
        case 0:
          if(pendingPaymentResponse?.isSuccess && pendingPaymentResponse?.pendingPaymentMembership?.paymentStatus === "Pending"){
            form.setFieldsValue({ name: "",district: "" }); 
          }else {
            form.setFieldsValue({ mobileNumber: "", name: "",district: "" });            
          }
          break;
        case 1:
          form.setFieldsValue({ city: "", age: "", guardianName: "" });
          break;
        case 2:
          form.setFieldsValue({ occupation: "" });
          break;
        case 3:
          form.setFieldsValue({ workLocation: "", residentialAddress: "", state: "", pinCode: "" });
          break;
        case 4:
          form.setFieldsValue({ interestedArea: "" });
          break;
        case 5:
          form.setFieldsValue({ participation: "", willingToJoin: false });
          break;
      }
    }

    const renderFormPage = () => {
        switch (currentPage) {
          case 0:
            return (
              <>
                <Form.Item
                  label={getCustomLabel("அலைபேசி - (Whats app No) / Mobile No", true)}
                  name="mobileNumber"
                  rules={[
                    { required: true, message: "Mobile number is required" },
                    {
                      validator: (_, value) => {
                        if (!value) return Promise.resolve();
      
                        if (value.startsWith("044") && !value.startsWith("044 ")) {
                          return Promise.reject(
                            "Landline number must be in the format '044 XXXXXXXX'.",
                          );
                        }
                        if (value.startsWith("044 ")) {
                          if (!/^044 \d{8}$/.test(value)) {
                            return Promise.reject(
                              "Landline number must be in the format '044 XXXXXXXX'.",
                            );
                          }
                        } else {
                          if (!/^\d{10}$/.test(value)) {
                            return Promise.reject(
                              "Mobile number must be exactly 10 digits.",
                            );
                          }
                        }
      
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <Input
                    disabled={editMode}
                    onChange={(e) => {
                      const inputValue = e.target.value;
                      setMobileNumber(inputValue)
                      
                      if (
                        inputValue.startsWith("044") &&
                        !inputValue.startsWith("044 ")
                      ) {
                        e.target.value = "044 ";
                      }
                      
                    }}
                    autoFocus={currentPage==0?true:false}
                  />
                </Form.Item>
                <div className="row">
                  <Form.Item
                    label={getCustomLabel(
                      "பெயர் (பெயரைத் தொடர்ந்து இன்சியல் எழுத வேண்டும்) - Name (followed by initial)",
                      true,
                    )}
                    name="name"
                    rules={[
                      { required: true, message: "Name is required" },
                      {
                        validator: (_, value) => {
                          if (!value) return Promise.resolve();
      
                          if (/\d/.test(value)) {
                            return Promise.reject(
                              "Numbers are not allowed in Name field.",
                            );
                          }
      
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <Input />
                  </Form.Item>
                </div>
                <div className="row">
                  <Form.Item
                    label="மாவட்டம் - District"
                    name="district"
                    rules={[{ required: true, message: "District is required!" }]}
                  >
                    <Select
                      showSearch
                      placeholder="Enter District Name"
                      allowClear
                      optionFilterProp="children"
                      onChange={(value) => handleSelectChange(value, "district")}
                      popupClassName="custom-district-dropdown"
                      filterOption={(input, option) => {
                        if (!option || !option.children) return false; // Ensure a boolean is always returned
                        return option.children
                          .toString()
                          .toLowerCase()
                          .includes(input.toLowerCase());
                      }}
                    >
                      {districtList?.districtList?.map((district:any) => (
                        <Select.Option key={district.districtName} value={district.districtName}>
                          {district.districtName}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </div>
              </>
            );
          case 1:
            return (
              <>
                <div className="row">
                  <Form.Item
                    label={getCustomLabel(
                      "உங்கள் ஊர் /நகரம்/பெரு நகரம் பெயர் - Name of your Village /Town / City",
                      true,
                    )}
                    name="city"
                    rules={[
                      { required: true, message: "City is required" },
                      {
                        validator: (_, value) => {
                          if (!value) return Promise.resolve();
      
                          if (/\d/.test(value)) {
                            return Promise.reject(
                              "Numbers are not allowed in City field.",
                            );
                          }
      
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <Input type='text' autoFocus={currentPage==1?true:false} />
                  </Form.Item>
                </div>
                <div className="row">
                  <Form.Item
                    label={getCustomLabel("வயது - Age", true)}
                    name="age"
                    rules={[
                      { required: true, message: "Age is required" },
                      {
                        validator: (_, value) => {
                          if (!value) return Promise.resolve();
      
                          if (!/^\d+$/.test(value)) {
                            return Promise.reject("Please enter numbers only.");
                          }
      
                          const age = parseInt(value);
                          if (age < 1 || age > 100) {
                            return Promise.reject(
                              "Please enter a valid age between 1 and 100.",
                            );
                          }
      
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <Input />
                  </Form.Item>
                </div>
                <div className="row">
                  <Form.Item
                    label={getCustomLabel(
                      "தந்தை / தாய்/ பாதுகாவலர் பெயர் - Father/Mother/ Guardian Name",
                      false,
                    )}
                    name="guardianName"
                  >
                    <Input />
                  </Form.Item>
                </div>
              </>
            );
          case 2:
            return (
              <>
                <div className="row">
                  <Form.Item
                    label={getCustomLabel(
                      "தங்கள் பணி / வேலை / தொழில்? - Occupation ?",
                      true,
                    )}
                    name="occupation"
                    rules={[{ required: true, message: "Occupation is required" }]}
                  >
                    <Radio.Group
                      onChange={(e) =>
                        setMemberDetails({
                          ...memberDetails,
                          occupation: e.target.value,
                        })
                      }
                      value={memberDetails.occupation}
                    >
                      <Space direction="vertical">
                        <Radio value="arasuvelai" autoFocus={currentPage==2?true:false}>அரசு வேலை</Radio>
                        <Radio value="thaniyarpani">தனியார் பணி</Radio>
                        <Radio value="arasupalli aasiriyar">
                          அரசுப் பள்ளி ஆசிரியர்
                        </Radio>
                        <Radio value="thaniyarpalli aasiriyar">
                          தனியார் பள்ளி ஆசிரியர்
                        </Radio>
                        <Radio value="arasukaloori aasiriyar">
                          அரசு கல்லூரி ஆசிரியர்
                        </Radio>
                        <Radio value="thaniyarkaloori aasiriyar">
                          தனியார் கல்லூரி ஆசிரியர்
                        </Radio>
                        <Radio value="kalai ariviyal kaloori maanavar">
                          கலை அறிவியல் கல்லூரி மாணவர்
                        </Radio>
                        <Radio value="poriyiyal maanavar">பொறியியல் மாணவர்</Radio>
                        <Radio value="aaivu maanavar">ஆய்வு மாணவர்</Radio>
                        <Radio value="maruthuva maanavar">மருத்துவ மாணவர்</Radio>
                        <Radio value="satta kaloori maanavar">
                          சட்டக் கல்லூரி மாணவர்
                        </Radio>
                        <Radio value="palli maanavar">பள்ளி மாணவர்</Radio>
                        <Radio value="suyathozhil">சுய தொழில்</Radio>
                      </Space>
                    </Radio.Group>
                  </Form.Item>
                </div>
              </>
            );
          case 3:
            return (
              <>
                <div className="row">
                  <Form.Item
                    label={getCustomLabel(
                      "பணி செய்யுமிடம் / மாணவர் எனில் கல்லூரி, பள்ளி விபரம் - Work Location / If you are a Student, College or School details",
                      true,
                    )}
                    name="workLocation"
                    rules={[{ required: true, message: "Work Location is required" }]}
                  >
                    <Input type='text' autoFocus={currentPage==3?true:false}/>
                  </Form.Item>
                </div>
                <div className="row">
                  <Form.Item
                    label={getCustomLabel(
                      "வீட்டு முகவரி - Residential Address",
                      true,
                    )}
                    name="residentialAddress"
                    rules={[
                      { required: true, message: "Residential Address is required" },
                    ]}
                  >
                    <Input />
                  </Form.Item>
                </div>
                <div className="row">
                  <Form.Item
                    label={getCustomLabel("மாநிலம் - State", true)}
                    name="state"
                    rules={[
                      { required: true, message: "State is required" },
                      {
                        validator: (_, value) => {
                          if (!value) return Promise.resolve();
      
                          if (/\d/.test(value)) {
                            return Promise.reject(
                              "Numbers are not allowed in State field.",
                            );
                          }
      
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <Input />
                  </Form.Item>
                </div>
                <div className="row">
                  <Form.Item
                    label={getCustomLabel("தபால் குறியீட்டு எண் - Pincode", true)}
                    name="pinCode"
                    rules={[
                      { required: true, message: "Pincode is required" },
                      {
                        validator: (_, value) => {
                          if (!value) return Promise.resolve();
      
                          if (!/^\d+$/.test(value)) {
                            return Promise.reject("Please enter numbers only.");
                          }
      
                          if (value.length !== 6) {
                            return Promise.reject(
                              "Pin code must be exactly 6 digits",
                            );
                          }
      
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <Input />
                  </Form.Item>
                </div>
              </>
            );
          case 4:
            return (
              <>
                <div className="row">
                  <Form.Item
                    label={getCustomLabel(
                      "தங்களுக்கு ஆர்வம் உள்ள துறை - Area of Interest",
                      false,
                    )}
                    name="interestedArea"
                  >
                    <Radio.Group
                      onChange={(e) =>
                        setMemberDetails({
                          ...memberDetails,
                          interestedArea: e.target.value,
                        })
                      }
                      value={memberDetails.interestedArea}
                    >
                      <Space direction="vertical">
                        <Radio value="ooviyam" autoFocus={currentPage==4?true:false}> ஓவியம் </Radio>
                        <Radio value="katturai"> கட்டுரை </Radio>
                        <Radio value="eliya parisodhanaigal">
                          {" "}
                          எளிய பரிசோதனைகள்{" "}
                        </Radio>
                        <Radio value="kavidhai"> கவிதை </Radio>
                        <Radio value="thunukugal"> துணுக்குகள் </Radio>
                        <Radio value="kadhaigal"> கதைகள் </Radio>
                        <Radio value="pugaipadangal"> புகைப்படங்கள் </Radio>
                        <Radio value="puthagangal vasithal">
                          {" "}
                          புத்தகங்கள் வாசித்தல்
                        </Radio>
                        <Radio value="uraiyatrudhal"> உரையாற்றுதல் </Radio>
                        <Radio value="naadaka kalaignar"> நாடகக் கலைஞர் </Radio>
                        <Radio value="karutharangugal"> கருத்தரங்குகள் </Radio>
                        <Radio value="payirchi pattaraigal">
                          {" "}
                          பயிற்சி பட்டறைகள்{" "}
                        </Radio>
                      </Space>
                    </Radio.Group>
                  </Form.Item>
                </div>
              </>
            );
          case 5:
            return (
              <>
                <div className="row">
                  <Form.Item
                    label={getCustomLabel(
                      "தமிழ்நாடு அறிவியல் இயக்கம் நடத்தும் நிகழ்வுகளில் பங்கேற்றுள்ளீர்களா..? - Have you ever participated in TNSF events ? ",
                      false,
                    )}
                    name="participation"
                  >
                    <Radio.Group
                      onChange={(e) =>
                        setMemberDetails({
                          ...memberDetails,
                          participation: e.target.value,
                        })
                      }
                      value={memberDetails.participation}
                    >
                      <Space direction="vertical">
                        <Radio value="thulir vinadi vina" autoFocus={currentPage==5?true:false}> துளிர் வினாடி வினா </Radio>
                        <Radio value="dhesiya kulanthaigal ariviyal maanadu">
                          {" "}
                          தேசிய குழந்தைகள் அறிவியல் மாநாடு{" "}
                        </Radio>
                        <Radio value="thulir kulandhaigal ariviyal thiruvizha">
                          {" "}
                          துளிர் குழந்தைகள் அறிவியல் திருவிழா
                        </Radio>
                        <Radio value="thulir thiranaridhal thervu">
                          {" "}
                          துளிர் திறனறிதல் தேர்வு{" "}
                        </Radio>
                        <Radio value="karutharangugal, payirchigal, vaasipu mugaamgal">
                          {" "}
                          கருத்தரங்குகள், பயிற்சிகள், வாசிப்பு முகாம்கள்{" "}
                        </Radio>
                        <Radio value="ithuvarai nigalvugalil pangerkavillai">
                          {" "}
                          இது வரை நிகழ்வுகளில் பங்கேற்கவில்லை
                        </Radio>
                      </Space>
                    </Radio.Group>
                  </Form.Item>
                </div>
                <div className="row">
                  <Form.Item
                    label={getCustomLabel(
                      "நான் தமிழ்நாடு அறிவியல் இயக்கத்தில் உறுப்பினராக இணைய விருப்பம் கொண்டுள்ளேன் - Willing to join as a TNSF Member",
                      true,
                    )}
                    name="willingToJoin"
                    valuePropName="checked"
                    rules={[
                      {
                        validator: (_, value) =>
                          value
                            ? Promise.resolve()
                            : Promise.reject(
                                new Error("You must agree to join as a TNSF Member"),
                              ),
                      },
                    ]}
                  >
                    <Checkbox ref={checkBoxRef} onFocus={onFocusCheckbox} onBlur={onBlurCheckbox}>ஆம் / Yes</Checkbox>
                  </Form.Item>
                </div>
              </>
            );
          case 6:
            return (
              <>
                <div className="row">
                  <p className="payment-info">
                    <b>தகவல் - Information: </b>
                    <br />
                    <span>
                      இந்த படிவத்தை சமர்ப்பிக்க, வருடாந்த கட்டணமாக ரூ.30 செலுத்த
                      வேண்டும்.
                    </span>
                    <br />
                    <span>
                      An annual fee of ₹30 is required to submit this form.{" "}
                    </span>
                  </p>
                </div>
              </>
            );
          case 7:
            return(
              <div style={{textAlign:"center"}} className='payment-info'>
                  <video autoPlay={currentPage==7?true:false}  muted playsInline>
                    <source src={"../../assets/images/success.webm"} type="video/webm" />
                      Your browser does not support the video tag.
                  </video>
                  <p> உங்கள் கட்டணம் வெற்றிகரமாகச் செலுத்தப்பட்டது.<br/> Your payment has been successfully processed. </p>
                  <div className='clip-box'>
                    <div className='clip-inner-box'>
                      <span className='clip-message'>{paymentId}</span>
                      <Tooltip placement="top" title={copied?"Copied":"Copy"} arrow={true}>
                        <button className='copy-Btn' onClick={copyToClipboard}>{copied ?<SiTicktick />:<IoCopyOutline />} {copied?"Copied":"Copy"}</button>
                      </Tooltip>
                    </div>
                  </div>
              </div>
            );
          case 8:
            return (
              <div style={{ textAlign: "center" }} className="payment-info">
              <video autoPlay={currentPage === 8} muted playsInline>
                <source
                src={"../../assets/images/failed.webm"}
                type="video/webm"
                />
                Your browser does not support the video tag.
              </video>
              <p>
                <strong>உங்கள் கட்டணம் முடிக்கப்படவில்லை.</strong><br />
                <strong>Your payment was not completed.</strong>
              </p>

              <p>
                நீங்கள் தவறுதலாக கட்டணத்தை ரத்துசெய்திருக்கலாம் அல்லது செயல்முறை நிறைவு பெறவில்லை.<br />
                You may have accidentally cancelled the payment or not completed the process.
              </p>
              <p>
                உங்கள் தகவல் எங்களிடம் பாதுகாப்பாக உள்ளது. உங்கள் மொபைல் எண்ணைப் பயன்படுத்தி மீண்டும் முயற்சிக்கலாம்.<br />
                Your information is safe with us. You can retry using your mobile number.
              </p>


              </div>
            );
          default:
            return null;
        }
    };
          
    const renderNavButtons = () => {
        return (
            <div className='form-actions'>
              {renderButtons()}
            </div>
        );
    };
    
    const renderButtons = () => {
      switch(currentPage) {
        case 0:
          return (
            <Flex gap={40} justify="center" style={{flexDirection: 'row-reverse'}}>
              <Button type="primary" onClick={handleNext}>Next</Button>
              <Button htmlType='button' onClick={formReset}>Clear</Button>
            </Flex>
          )
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          return (
            <Flex gap={40} justify="center" style={{flexDirection: 'row-reverse'}}>
              <Button type="primary" onClick={handleNext}>Next</Button>
              <Button htmlType='button' onClick={formReset}>Clear</Button>
              <Button htmlType='button' onClick={handlePrevious}>Previous</Button>
            </Flex>
          )
        case 6:
          return (
            <Flex gap={40} justify="center" style={{flexDirection: 'row-reverse'}}>
              <Button type="primary" htmlType='submit' onClick={handleOnSubmit} disabled={disabledSubmit}>Submit & Pay</Button>
              <Button  onClick={handlePrevious} disabled={disabledSubmit}>Previous</Button>
            </Flex>
          )
      }
    }
    useEffect(() => {
      const handler = (e: KeyboardEvent) => {
        if (e.key === 'Enter' && currentPage === 6) {
          e.preventDefault();
          handleOnSubmit()
        }
      };
    
      document.addEventListener("keydown", handler);
      return () => document.removeEventListener("keydown", handler);
    }, [currentPage, handleOnSubmit]);

    return (
        <div className='thulir-page'>
          <Modal
            open={isCompleted}
            onCancel={() => setIsCompleted(false)}
            footer={null}
            closable={false}
            centered
          >
            <Flex align="center" vertical justify="center" gap={16}>
              <InfoCircleOutlined style={{ fontSize: 28, color: "#1890ff" }} />
              <span style={{ textAlign: "center", fontSize: 16 }}>
                Your details are already submitted with a successful payment.
                <br />
                உங்கள் விவரங்கள் வெற்றிகரமான கட்டணத்துடன் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளன.
              </span>
          
              <Button
                type="primary"
                onClick={() => {
                  setIsCompleted(false);
                  form.setFieldValue("mobileNumber","");
                  setMobileNumber("");
                }}
                style={{
                  marginTop: 16,
                  padding: "4px 24px",
                  borderRadius: 8,
                  fontWeight: 600,
                }}
              >
                OK
              </Button>
            </Flex>
          </Modal>
            <Modal
                open={isModalOpen}
                footer={
                    <Flex justify="center" gap={10}>
                      <Button key="ok" type="primary" onClick={fillFormValues}>
                          OK
                      </Button>
                      <Button 
                        key="cancel" 
                        type="default" 
                        onClick={() => {
                          setIsModalOpen(false)
                          setShouldCheckPendingPayment(false)
                        }}
                        >
                          CANCEL
                      </Button>
                    </Flex>
                }
                centered
                closable={false}
            >
                <Flex align="center" vertical={true} justify='center'>
                    <InfoCircleOutlined style={{ fontSize: 24, color: "red" }} />
                    <span>Your data is already enrolled. By clicking "OK", the form will be auto-filled with your existing information.</span>
                    <br/>
                    <span>உங்கள் தகவல் ஏற்கனவே பதிவு செய்யப்பட்டுவிட்டது. "OK" என்பதைக் கிளிக் செய்தால், உங்கள் பதிவிட்ட தகவல்கள் தானாகவே படிவத்தில் பூர்த்தி செய்யப்படும்.</span>
                </Flex>
            </Modal>
            <div className='form-container'>
                <div className='membership-title'>"நீங்களும் தமிழ்நாடு அறிவியல் இயக்கத்தில் உறுப்பினராகலாம்! ஆண்டுச் சந்தா ரூபாய் 30 மட்டுமே."</div>
                <div className='membership-title1'>தமிழ்நாடு அறிவியல் இயக்கம் உறுப்பினர் படிவம் - Tamilnadu Science Forum Membership Form</div>
                <div className='google-form-wrapper'>
                 { currentPage!=7 && currentPage!=8 ? <div style={{ marginBottom: '16px', fontSize: '18px', textAlign: 'center' }}>
                  Step <b>{currentPage + 1}</b> of<b> 7</b>
                  </div>:null}
                  <Form 
                    form={form} 
                    className='membership-form' 
                    requiredMark={false} 
                    layout='vertical' 
                    initialValues={memberDetails}
                    style={{ maxWidth: '600px', margin: '0 auto' }}
                    validateTrigger={['onChange', 'onBlur']}
                  >
                    {renderFormPage()}
                    {renderNavButtons()}
                  </Form>
                </div>
            </div>
        </div>
    );
}
    export default MembershipForm;