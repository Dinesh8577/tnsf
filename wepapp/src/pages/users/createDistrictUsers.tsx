import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { Form, Input, Button, Flex } from 'antd';
import { useNavigate } from 'react-router-dom';
import { userActions } from '../../actions/userAction';
import { access, role } from '../../actions/constants/common';
import { districtAction } from '../../actions/districtAction';
import BackButton from '../../components/backButton';
import RoleSelector from '../../components/users/formFields/roleSelector';
import PermissionCheckboxGroup from '../../components/users/formFields/permissionCheckboxGroup';
import DistrictSelector from '../../components/users/formFields/districtSelector';
import { getDistrictsWithDisableFlag } from '../../components/users/hooks/getUserFormContext';

const CreateDistrictUsers = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const createUser = useSelector((state: any) => state.createUser);
    const userRoles = useSelector((state: any) => state.getRole);
    const districtList = useSelector((state: any) => state.listDistrictReducer);
    const profile = useSelector((state: any) => state.getProfile);
    const userRoleAccess = profile?.profileData?.roleName;

    const [isDisabled, setDisable] = useState(false)
    const [userRole, setUserRole] = useState('');
    const [userDistrict, setUserDistrict] = useState('');
    const [districtId, setDistrictId] = useState<any>('');
    const [districtUser, setDistrictUser] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phoneNumber: "",
        roleId: "",
        districtIds:[],
        access: ["view",'common_access']
    })

    const authData = sessionStorage.getItem('AUTHDATA');
    useEffect(() => {
        if (!authData) {
            navigate('/');
        }
    }, [authData, navigate]);

    const authValues = authData ? JSON.parse(authData) : '';
    const updatedDistricts: any = getDistrictsWithDisableFlag(districtList?.districtList,authValues)
    const [form] = Form.useForm();

    const handleOnChange = (e: any) => {
        const { name, value } = e.target
        setDistrictUser({ ...districtUser, [name]: value })
    }

    const handleDistrictSelect = (districtId: any) => {
        setDistrictUser((prev:any) => ({...prev,districtIds:[...districtId]}))
    }

    const handleSelectRole = (e:any) => {
        setDistrictUser({ ...districtUser, roleId: e })
    }

    const handlePermissionSelect = (e:Array<string>) => {
        setDistrictUser((prev:any) => ({...prev,access:[...e]}))
    }

    const handleOnSubmit = () => {
        dispatch(userActions.createUserRequest({...districtUser,access:[...districtUser.access,access.COMMON_ACCESS]}));
    };

    useEffect(() => {
        if (createUser) {
            setDisable(false);
            if (createUser.isSuccess) {
                navigate("/listUsers")
                form.resetFields();
            }
        }
        createUser.isSuccess = false;
    }, [createUser.isSuccess]);

    useEffect(() => {
        if (userRole === role.districtAdmin) {
            setDistrictUser(prevState => ({ ...prevState, districtId: districtId }));
        }
    }, [districtId]);

    useEffect(() => {
        if (authData) {
            const parsedData = JSON.parse(authData);
            setUserRole(parsedData.role)
            setUserDistrict(parsedData.districtName)
            setDistrictId(parsedData.districtId)
        }
        if (userRole === role.districtAdmin) {
            const values = {
                districtId: userDistrict ? userDistrict : 'no state available'
            }
            form.setFieldsValue(values)
        }
        if (authData) {
            dispatch(userActions.getRoleRequest())
            dispatch(districtAction.listDistrictRequest(authValues.tenantId));
        }
    }, [authData, userRole, userDistrict])

   const handleBackClick = () => {
        navigate("/listUsers");
    };
    return (
        <div className='create-page'>
            <div className='dist-create-form-wrapper'>
                <Form
                    className='create-form'
                    form={form}
                    requiredMark={false}
                    colon={false}
                    layout="vertical"
                    onFinish={handleOnSubmit}
                     validateTrigger="onBlur"
                >
                    <div className="top-left-container">
                        <BackButton callback={handleBackClick} />
                    </div>
                    <Form.Item
                        label="First Name"
                        name="firstName"
                        rules={[{ required: true, message: 'First Name is required!' }]}
                       
                    >
                        <Input placeholder="Enter first name" name="firstName" onChange={handleOnChange} autoFocus/>
                    </Form.Item>
                    <Form.Item
                        label="Last Name"
                        name="lastName"
                        rules={[{ required: true, message: 'Last Name is required!' }]}
                    >
                        <Input placeholder="Enter last name" name="lastName" onChange={handleOnChange} />
                    </Form.Item>
                    <Form.Item
                        label="Email Address"
                        name="email"
                        rules={[{ required: true, message: 'Email Address is required!' }, { type: "email", message: 'Enter a valid mail address' }
                        ]}
                    >
                        <Input placeholder="Enter email address" name="email" onChange={handleOnChange} autoComplete="off" />
                    </Form.Item>
                    <Form.Item label='Phone Number' name='phoneNumber' rules={[{ pattern: /^[0-9]{10}$/, message: "Phone number is not valid" },
                    ({ getFieldValue }) => ({
                        validator(_, value) {
                            if (value || getFieldValue("phoneNumber")) { return Promise.resolve(); } return Promise.reject(new Error("Phone Number is required!"));
                        }
                    })]}>
                        <Input placeholder='Enter phone number' name='phoneNumber' onChange={handleOnChange} />
                    </Form.Item>
                    <RoleSelector
                     roles={userRoles?.roles ?? []}
                     allowedRoles={userRoleAccess === "DISTRICT MEMBER" ? ["DISTRICT_MEMBER"] : ["DISTRICT_ADMIN","DISTRICT_MEMBER"]}
                     disabled={false}
                     onSelect={handleSelectRole}
                     name='roleId'
                     label="Role"
                    />
                    <PermissionCheckboxGroup
                     name={"access"}
                     onChange={handlePermissionSelect}
                     value={districtUser.access}
 
                    />
                    <Form.Item label='Password' name="password"
                        rules={[{ required: true, message: "Password is required!" },
                        {
                            pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]{6,}$/,
                            message:
                                "Please use strong password"
                        }
                        ]}>
                        <Input.Password data-testid='password' placeholder="Password" name="password" onChange={handleOnChange} autoComplete="new-password" />
                    </Form.Item>
                    <DistrictSelector
                     districts={updatedDistricts ?? []}
                     onChange={handleDistrictSelect}
                     lockedToDistrict={false}
                     disabled={false}
                     value={districtUser.districtIds}
                     form={form}
                    />
                    <Flex gap={40} justify="center" >
                        <Button className='submit-button' type="primary" htmlType="submit" disabled={isDisabled}>Submit</Button>
                    </Flex>
                </Form>
            </div>
        </div>
    );
}

export default CreateDistrictUsers;
