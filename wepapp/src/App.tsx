import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import AppLayout from './components/layout';
import Dashboard from './pages/dashBoard';
import { useDispatch, useSelector } from 'react-redux';
import { Suspense, useEffect, useState, lazy } from 'react';
import Login from './pages/account/login';
import ForgotPassword from './pages/account/forgotPassword';
import ResetPassword from './pages/account/resetPassword';
import Registration from './pages/account/register';
import MembershipForm from './pages/account/membershipForm';
import SessionTimeout from './components/sessionTimeout';
import { getCurrentTime, getIsValidSession, getRenewalTimeBeforeExpiry } from './services/helper';
import { authActions } from './actions/authAction';
import GlobalLoadingSpinner from './components/spinner';
import UnderDevelopment from './components/underDevelopment';
import Loader from './components/loader';
import SubscriptionList from './pages/subscription/subscriptionList';
import { role, access } from './actions/constants/common';
import { PermissionRoute } from './components/permissionRoute';
import AccessDenied from './components/accessDenied';
import MemberList from './pages/members/memberList';
import UpdatePassword from './pages/account/updatePassword';
import GoogleForm from './pages/account/thulirForm';
import PublicRoute from './routes/routeGuard/publicRoute';


const CreateState = lazy(() => import('./pages/state/createState'));
const StateList = lazy(() => import('./pages/state/stateList'));
const DistrictList = lazy(() => import('./pages/district/districtList'));
const CreateDistrict = lazy(() => import('./pages/district/createDistrict'));
const Profile = lazy(() => import('./pages/account/profile'));
const AddSubscriptionCategory = lazy(() => import('./pages/account/addSubscriptionCategory'));
const CreateStateUsers = lazy(() => import('./pages/users/createStateUsers'));
const CreateDistrictUsers = lazy(() => import('./pages/users/createDistrictUsers'));
const UsersList = lazy(() => import('./pages/users/listUsers'));
const MemberShipList = lazy(() => import('./pages/subscription/memberShipList'));
const CreateSubscription = lazy(() => import('./pages/subscription/createSubscription'));
const CreateBulkSubscription = lazy(() => import('./pages/subscription/createBulkSubscription'));
const ThulirMembersList = lazy(() => import('./pages/subscription/thulirMembersList'));


const ProductList = lazy(() => import('./pages/products/listProducts'));

interface SessionTimeoutWrapperProps {
    isLoggedIn: boolean;
}

const SessionTimeoutWrapper: React.FC<SessionTimeoutWrapperProps> = ({ isLoggedIn }) => {
    const location = useLocation();
    const publicRoutes = ['/', '/forgotPassword', '/passwordSetup', '/registration','/thulirForm', '/membershipForm'];    
    const shouldShowSessionTimeout = isLoggedIn && !publicRoutes.includes(location.pathname);
    return shouldShowSessionTimeout ? <SessionTimeout /> : null;
};

