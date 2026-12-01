import { Button, Form, Input } from "antd";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { authActions } from "../../actions/authAction";
import { useSelector } from "react-redux";
import { IoMdArrowRoundBack } from "react-icons/io";
import { Link, useNavigate } from "react-router-dom";
import Loader from "../../components/loader";

const ForgotPassword = () => {

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const forgotStatus = useSelector((state: any) => state.forgotPassword);
    const resendEmail = useSelector((state: any) => state.resendEmail);

    const [email, setEmail] = useState({
        email: ""
    })
    const [errorMessage, setErrorMessage] = useState('')
    const [isBackToLoginClicked, setIsClicked] = useState(false)

    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setErrorMessage('');
        setEmail({ ...email, [name]: value })
    }

    const handleSubmit = () => {
        dispatch(authActions.forgotPasswordRequest(email));
    };

    const handleBackToLogin = () => {
        forgotStatus.isSuccess = false;
        navigate('/', { replace: true });
        setEmail({ email: '' });
        setIsClicked(true);
    };

    const handleResendLink = () => {
        forgotStatus.isSuccess = true;
        dispatch(authActions.resendEmail(email));
    }

    useEffect(() => {
        if (forgotStatus.isError) {
            setErrorMessage(forgotStatus.error)
        }
    }, [forgotStatus])

    useEffect(() => {
        setErrorMessage('');
    }, [isBackToLoginClicked])

    useEffect(() => {
        if(resendEmail && resendEmail.isResend){
            forgotStatus.isSuccess = false;
        }
    }, [resendEmail]);

    useEffect(() => {
        if (forgotStatus && forgotStatus.isSuccess) {
            forgotStatus.isSuccess = false;
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    },[forgotStatus.isSuccess]);


    return (
        <div className='forgotPasswordPage'>
            {resendEmail.isLoading &&<Loader/>}
            {forgotStatus && !forgotStatus.isSuccess && email ? (
                <div className="forgot-content-wrapper">
                    <img className="style-img" src={'../../assets/images/forgotIcon.png'}></img>
                    <h2 className="header" data-testid='header'> Forgot your password? </h2>
                    {errorMessage && <h6 className="errortext">{errorMessage}</h6>}
                    <h3>Don't worry, it happens. Please enter your email address associated with your account</h3>
                    <Form className="forgot-form" onFinish={handleSubmit}>
                        <Form.Item name="email" className="email-input"
                            rules={[{ required: true, message: "Email is required!" }]}>
                            <Input data-testid='email' placeholder="Email" name="email" onChange={handleChange} autoFocus/>
                        </Form.Item>
                        <Button type="primary" htmlType="submit">Submit</Button>
                    </Form>
                    <div >
                        <a className="back-link-wrapper" onClick={handleBackToLogin}><IoMdArrowRoundBack />  <h1>Back to Login</h1></a>
                    </div>
                </div>
            )
                : (
                    <div className="forgot-content-wrapper">
                        <img className="style-img" src={'../../assets/images/emailIcon.png'}></img>
                        <h2>Check your email</h2>
                        <h3>We sent a password reset link to the associated email address</h3>
                        <div className="email-link-wrapper">
                            <h3>Didn't receive the email?</h3><Link className="resend-link" onClick={handleResendLink} to={''}>Click to resend</Link>
                        </div>
                        <div >
                            <a className="back-link-wrapper" onClick={handleBackToLogin}><IoMdArrowRoundBack /><h1>Back to Login</h1></a>
                        </div>
                    </div>
                )
            }
        </div>
    )
}

export default ForgotPassword;