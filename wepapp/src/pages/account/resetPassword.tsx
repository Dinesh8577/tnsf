import { Button, Form, Input } from "antd";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { authActions } from "../../actions/authAction";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const ResetPassword = () => {

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const forgotStatus = useSelector((state: any) => state.forgotPassword);
    const verifyTokenStatus = useSelector((state: any) => state.verifyResetToken);
    const resetPasswordStatus = useSelector((state: any) => state.resetPassword);

    const [token, setToken] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    const handleChange = (e: any) => {
        setNewPassword(e.target.value)
    }

    const handleSubmit = () => {
        dispatch(authActions.resetPasswordRequest({ 'token': token, "newPassword": newPassword }));
    };

    const handleLogin = () => {
        navigate('/', { replace: true })
    }

    const handleGenerateLink = () => {
        navigate('/forgotPassword', { replace: true })
    }

    useEffect(() => {
        const isLogged = sessionStorage.getItem('AUTHDATA')
        if (isLogged) {
            setIsLoggedIn(true)
        }
        var str: any = (new URLSearchParams(window.location.search)).get("token")
        setToken(str)
        dispatch(authActions.verifyResetTokenRequest(str))
    }, [dispatch])

    return (
        <div className="password-setup-container">
            <div className='forgotPasswordPage'>
                {verifyTokenStatus && verifyTokenStatus.isSuccess && !resetPasswordStatus.isSuccess &&
                    <div className="forgot-content-wrapper">
                        <img className="style-img" src={'../../assets/images/passwordKeyIcon.png'}></img>
                        <h2 className="header" data-testid='header'> Set new password </h2>
                        {forgotStatus && forgotStatus.isError && <h6 className="errortext">{forgotStatus.error}</h6>}
                        <h3>Your new password must be different from your previous passwords</h3>
                        <Form className="forgot-form" onFinish={handleSubmit}>
                            <Form.Item name="newPassword" className="email-input"
                                rules={[{ required: true, message: "New password is required!", },
                                {
                                    pattern: /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&_*])[a-zA-Z0-9!@_#$%^&*]{6,16}/,
                                    message: `At least 6 characters, It must contain uppercase, lowercase, number and special character`
                                }
                                ]}>
                                <Input.Password data-testid='email' placeholder="Enter your password" name="newPassword" />
                            </Form.Item>
                            <Form.Item name="confirmPassword" className="email-input"
                                rules={[{ required: true, message: "email is required!" },
                                ({ getFieldValue }) => ({
                                    validator(_, value) {
                                        if (!value || getFieldValue('newPassword') === value) { return Promise.resolve(); }
                                        return Promise.reject(new Error('The password confirmation does not match!'));
                                    },
                                })]}>
                                <Input.Password data-testid='email' placeholder="Confirm your password" name="confirmPassword" onChange={handleChange} />
                            </Form.Item>
                            <Button type="primary" htmlType="submit">Submit</Button>
                        </Form>
                    </div>}

                {resetPasswordStatus && resetPasswordStatus.isSuccess && !resetPasswordStatus.isError &&
                    <div className="forgot-content-wrapper">
                        <img className="style-img" src={'../../assets/images/successIcon.png'}></img>
                        <h2>Password Set Successfully</h2>
                        <h3>Your password has been successfully reset.</h3>
                        <h3>Click below to login.</h3>
                        <Button type="primary" htmlType="submit" onClick={handleLogin} >Proceed to Login</Button>
                    </div>
                }

                {verifyTokenStatus && verifyTokenStatus.isError && !verifyTokenStatus.isSuccess && !resetPasswordStatus.isSuccess &&
                    <div className="forgot-content-wrapper">
                        <h2>Link expired</h2>
                        <h3>Timeout</h3>
                        {isLoggedIn && <h3>It looks like you’re already logged in</h3>}
                        {!isLoggedIn &&
                            <>
                                <h3>Please click below to generate the new link</h3>
                                <Button type="primary" htmlType="submit" onClick={handleGenerateLink} >Generate new link</Button>
                            </>
                        }
                    </div>
                }
            </div>
        </div>
    )
}

export default ResetPassword;