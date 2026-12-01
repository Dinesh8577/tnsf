import { Link, useNavigate } from "react-router-dom";
import { Button, Divider, Form, Input } from 'antd';
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { authActions } from "../../actions/authAction";
import loginImage from "../../assets/images/Img.png"

const Login = () => {

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const loginStatus = useSelector((state: any) => state.authReducer);

    const [errorMessage, setErrorMessage] = useState('')
    const [isClicked, setIsClicked] = useState(false)

    const [user, setUser] = useState({
        email: "",
        password: ''
    })

    const handleSubmit = () => {
        dispatch(authActions.userLoginRequest(user));
    };

    useEffect(() => {
        if (loginStatus.isSuccess && !loginStatus.isError) {
            sessionStorage.setItem('AUTHDATA', JSON.stringify(loginStatus.authData));
            navigate("dashboard");
            loginStatus.isSuccess = false;
        }

        if (loginStatus.isError) {
            setErrorMessage(loginStatus.error);
        }
    }, [loginStatus, navigate]);

    useEffect(() => {
        const isLogged = sessionStorage.getItem('AUTHDATA')
        if (isLogged) {
            window.history.pushState({ from: 'login' }, '', '/dashboard');
            navigate('dashboard');
        }
    }, [navigate])

    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setErrorMessage('');
        setUser({ ...user, [name]: value })
    }

    const handleForgotOnClick = (event: any) => {
        setIsClicked(true);
         window.history.pushState({ from: 'login' }, '', '/forgot-password');
         navigate('/forgot-password');
    }

    useEffect(() => {
        setErrorMessage('')
    }, [isClicked])

    useEffect(() => {
        const handlePopState = (event: PopStateEvent) => {
            // If user is logged in and tries to go back
            const isLogged = sessionStorage.getItem('AUTHDATA');
            if (isLogged) {
                navigate('/dashboard');
                return;
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => {
            window.removeEventListener('popstate', handlePopState);
        };
    }, [navigate]);

    return (
        <div className="container">
            <div className="login-input-wrapper">
                <Form className="login-form" onFinish={handleSubmit} autoComplete="on">
                    <h3>Signin</h3>
                    <h4>Enter your credentials to access your account</h4>
                    {errorMessage && <h6 className="errortext">{errorMessage}</h6>}
                    <Form.Item name="email"
                        rules={[{ required: true, message: "Email is required!" },{type :'email',message : 'Please enter valid email'}]}>
                        <Input data-testid='username' placeholder="Email" name="email" onChange={handleChange}  autoComplete="username"  autoFocus/>
                    </Form.Item>
                    <Form.Item name="password"
                        rules={[{ required: true, message: "Password is required!" }]}>
                        <Input.Password data-testid='password' placeholder="Password" name="password" onChange={handleChange} autoComplete="current-password" />
                    </Form.Item>
                    <Link className="forgot-link" onClick={handleForgotOnClick} to={'forgotPassword'}>Forgot Password?</Link>
                    <Button data-testid='submit' className="submit-btn" type="primary" htmlType="submit">Login</Button>
                </Form>
            </div>
            <div className="login-style-wrapper">
                <div className="img-wrapper">
                    <h1>Hello! Welcome to  <br /> Tamil Nadu Science Forum</h1>
                    <div className="style-content-wrapper">
                        <img className="style-img" src={loginImage}></img>
                        <h3>"Since 1980, the Tamil Nadu Science Movement has been promoting scientific awareness,
                            self-reliance, and unity for a progressive, science-driven society. Join our voluntary
                            movement for a better future."</h3>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login;