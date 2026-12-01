import { Button, Form, Input, DatePicker, Select } from 'antd';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { authActions } from '../../actions/authAction';
import { isAtLeast18YearsOld } from '../../services/helper';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';


const Registration: React.FC = () => {

    const [form] = Form.useForm();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const registration = useSelector((state: any) => state.memberRegistration);

    const [registrationDetails, setRegisterDetails] = useState({
        firstName: "",
        lastName: '',
        gender: '',
        dateOfBirth: '',
        email: '',
        address: '',
        city: '',
        state: '',
        postalCode: '',
        phoneNumber: '',
        contactNumber: '',
        password: '',
        roleName: process.env.ROLE_MEMBER
    })

    useEffect(() => {
        form.resetFields();
        
        form.setFieldsValue({
            email: '',
            password: '',
            confirmPassword: ''
        });

        setRegisterDetails({
            firstName: "",
            lastName: '',
            gender: '',
            dateOfBirth: '',
            email: '',
            address: '',
            city: '',
            state: '',
            postalCode: '',
            phoneNumber: '',
            contactNumber: '',
            password: '',
            roleName:process.env.ROLE_MEMBER
        });
    }, [form]);

    const handleOnCancel = () => {
        registration.isSuccess = false;
        // Add history entry before navigating back
        window.history.pushState({ from: 'register' }, '', '/');
        navigate('/', { replace: true });
        setRegisterDetails({
            firstName: '',
            lastName: '',
            gender: '',
            dateOfBirth: '',
            email: '',
            address: '',
            city: '',
            state: '',
            postalCode: '',
            phoneNumber: '',
            contactNumber: '',
            password: '',
            roleName: process.env.ROLE_MEMBER});   
    };

    const handleChange = (e: any) => {
        const { name, value } = e.target;
        const stateName = name.replace('register_', '');
        setRegisterDetails({ ...registrationDetails, [stateName]: value })
    }

    const handleOnDateChange = (dateStr: any) => {
        setRegisterDetails({ ...registrationDetails, dateOfBirth: dateStr })
    }

    const handleOnSubmit = () => {
        dispatch(authActions.memberRegistrationRequest(registrationDetails));
    }

    const disableFutureDates = (current: Dayjs): boolean => {
        return current && current > dayjs().endOf('day');
    };

    useEffect(() => {
        if (registration && registration.isSuccess) {
            navigate('/')
            registration.isSuccess = false;
        }
    }, [registration, navigate])

      useEffect(() => {
        const handlePopState = () => {
            const isLogged = sessionStorage.getItem('AUTHDATA');
            
            if (isLogged) {
                navigate('/dashboard', { replace: true });
            } else {
                registration.isSuccess = false;
                navigate('/', { replace: true });
            }
        };

        window.addEventListener('popstate', handlePopState);

        return () => {
            window.removeEventListener('popstate', handlePopState);
            registration.isSuccess = false;
        };
    }, [navigate, registration]);

    return (
        <div className='register-page'>
            <div className='register-title'>Registration</div>
            <div className='form-wrapper'>
                <Form form={form} className='register-form' requiredMark={false} layout='vertical' onFinish={handleOnSubmit}>
                    <div className='row'>
                        <Form.Item label='First Name' name='firstName' rules={[{ required: true, message: "First name is required" }]}>
                            <Input name='register_firstName' onChange={handleChange} />
                        </Form.Item>
                        <Form.Item label='Last Name' name='lastName'>
                            <Input name='lastName' onChange={handleChange} />
                        </Form.Item>
                    </div>
                    <div className='row'>
                        <Form.Item label='Gender' name='gender' className="gender-field-wrapper" rules={[{ required: true, message: "Gender is required" }]}>
                            <Select onSelect={(value) => {
                                setRegisterDetails({ ...registrationDetails, gender: value })
                            }}>
                                <Select.Option value='Male'>Male</Select.Option>
                                <Select.Option value='Female'>Female</Select.Option>
                                <Select.Option value='Transgender'>Transgender</Select.Option>
                            </Select>
                        </Form.Item>
                         <Form.Item label="Date of Birth" name="dateOfBirth" rules={[
                                { required: true, message: "Date of birth is required" },
                                ({ getFieldValue }) => ({
                                    validator(_, value) {
                                        if (!value) {
                                            return Promise.resolve();
                                        }
                                        if (!isAtLeast18YearsOld(value)) {
                                            return Promise.reject(new Error("You must be at least 18 years old!"));
                                        }
                                        return Promise.resolve();
                                    }
                                })
                            ]}
                        >
                            <DatePicker name='dateOfBirth' placeholder='select date' format="YYYY-MM-DD" onChange={handleOnDateChange} disabledDate={disableFutureDates}
                                style={{ width: '100%' }}/>
                        </Form.Item>
                    </div>
                    <div className='row-email'>
                        <Form.Item label='Email' name='email' rules={[{ required: true, message: "Email is required" },{type :'email',message : 'Please enter valid email'}]}>
                            <Input name='email' onChange={handleChange} autoComplete="off" />
                        </Form.Item>
                    </div>
                    <div className='row'>
                        <Form.Item label='Address' name='address' rules={[{ required: true, message: "Address is required" }]}>
                            <Input name='address' onChange={handleChange} />
                        </Form.Item>

                        <Form.Item label='City' name='City' rules={[{ required: true, message: "City is required" }]}>
                            <Input name='city' onChange={handleChange} />
                        </Form.Item>
                    </div>
                    <div className='row'>
                        <Form.Item label='State' name='State' rules={[{ required: true, message: "State is required" }]}>
                            <Input name='state' onChange={handleChange} />
                        </Form.Item>

                        <Form.Item label='Postal Code' name='postalCode' rules={[{ required: true, message: "Postal is required" },
                        {
                            pattern: /^[0-9]{6}$/,
                            message: "Postal code must be exactly 6 digits"
                        }]}>
                            <Input name='postalCode' onChange={handleChange} />
                        </Form.Item>
                    </div>
                    <div className='row'>
                        <Form.Item label='Phone Number' name='phoneNumber' rules={[{ pattern: /^[0-9]{10}$/, message: "Phone number is not valid" },
                        ({ getFieldValue }) => ({
                            validator(_, value) {
                                if (value || getFieldValue("landLine")) { return Promise.resolve(); } return Promise.reject(new Error("Phone Number is required!"));
                            }
                        })]}>
                            <Input name='phoneNumber' onChange={handleChange} />
                        </Form.Item>
                        <Form.Item label='Contact Number' name='contactNumber' rules={[{ pattern: /^\d{8,12}$/, message: "Contact Number is not valid!", required: false }]}>
                            <Input name='contactNumber' onChange={handleChange} />
                        </Form.Item>
                    </div>
                    <div className='row'>
                        <Form.Item label='Password' name='password' rules={[{ required: true, message: "Password is required!" },
                        {
                            pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]{6,}$/,
                            message:
                                "Please use strong password"
                        }
                        ]}>
                            <Input.Password name='password' onChange={handleChange} autoComplete="new-password"/>
                        </Form.Item>
                        <Form.Item label='Confirm Password' name='confirmPassword' rules={[{ required: true, message: 'Please confirm your password!', },
                        ({ getFieldValue }) => ({
                            validator(_, value) {
                                if (!value || getFieldValue('password') === value) { return Promise.resolve() }
                                return Promise.reject(new Error('The new password that you entered do not match!'))
                            },
                        }),]}>
                            <Input.Password name='confirmPassword' autoComplete="new-password"/>
                        </Form.Item>
                    </div>
                    <div className='form-actions'>
                        <Button htmlType='button' onClick={handleOnCancel}>Cancel</Button>
                        <Button htmlType="reset"> Reset</Button>
                        <Button type="primary"  htmlType="submit">Submit</Button>
                    </div>
                </Form>
            </div>
        </div>
    )
}

export default Registration