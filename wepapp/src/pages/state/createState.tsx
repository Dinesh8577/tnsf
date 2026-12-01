import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { Form, Input, Select, Button, Flex } from 'antd';
import { countryAction } from '../../actions/countryAction';
import { stateAction } from '../../actions/stateAction';
import { useLocation, useNavigate } from 'react-router-dom';
import BackButton from '../../components/backButton';

const CreateState = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { state } = location;

    const authData = useMemo(() => JSON.parse(sessionStorage.getItem('AUTHDATA') || '{}'), []);

    const countryList = useSelector((state: any) => state.countryReducer);
    const createState = useSelector((state: any) => state.stateReducer);
    const viewState = useSelector((state: any) => state.viewStateReducer);
    const editState = useSelector((state: any) => state.editStateReducer);

    const [isDisable, setDisable] = useState(false)
    const [loadingCountries, setLoadingCountries] = useState(true);
    const [newState, setNewState] = useState({
        stateName: " ",
        stateCode: " ",
        countryId: " ",
        tenantId: authData?.tenantId,
        ...(state ? { isActive: true } : {})
    })
    const currentPath = location.state;
    useEffect(() => {
        if (!authData) {
            navigate('/');
        }
    }, [authData]);


    const handleOnChange = (e: any) => {
        const { name, value } = e.target
        setNewState({ ...newState, [name]: value })
    }
    const [form] = Form.useForm();

    const handleOnSubmit = () => {
        setDisable(true)
        if (state) {
            dispatch(stateAction.editStateRequest(state, newState))
        } else {
            dispatch(stateAction.createStateRequest(newState))
        }
    };

    useEffect(() => {
        if (authData) {
            dispatch(countryAction.listCountryRequest(authData.tenantId));
            setLoadingCountries(false);
        }
    }, [dispatch])

    useEffect(() => {
        if (createState) {
            setDisable(false);
            if (createState.isSuccess) {
                navigate("/stateList");
                form.resetFields();
                createState.isSuccess = false;
            } else if (createState.error) {
                setDisable(false);
            }
        }
    }, [createState, navigate, form]);

    useEffect(() => {
        if (editState) {
            setDisable(false);
            if (editState.isSuccess) {
                navigate("/stateList");
                form.resetFields();
                editState.isSuccess = false;
            } else if (editState.error) {
                setDisable(false);
            }
        }
    }, [editState, navigate, form]);

    const handleReset = () => {
        form.resetFields();
        setDisable(false);
        setNewState({
            stateName: "",
            stateCode: "",
            countryId: "",
            tenantId: authData?.tenantId,
            ...(state ? { isActive: true } : {})
        });
    };

    useEffect(() => {
        if (state && viewState && viewState.isSuccess) {
            const stateValues = viewState.viewState;
            const values = {
                countryId: stateValues.countryId,
                stateCode: stateValues.stateCode,
                stateName: stateValues.stateName,
                tenantId: stateValues.tenantId,
                isActive: true
            };
            form.setFieldsValue(values);
            setNewState(values);
        }
    }, [viewState, form])

    useEffect(() => {
        if (state) {
            form.resetFields();
            setNewState({
                stateName: "",
                stateCode: "",
                countryId: "",
                tenantId: "",
                isActive: true
            });
            dispatch(stateAction.viewStateRequest(state));
        }
    }, [state]);

    const handleBackClick = () => {
        navigate("/stateList");
    };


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
                >
                    <div className="top-left-container">
                        <BackButton callback={handleBackClick} />
                    </div>
                    <Form.Item
                        label="State Code"
                        name="stateCode"
                        rules={[
                            { required: true, message: 'State Code is required!' }, {
                                validator: (_, value) => {
                                    if (value && value.length > 2) {
                                        return Promise.reject('State Code must be exactly two letters.');
                                    } if (value && !/^[A-Z]*$/.test(value)) {
                                        return Promise.reject('State Code must contain only uppercase letters.');
                                    } return Promise.resolve();
                                }
                            }
                        ]}
                    >
                        <Input placeholder="Enter state code" name="stateCode" maxLength={2} onChange={handleOnChange} autoFocus />
                    </Form.Item>
                    <Form.Item
                        label="State Name"
                        name="stateName"
                        rules={[{ required: true, message: 'State Name is required!' }]}
                    >
                        <Input placeholder="Enter state name" name="stateName" onChange={handleOnChange} />
                    </Form.Item>
                    <Form.Item
                        label="Country Code"
                        name="countryId"
                        rules={[{ required: true, message: 'Please select a country code!' }]}
                    >
                        <Select placeholder="Select a country code" onSelect={(e) => setNewState({ ...newState, countryId: e })}>
                            {!loadingCountries && Array.isArray(countryList.countryList) && countryList.countryList.map((country: any, i: any) => {
                                return (
                                    <Select.Option key={i} value={country.id} >
                                        {country.countryCode}
                                    </Select.Option>
                                )
                            }
                            )}
                        </Select>
                    </Form.Item>
                    <Flex gap={40} justify="center">
                        {!currentPath && (
                            <Button className="reset-button" onClick={handleReset}>Reset</Button>
                        )}
                        <Button className='submit-button' type="primary" htmlType="submit" disabled={isDisable}>{state ? 'Update' : 'Submit'}</Button>
                    </Flex>
                </Form>
            </div>
        </div>
    );
}

export default CreateState;
