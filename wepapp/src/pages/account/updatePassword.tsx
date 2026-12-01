import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Button, Form, Input } from "antd";
import { userActions } from "../../actions/userAction";
import { useNavigate } from "react-router-dom";
import GlobalLoadingSpinner from "../../components/spinner";
import { IoArrowBack } from "react-icons/io5";

const UpdatePassword = () => {

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const updatePassword = useSelector((state: any) => state.updatePassword)

    const [password, setPassword] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [form] = Form.useForm();

    const handleOnChange = (e: any) => {
        const { name, value } = e.target
        setPassword({ ...password, [name]: value })
    }

    const handleSubmit = () => {
        dispatch(userActions.updatePassword(password))
    }

    const onClickBack = () => {
        navigate('/profile');
    }

    useEffect(() => {
        if (updatePassword && updatePassword.isSuccess && !updatePassword.isError) {
            sessionStorage.removeItem('AUTHDATA');
            navigate('/', {replace : true}); 
            updatePassword.isSuccess = false;
        }
    }, [updatePassword, navigate]);

    return (
        <div className="table-wrapper">
        <Button className='back-btn' type="primary" onClick={onClickBack}><IoArrowBack />Back</Button>
        <div className="create-page">
        <div className="create-form-wrapper">
                {updatePassword && updatePassword.isLoading && <GlobalLoadingSpinner />}
                <Form className="create-form" form={form} requiredMark={false} colon={false} layout="vertical" onFinish={handleSubmit}
          >
                    <Form.Item 
                        label="Old Password" 
                        name="oldPassword"
                        rules={[{ required: true, message: "old password is required!" }]}
                    >
                        <Input.Password data-testid='resetPageOldPass' placeholder="Enter old Password" name="oldPassword" onChange={handleOnChange} />
                    </Form.Item>
                    <Form.Item 
                        label="New Password" 
                        name="newPassword"
                        rules={[{ required: true, message: 'New password is required!', },
                         {
                             pattern: /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&_*])[a-zA-Z0-9!@#$%^&_*]{6,16}/,
                             message: `At least 6 characters, It must contain uppercase, lowercase, number and special character`
                         },
                         ({ getFieldValue }) => ({
                            validator(_, value) {
                              if (!value || getFieldValue('oldPassword') !== value) {
                                return Promise.resolve();
                              }
                              return Promise.reject(new Error('New password should not be same as old password!'));
                            },
                          }),
                          ]}
                          dependencies={['oldPassword']}
                    >
                        <Input.Password data-testid='resetPageNewPass' placeholder="Create new password" name="newPassword" onChange={handleOnChange} />
                    </Form.Item>
                    <Form.Item 
                    label="Confirm password" 
                    name="confirmPassword"
                    rules={[{ required: true, message: "confirm password is required!" },
                        ({ getFieldValue }) => ({
                            validator(_, value) {
                                if (!value || getFieldValue('newPassword') === value) { return Promise.resolve(); }
                                return Promise.reject(new Error('The password confirmation does not match!'));
                            },
                        })]}
                    >
                        <Input.Password data-testid='resetPageConfirmNewPass' placeholder="Confirm new password" name="confirmPassword" onChange={handleOnChange} />
                    </Form.Item>
                    <div className='button-groups'>
                        <Button className="update-btn" data-testid='resetPageSubmitBtn' type="primary" htmlType="submit">Submit</Button>
                    </div>
                </Form>
            </div>
        </div>
        </div>
    )
}

export default UpdatePassword;
