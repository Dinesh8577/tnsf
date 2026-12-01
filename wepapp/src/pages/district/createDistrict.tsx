import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { Form, Input, Select, Button, Flex } from 'antd';
import { stateAction } from '../../actions/stateAction';
import { useLocation, useNavigate } from 'react-router-dom';
import { districtAction } from '../../actions/districtAction';
import { role } from '../../actions/constants/common';
import BackButton from '../../components/backButton';
import { sessionStorageGet, sessionStorageRemove, sessionStorageSet } from '../../services/helper';

const CreateDistrict = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    let Path: String = window.location.pathname.split('/')[2];
    const createDistrict = useSelector((state: any) => state.createDistrictReducer)
    const viewDistrict = useSelector((state: any) => state.viewDistrictReducer);
    const editDistrict = useSelector((state: any) => state.editDistrictReducer);

    const stateList = useSelector((state: any) => state.listStateReducer);

    const authData = useMemo(() => JSON.parse(sessionStorage.getItem('AUTHDATA') || '{}'), []);
    const authValues = typeof authData === "string" ? JSON.parse(authData) : authData;

    const [isDisable, setDisable] = useState(false)
    const [state, setStateList] = useState<any>([]);
    const [currentPath, setCurrentPath] = useState(location.state || sessionStorageGet('EDIT_DISTRICT_ID'));

    const [newDistrict, setNewDistrict] = useState({
        districtName: "",
        districtCode: "",
        stateId: authData.role == role.stateAdmin ? authData.stateId : "",
        tenantId: authData.tenantId,
    })

    useEffect(() => {
        if (!authData) {
            navigate('/');
        }
    }, [authData, navigate]);

    useEffect(() => {
        if(Path === "editDistrict"&&currentPath){
            sessionStorageSet('EDIT_DISTRICT_ID',currentPath)
        }
    },[Path, currentPath])


    const handleDistrictSelect = (e: any) => {
        setDisable(false);
        setNewDistrict({ ...newDistrict, stateId: e })
    }

    const handleOnChange = (e: any) => {
        setDisable(false)
        const { name, value } = e.target
        setNewDistrict({ ...newDistrict, [name]: value })
    }
    const [form] = Form.useForm();


    const handleOnSubmit = () => {
        setDisable(true)
        if (currentPath) {
            if (viewDistrict && viewDistrict.isSuccess) {
                const stateValues = viewDistrict.viewDistrict;
                const submissionData = {
                    ...newDistrict,
                    stateId: authData.role === role.superAdmin ? viewDistrict?.viewDistrict?.stateId : authData.role == role.stateAdmin ? stateValues.stateId : authData.stateId
                };
                dispatch(districtAction.editDistrictRequest(currentPath, submissionData))
            }
        } else {

            dispatch(districtAction.createNewDistrictRequest(newDistrict))
        }
    };

    useEffect(() => {
        if (authData) {
            dispatch(stateAction.listStateRequest(authData.tenantId));
        }
    }, [dispatch, authData])

    useEffect(() => {
        if (createDistrict) {
            setDisable(false);
            if (createDistrict.isSuccess) {
                navigate("/districtList")
                form.resetFields();
            }
        }
        createDistrict.isSuccess = false;
    }, [createDistrict, form, navigate]);

    useEffect(() => {
        if (editDistrict && editDistrict.isSuccess) {
            navigate("/districtList")
            form.resetFields();
        }
        editDistrict.isSuccess = false;
    }, [editDistrict, form, navigate])

    useEffect(() => {
        if (currentPath && viewDistrict && viewDistrict.isSuccess && Array.isArray(stateList.list) && stateList.list.length > 0) {
            const stateValues = viewDistrict.viewDistrict;
            const stateIdFromViewDistrict = stateList.list.find((state: any) => state._id === stateValues.stateId);
            const values = {
                districtCode: stateValues.districtCode,
                districtName: stateValues.districtName,
                stateId: stateIdFromViewDistrict ? stateIdFromViewDistrict.stateCode : stateValues.stateId,
                tenantId: stateValues.tenantId,
            };
            form.setFieldsValue(values);
            setNewDistrict(values);
        }
    }, [currentPath, viewDistrict, stateList, form]);

    useEffect(() => {
        if (stateList && stateList.isSuccess) {
            if (authData.role == role.stateAdmin) {
                const stateData = stateList.list.find((state: any) => state._id === authData.stateId);
                form.setFieldsValue({ stateId: stateData.stateCode });
            } else {
                const stateData = stateList.list.filter((state: any) => state.isActive);
                setStateList(stateData);

            }
        }
    }, [stateList.isSuccess])

    useEffect(() => {
        if (currentPath) {
            form.resetFields();
            setNewDistrict({
                districtCode: "",
                districtName: "",
                stateId: "",
                tenantId: "",
            });
            dispatch(districtAction.viewDistrictRequest(currentPath));
        }
    }, [currentPath])

    const handleOnReset = () => {
        if (authValues.role === "SUPER_ADMIN") {
            form.resetFields();
        } else {
            form.setFieldsValue({
                districtCode: "",
                districtName: ""
            });
            form.setFields([
                { name: "districtCode", errors: [] },
                { name: "districtName", errors: [] }
            ]);
        }
    };

    const handleBackClick = () => {
        navigate("/districtList");
    };

    useEffect(() => {
      return () => {
        sessionStorageRemove('EDIT_DISTRICT_ID');
      };
    }, []);


    return (
        <div className='create-page'>
            <div className='create-form-wrapper'>
                <Form
                    className='create-form'
                    form={form}
                    requiredMark={false}
                    colon={false}
                    layout="vertical"
                    onFinish={handleOnSubmit}
                    validateTrigger={['onChange', 'onBlur']}
                >
                    <div className="top-left-container">
                        <BackButton callback={handleBackClick} />
                    </div>
                    <Form.Item
                        label="District Code"
                        name="districtCode"
                        rules={[
                            {
                                required: true,
                                message: 'District Code is required!'
                            },
                            {
                                validator: (_, value) => {
                                    if (value && (value.length < 3 || value.length > 4)) {
                                        return Promise.reject('District Code must be 3 or 4 letters.');
                                    }
                                    if (value && !/^[A-Z]*$/.test(value)) {
                                        return Promise.reject('District Code must contain only uppercase letters.');
                                    }
                                    return Promise.resolve();
                                }
                            }
                        ]}
                    >
                        <Input
                            placeholder="Enter District code"
                            name="districtCode"
                            maxLength={4}
                            onChange={handleOnChange}
                            autoFocus
                        />
                    </Form.Item>
                    <Form.Item
                        label="District Name"
                        name="districtName"
                        rules={[{ required: true, message: 'District Name is required!' }]}
                    >
                        <Input placeholder="Enter District name" name="districtName" onChange={handleOnChange} />
                    </Form.Item>
                    <Form.Item
                        label="State Code"
                        name="stateId"
                        rules={[{ required: true, message: 'Please select a State code!' }]}
                    >
                        <Select placeholder="Select a State code" onSelect={handleDistrictSelect} disabled={authData.role == role.stateAdmin} >
                            {state.length > 0 && state.map((state: any, i: any) => (
                                <Select.Option key={i} value={state._id}>
                                    {state.stateCode}
                                </Select.Option>
                            ))}
                        </Select>

                    </Form.Item>
                    <Flex gap={40} justify="center" style={{flexDirection: 'row-reverse'}}>
                        <Button className='submit-button' type="primary" htmlType="submit" disabled={isDisable}>{currentPath ? 'Update' : 'Submit'}</Button>
                        {!currentPath && (
                            <Button className="reset-button" onClick={handleOnReset}>Reset</Button>
                        )}
                    </Flex>
                </Form>
            </div>
        </div>
    );
}

export default CreateDistrict;