const App = () => {

    const dispatch = useDispatch();
    const authenticate = useSelector((state: any) => state.authReducer);
    const toastMessage = useSelector((state: any) => state.toastReducer);
    const renewToken = useSelector((state: any) => state.renewToken);

    const { isLoading } = useSelector((state: any) => state.loadingReducer);
    const [isLogIn, setIsLogIn] = useState(false)
    const [session, setSession] = useState<boolean>(getIsValidSession(authenticate.authData))
    useEffect(() => {
        setIsLogIn(!!authenticate);
    }, [authenticate])

    useEffect(() => {
        setSession(getIsValidSession(authenticate.authData))
        if (toastMessage && toastMessage.isShowSuccess && !toastMessage.isShowError) {
            toast.success(toastMessage.message);
            toastMessage.isShowSuccess = false;
            toastMessage.message = " "
        }
        if (toastMessage && !toastMessage.isShowSuccess && toastMessage.isShowError) {
            toast.error(toastMessage.message);
            toastMessage.isShowError = false;
            toastMessage.message = " "
        }
    }, [toastMessage])

    if (renewToken && renewToken.isSuccess && renewToken.isTokenInvalid) {
        sessionStorage.removeItem('AUTHDATA');
        window.location.href = '/';
        renewToken.isTokenInvalid = false
    }

    useEffect(() => {
        setSession(getIsValidSession(authenticate.authData))

        if (authenticate?.authData) {
            if (session) {
                const currentTime = getCurrentTime()
                const renewalTime = getRenewalTimeBeforeExpiry(authenticate?.authData?.tokenExpiry)
                if (currentTime > renewalTime)
                    dispatch(authActions.renewToken({ token: authenticate?.authData?.token }));
            } else {
                sessionStorage.removeItem('AUTHDATA');
            }
        }
    }, [])

    const path = window.location.pathname
    if (path != "/subscriptions/createSubscription") {
        sessionStorage.removeItem('SubscriberData');
    }
    if (path != "/subscriptions/editSubscription") {
        sessionStorage.removeItem('EditSubscriberData');
    }
    return (
        <div className="App">
            <ToastContainer theme='colored' />
            <BrowserRouter>
            <SessionTimeoutWrapper isLoggedIn={Boolean(authenticate.isLoggedIn && isLogIn)} />
                <AppLayout>
                    {isLoading && <GlobalLoadingSpinner />}
                    <Routes>
                        <Route>
                            {isLogIn && (<>
                                <Route element={<PermissionRoute roles={[]} requiredPermission={access.COMMON_ACCESS} />}>
                                    <Route path='/dashboard' element={<Suspense fallback={<Loader />}> <Dashboard /> </Suspense>} />
                                    <Route path='/profile' element={<Suspense fallback={<Loader />}><Profile /></Suspense>} />
                                    <Route path="/underDevelopment" element={<Suspense fallback={<Loader />}><UnderDevelopment /></Suspense>} />
                                    <Route path= "/updatePassword" element={<Suspense fallback={<Loader />}><UpdatePassword /></Suspense>} />
                                    <Route path="/403" element={<Suspense fallback={<Loader />}><AccessDenied/></Suspense>} />
                                </Route>

                                <Route element={<PermissionRoute roles={[]} requiredPermission={access.VIEW} />}>
                                  <Route element={<PermissionRoute roles={[]} requiredPermission={access.VIEW} excludedRoles={[role.superAdmin]} />}>  
                                    <Route path='/productList' element={<Suspense fallback={<Loader />}><ProductList /></Suspense>} />                              
                                    <Route path='/subscriptions' element={<Suspense fallback={<Loader />}><SubscriptionList /></Suspense>} />
                                    <Route path='/subscriptions/viewSubscription' element={<Suspense fallback={<Loader />}><CreateSubscription /></Suspense>} />
                                    <Route path='/subscriptions/memberShipList' element={<Suspense fallback={<Loader />}><MemberShipList /></Suspense>} />
                                    <Route path='/subscriptions/thulirMembersList' element={<Suspense fallback={<Loader />}><ThulirMembersList /></Suspense>} />
                                  </Route>
                                  {/* <Route path='/memberList' element={<Suspense fallback={<Loader />}><MemberList /></Suspense>} /> */}
                                  {/* <Route path='/memberList/viewMember' element={<Suspense fallback={<Loader />}><CreateStateUsers /></Suspense>} /> */}
                                  <Route path='/districtList' element={<Suspense fallback={<Loader />}><DistrictList /></Suspense>} />
                                  <Route path='/listUsers' element={<Suspense fallback={<Loader />}><UsersList /></Suspense>} />
                                  <Route path='/listUsers/viewUsers' element={<Suspense fallback={<Loader />}><CreateStateUsers /></Suspense>} />
                                </Route>

                                <Route element={<PermissionRoute roles={[]} requiredPermission={[access.CREATE,access.EDIT]} excludedRoles={[role.superAdmin]} />}>
                                  <Route path='/addProductCategory' element={<Suspense fallback={<Loader />}><AddSubscriptionCategory /></Suspense>} />
                                </Route>

                                <Route element={<PermissionRoute roles={[]} requiredPermission={access.CREATE} />}>
                                  <Route element={<PermissionRoute roles={[]} requiredPermission={access.CREATE} excludedRoles={[role.superAdmin]} />}>
                                    <Route path='/subscriptions/createSubscription' element={<Suspense fallback={<Loader />}><CreateSubscription /></Suspense>} />
                                    <Route path='/subscriptions/createBulkSubscription' element={<Suspense fallback={<Loader />}><CreateBulkSubscription/></Suspense>} />
                                  </Route>
                                  <Route path='/districtList/createDistrict' element={<Suspense fallback={<Loader />}><CreateDistrict /></Suspense>} />
                                  <Route path='/addNewStateUsers' element={<Suspense fallback={<Loader />}><CreateStateUsers /></Suspense>} />
                                  <Route path='/addNewDistrictUsers' element={<Suspense fallback={<Loader />}><CreateDistrictUsers /></Suspense>} />
                                  <Route path='/stateList/createState' element={<Suspense fallback={<Loader />}><CreateState /></Suspense>} />
                                </Route>

                                <Route element={<PermissionRoute roles={[]} requiredPermission={access.EDIT} />}>
                                  <Route path='/subscriptions/editSubscription' element={<Suspense fallback={<Loader />}><CreateSubscription /></Suspense>} />
                                  <Route path='/districtList/editDistrict' element={<Suspense fallback={<Loader />}><CreateDistrict /></Suspense>} />
                                  <Route path='/listUsers/editUsers' element={<Suspense fallback={<Loader />}><CreateStateUsers /></Suspense>} />
                                </Route>

                                <Route element={<PermissionRoute roles={[role.superAdmin]} requiredPermission={access.VIEW} />}>
                                  <Route path='/stateList' element={<Suspense fallback={<Loader />}><StateList /></Suspense>} />
                                </Route>

                                <Route element={<PermissionRoute roles={[role.superAdmin]} requiredPermission='' />}>
                                    <Route path='stateList' element={<Suspense fallback={<Loader />}><StateList /></Suspense>} />
                                    <Route path='/stateList/createState' element={<Suspense fallback={<Loader />}><CreateState /></Suspense>} />
                                </Route>
                               
                                <Route path="*" element={<Navigate to="/" />} />
                            </>)
                            }
                        </Route>
                       <Route>
                            <Route path="/" element={<Login />} />
                            <Route path="forgotPassword" element={<Suspense fallback={<Loader />}><PublicRoute><ForgotPassword /></PublicRoute></Suspense>} />
                            <Route path="/passwordSetup" element={<Suspense fallback={<Loader />}><PublicRoute><ResetPassword /></PublicRoute></Suspense>} />
                            <Route path="/registration" element={<Suspense fallback={<Loader />}><PublicRoute><Registration /></PublicRoute></Suspense>} />
                            <Route path="/thulirForm" element={<Suspense fallback={<Loader />}><PublicRoute><GoogleForm /></PublicRoute></Suspense>} />
                            <Route path="/membershipForm" element={<Suspense fallback={<Loader />}><PublicRoute><MembershipForm /></PublicRoute></Suspense>} />
                            <Route path="*" element={<Navigate to={window.location.pathname || '/'} replace />} />
                        </Route>
                    </Routes>
                </AppLayout>
            </BrowserRouter>
        </div>
    );
}

export default App;