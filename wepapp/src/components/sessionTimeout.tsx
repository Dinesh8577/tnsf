import { Button,Modal } from "antd";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCurrentTime, getRenewalTimeBeforeExpiry } from "../services/helper";
import { authActions } from "../actions/authAction";
import { useIdleTimer } from "react-idle-timer";


const SessionTimeout: React.FC = () => {

    const dispatch = useDispatch();
    const loginStatus = useSelector((state: any) => state.authReducer);
    const renewToken = useSelector((state: any) => state.renewToken);
    
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [sessionExpiry, setSessionExpiry] = useState(loginStatus?.authData?.tokenExpiry);
    const [renewalTime, setRenewalTime] = useState<number>(getRenewalTimeBeforeExpiry(loginStatus?.authData?.tokenExpiry))

    const onAction = () => {
      const currentTime = getCurrentTime();
      if (currentTime > renewalTime && currentTime < sessionExpiry && !renewToken.isLoading) {
        dispatch(authActions.renewToken({ token: loginStatus?.authData?.token }));
        reset();
      } else if (currentTime >= sessionExpiry) {
        handleSessionExpired();
      }
    };
  
    const { reset } = useIdleTimer({
      onAction,
      promptBeforeIdle:2_000,
      timeout:sessionExpiry,
    });

      const handleSessionExpired = () => {
        sessionStorage.setItem('SESSION_EXPIRED', 'true');
        clearStorageAndShowModal();
      };

      const clearStorageAndShowModal = () => {
        sessionStorage.removeItem('AUTHDATA');
        sessionStorage.removeItem('SESSION_EXPIRED'); 
        sessionStorage.clear();
        localStorage.clear();
        setIsModalOpen(true);
      };

      const handleNavigate = () => {
        window.location.href = '/';
      };

      useEffect(() => {
        const sessionExpired = sessionStorage.getItem('SESSION_EXPIRED');
        const authData = sessionStorage.getItem('AUTHDATA');
        
        if (authData && !sessionExpired) {
          setSessionExpiry(loginStatus?.authData?.tokenExpiry);
          setRenewalTime(getRenewalTimeBeforeExpiry(loginStatus?.authData?.tokenExpiry));
        }
      }, [loginStatus?.authData?.tokenExpiry]);

       if (renewToken && renewToken.isSuccess && renewToken.isTokenRenewed) {
        renewToken.isTokenRenewed = false;
      }
      
    return (
        <>
         <Modal 
              open={isModalOpen} 
              footer={[
                  <Button key="ok" type="primary" onClick={handleNavigate}>
                      OK
                  </Button>
              ]}
              centered 
              closable={false} 
          >
            <div style={{ textAlign: 'center' }}> 
              <h1>Session Expired</h1>
              <p style={{fontSize: '20px'}}>Please Log in again.</p>
            </div>
          </Modal>
        </>
      );
    };
    
    export default SessionTimeout;
  