import React, { useEffect, useRef, useState } from 'react';
import { Form, Button, Modal, Flex } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { thulirAction } from '../../actions/thulirAction';
import { paymentAction } from '../../actions/paymentsAction';

import ThulirFormStep1 from '../../components/thulirForm/ThulirFormStep1';
import ThulirFormStep2 from '../../components/thulirForm/ThulirFormStep2';
import ThulirFormStep3 from '../../components/thulirForm/ThulirFormStep3';
import ThulirFormStep4 from '../../components/thulirForm/ThulirFormStep4';
import ThulirFormStep5 from '../../components/thulirForm/ThulirFormStep5';
import ThulirFormStep6 from '../../components/thulirForm/ThulirFormStep6';
import ThulirFormStep7 from '../../components/thulirForm/ThulirFormStep7'; 

import { ThulirFormButtons } from '../../components/thulirForm/ThulirFormButtons';
import { initialValue, steps, fieldNamesPerStep } from '../../components/thulirForm/thulirFormConfig';
import ThulirFormStep8 from '../../components/thulirForm/ThulirFormStep8';
import { districtAction } from '../../actions/districtAction';

const GoogleForm: React.FC = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [form] = Form.useForm();
    const dispatch = useDispatch(); 

    const thulirFormCreateResponse = useSelector((state: any) => state.thulirFormCreate);
    const createOrderResponse = useSelector((state: any) => state.createOrderReducer);
    const paymentCaptureResponse = useSelector((state: any) => state.paymentCaptureReducer);
    const thulirFormUpdateResponse = useSelector((state: any) => state.updateThulirFormPaymentStatus);
    const getPendingPaymentThulirMemberResponse = useSelector((state:any)=>state.getPendingPaymentThulirMember) 
    const districtList = useSelector((state:any) => state.listPublicDistrictReducer)

    const [thulirFormData, setThulirFormData] = useState(initialValue);
    const [isCopied, setIsCopied] = useState<boolean>(false);
    const [paymentId, setPaymentId] = useState<string>("");
    const [isEditMode,setIsEditMode] = useState<boolean>(false);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [isCompleted,setIsCompleted] = useState<boolean>(false);
    const [disableSubmit,setDisableSubmit] = useState<boolean>(false);

    const inputRefs = useRef<{ [key: string]: any }>({});

    useEffect(() => {
     dispatch(districtAction.listPublicDistrictRequest(process.env.TENANT_ID))
    },[dispatch])
   
    useEffect(() => {
      const firstField = fieldNamesPerStep[currentStep]?.[0];
      if (!firstField) return;
      const ref = inputRefs.current[firstField];
      if (ref && ref.focus) {
        setTimeout(() => ref.focus(), 100);
      } else if (ref && ref.input && ref.input.focus) {
        setTimeout(() => ref.input.focus(), 100);
      }
    }, [currentStep]);

    useEffect(() => {
      const handleGlobalKeyDown = async (e: KeyboardEvent) => {
        if (e.key === "Enter" && currentStep === 5) {
          // e.preventDefault();
          try {
            await handleSubmit();
          } catch (err) {
            console.error("Form submission error:", err);
          }
        }
      };
    
      window.addEventListener("keydown", handleGlobalKeyDown);
    
      return () => {
        window.removeEventListener("keydown", handleGlobalKeyDown);
      };
    }, [currentStep, ]);


    const handleNext = async () => {      
        try {
            const currentFields = steps[currentStep].fields;
            await form.validateFields();
            const values = form.getFieldsValue(currentFields);
            setThulirFormData({...thulirFormData, ...values });
            setCurrentStep(currentStep + 1);
        } catch (errorInfo) { }
    };

    const handlePrevious = () => setCurrentStep(currentStep - 1);

    const handleOnChange = (e: any) => {
      const { name, value } = e.target
      setThulirFormData({ ...thulirFormData, [name]: value })
    }

    const handleSelectChange = (value: string, fieldName: string) => {
        setThulirFormData({ ...thulirFormData, [fieldName]: value });
    };

    const handleSubmit = async () => {
      setDisableSubmit(true);
        try {
            await form.validateFields();
            if(isEditMode){
              dispatch(thulirAction.thulirFormCreateRequest({_id:getPendingPaymentThulirMemberResponse.thulirMember._id,...thulirFormData}));
            }else{
              dispatch(thulirAction.thulirFormCreateRequest(thulirFormData));
            }
        } catch (errorInfo) { }
    };

    const handleBlur=()=>{
      if (thulirFormData.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(thulirFormData.email)) {
        dispatch(thulirAction.getPendingPaymentThulirMember({email:thulirFormData.email}));
      } 
    }

    const checkForApsiDomain = (email:string)=>{
    return email.endsWith("apsilabs.com") ? true : false;
  }

    const handleClearForm = () => {
 
        let currentFields = fieldNamesPerStep[currentStep] 
        const firstField: any = currentFields?.[0] 
        if(getPendingPaymentThulirMemberResponse.isSuccess && getPendingPaymentThulirMemberResponse?.thulirMember?.paymentStatus === "Pending" && currentStep === 0){
          currentFields.splice(0,1)
        }
        form.resetFields(currentFields);
        setTimeout(() => {
                const ref = inputRefs.current[firstField];
                if (ref) {
                    if (ref.focus) ref.focus();
                    else if (ref.input && ref.input.focus) ref.input.focus();
        }}, 200); 
    }

    const copyToClipboard=()=>{
      navigator.clipboard.writeText(paymentId)  
      .then(() => {setIsCopied(true)})
      .catch(err => {
        console.error("Failed to copy: ", err);
      });
      setTimeout(()=>{
        setIsCopied(false);
      },5000)
    }
    
    const fillFormValues=()=>{
      setIsEditMode(true);
      setCurrentStep(0);
      setIsModalOpen(false);
      const formInitialValues = {
        email:getPendingPaymentThulirMemberResponse.thulirMember.email,
        district:getPendingPaymentThulirMemberResponse.thulirMember.district,
        city:getPendingPaymentThulirMemberResponse.thulirMember.city,
        schoolName:getPendingPaymentThulirMemberResponse.thulirMember.schoolName,
        schoolType:getPendingPaymentThulirMemberResponse.thulirMember.schoolType,
        homeLocation:getPendingPaymentThulirMemberResponse.thulirMember.homeLocation,
        homeName:getPendingPaymentThulirMemberResponse.thulirMember.homeName,
        registrationNumber:getPendingPaymentThulirMemberResponse.thulirMember.registrationNumber,
        registrationDate:dayjs(getPendingPaymentThulirMemberResponse.thulirMember.registrationDate),
        address:getPendingPaymentThulirMemberResponse.thulirMember.address,
        guideContact:Number(getPendingPaymentThulirMemberResponse.thulirMember.guideContact),
        childCoordinatorName:getPendingPaymentThulirMemberResponse.thulirMember.childCoordinatorName,
        districtCoordinatorName:getPendingPaymentThulirMemberResponse.thulirMember.districtCoordinatorName,
        children: getPendingPaymentThulirMemberResponse.thulirMember.children.map((i:any) => ({ name: i.name, role: i.role,village:i.village})),
        magazine: getPendingPaymentThulirMemberResponse.thulirMember.magazine
      };
      if (getPendingPaymentThulirMemberResponse?.thulirMember) {
        setThulirFormData({
          tenantId:process.env.TENANT_ID,
          email: getPendingPaymentThulirMemberResponse?.thulirMember.email,
          district: getPendingPaymentThulirMemberResponse.thulirMember.district,
          city: getPendingPaymentThulirMemberResponse.thulirMember.city,
          schoolName: getPendingPaymentThulirMemberResponse.thulirMember.schoolName,
          schoolType: getPendingPaymentThulirMemberResponse.thulirMember.schoolType,
          homeLocation: getPendingPaymentThulirMemberResponse.thulirMember.homeLocation,
          homeName: getPendingPaymentThulirMemberResponse.thulirMember.homeName,
          registrationNumber: getPendingPaymentThulirMemberResponse.thulirMember.registrationNumber,
          registrationDate: getPendingPaymentThulirMemberResponse.thulirMember.registrationDate,
          address: getPendingPaymentThulirMemberResponse.thulirMember.address,
          guideContact: getPendingPaymentThulirMemberResponse.thulirMember.guideContact,
          childCoordinatorName: getPendingPaymentThulirMemberResponse.thulirMember.childCoordinatorName,
          districtCoordinatorName: getPendingPaymentThulirMemberResponse.thulirMember.districtCoordinatorName,
          paymentStatus: "Pending",
          razorpayPaymentId:"",
          razorpayOrderId:"",
          razorpaySignature:"",
          magazine: getPendingPaymentThulirMemberResponse.thulirMember.magazine,
          children: getPendingPaymentThulirMemberResponse.thulirMember.children.map((i:any) => ({ name: i.name, role: i.role,village:i.village})),
          isActive: false
        });
      }
      form.setFieldsValue(formInitialValues);
    }

    useEffect(() => {
      if(thulirFormCreateResponse.isSuccess) {
        dispatch(paymentAction.createOrder(
          { 
            amount:checkForApsiDomain(thulirFormData.email) ? 1 :process.env.THULIR_AMOUNT, 
            email: thulirFormData.email, 
            form_type: "Thulir" 
          }));
      }
      setDisableSubmit(false);
    },[thulirFormCreateResponse, dispatch, thulirFormData.email]);

    useEffect(()=>{
      if(createOrderResponse && createOrderResponse.isSuccess){  
        const { newOrder }:any = createOrderResponse;
        if(process.env.RAZOR_PAY_KEY_ID){
          const options = {
            key: process.env.RAZOR_PAY_KEY_ID,
            amount: newOrder.amount,
            currency: newOrder.currency,
            name: "TNSF ThulirForm",
            description: "ThulirForm enroll Fee",
            order_id: newOrder.id,
            handler: async function (response:any) {   
              setPaymentId(response.razorpay_payment_id);
              dispatch(paymentAction.paymentCapture({
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_order_id: response.razorpay_order_id, 
                    razorpay_signature: response.razorpay_signature
                  }));    
                },
                 modal: {
                    ondismiss: function () {
                      setCurrentStep(7);
                    }
                  },
                prefill:{
                  email: thulirFormData.email,
                  contact: thulirFormData.guideContact
            },
            theme: {
                color: "#c75b73" 
              }
            }
            const razorpayInstance = new (window as any).Razorpay(options);     
            razorpayInstance.open();
        }
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    },[createOrderResponse]);

    useEffect(()=>{
    if(paymentCaptureResponse && paymentCaptureResponse.isSuccess){       
        const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = paymentCaptureResponse.paymentId;
        setPaymentId(razorpay_payment_id);
        const updatedPaymentDetails = {
            paymentStatus: "Completed",
            razorpayPaymentId: razorpay_payment_id,
            razorpayOrderId: razorpay_order_id,
            razorpaySignature: razorpay_signature,
        }
        if(isEditMode){
          dispatch(thulirAction.updateThulirFormPaymentStatus({id:getPendingPaymentThulirMemberResponse.thulirMember._id,data:updatedPaymentDetails}));
        }
        else{
          dispatch(thulirAction.updateThulirFormPaymentStatus({id:thulirFormCreateResponse.thulirFormData._id,data:updatedPaymentDetails,})); 
        }
      }
      setDisableSubmit(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    },[paymentCaptureResponse])

    useEffect(()=>{
      if(thulirFormUpdateResponse.isSuccess){
        setPaymentId(thulirFormUpdateResponse.formData.razorpayPaymentId);
        setCurrentStep(6);
      }
      setDisableSubmit(false);
    },[thulirFormUpdateResponse])

    useEffect(()=>{
      if(getPendingPaymentThulirMemberResponse && getPendingPaymentThulirMemberResponse.isSuccess){
        if(getPendingPaymentThulirMemberResponse?.thulirMember?.paymentStatus === "Completed"){
          setIsCompleted(true)
        }else {
          setIsModalOpen(true)
        }
setDisableSubmit(false);
      }
    },[getPendingPaymentThulirMemberResponse])

    const stepForm = () => {
      switch (currentStep) {
        case 0:
          return (
            <ThulirFormStep1
              inputRefs={inputRefs}
              thulirFormData={thulirFormData}
              handleOnChange={handleOnChange}
              handleSelectChange={handleSelectChange}
              handleBlur={handleBlur}
              isEditMode={isEditMode}
              districtList={districtList?.districtList ?? []}
            />
          );
        case 1:
          return (
            <ThulirFormStep2
              inputRefs={inputRefs}
              thulirFormData={thulirFormData}
              setThulirFormData={setThulirFormData}
              handleOnChange={handleOnChange}
            />
          );
        case 2:
          return (
            <ThulirFormStep3
              form={form}
              inputRefs={inputRefs}
              thulirFormData={thulirFormData}
              setThulirFormData={setThulirFormData}
              handleOnChange={handleOnChange}
            />
          );
        case 3:
          return (
            <ThulirFormStep4
              inputRefs={inputRefs}
              handleOnChange={handleOnChange}
              thulirFormData={thulirFormData}
            />
          );
        case 4:
          return (
            <ThulirFormStep5 
             thulirFormData={thulirFormData}
             inputRefs={inputRefs}
             handleOnChange={handleOnChange}
             setThulirFormData = {setThulirFormData}

            />
          );
        case 5:
          return (
            <ThulirFormStep6/>
          );
        case 6:
          return (
            <ThulirFormStep7
              paymentId={paymentId}
              isCopied={isCopied}
              copyToClipboard={copyToClipboard}
            />
          );
        case 7:
          return(
            <ThulirFormStep8
            />
          )
        default:
          return null;
      }
    };
    
    const renderNavButtons = () => {
        return (
            <div className='form-actions'>
              <ThulirFormButtons
                currentStep={currentStep}
                handleOnCancel={handleClearForm}
                handleNext={handleNext}
                handlePrevious={handlePrevious}
                handleSubmit={handleSubmit}
                disableSubmit={disableSubmit}
              />
            </div>
        );
    };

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
                  form.setFieldValue("email","")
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
                <div>
                    <h1 className='form-title'>தமிழ்நாடு அறிவியல் இயக்கம் - துளிர் இல்லம் பதிவுப் படிவம்</h1>
                </div>
                <div className='google-form-wrapper' >
                  { currentStep!=6 && currentStep!=7 ? <div style={{ marginBottom: '16px', fontSize: '18px', textAlign: 'center' }}>
                  Step <b>{currentStep + 1}</b> of<b> 6</b>
                  </div>:null}
                    <Form 
                      form={form} 
                      layout="vertical" 
                      className='form'
                      validateTrigger={['onChange', 'onBlur']}
                       >
                        {stepForm()}
                        {renderNavButtons()}
                    </Form>
                </div>
            </div>
        </div>
    );
};

export default GoogleForm;

