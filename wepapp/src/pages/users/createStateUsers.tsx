import { Form, Button, Flex } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMemo } from 'react';

import { useUserFormData } from '../../components/users/hooks/useUserFormData';
import FieldRenderer from '../../components/users/formFields/fieldRenderer';
import { getUserFormContext } from '../../components/users/hooks/getUserFormContext';

import BackButton from '../../components/backButton';
import { UserFormContextType } from '../../types';
import { sessionStorageGet } from '../../services/helper';
import { useSelector } from 'react-redux';

const CreateStateUsers = () => {
  const [form] = useForm();
  const location = useLocation();
  const navigate = useNavigate();
  
  const state = useMemo(() => {
    return location.state ?? sessionStorageGet('CURRENT_STATE');
  }, [location.state]); 

  const authData = sessionStorage.getItem('AUTHDATA') || '{}';
  const authValue = JSON.parse(authData);
  const profile = useSelector((state: any) => state.getProfile);
  const userRole = profile?.profileData?.roleName;
  const context: UserFormContextType = getUserFormContext(window.location.pathname,state?.role);

  const {
    form: formInstance,
    fieldValues,
    handleOnSubmit,
    fieldConfig,
    roleOptions,
    handleFieldChange,
    districtList,
    userRoles,
    stateList,
    handleRoleChange,
    handleDistrictSelect,
    handleStateSelect,
    isSameUser
  } = useUserFormData({
    context,
    form,
    authValue,
    currentState:state
  });

  return (
    <div className="create-page">
      <div className="state-create-form-wrapper">
        <Form
          className={`create-form ${context.includes('view') || context.includes('edit') ? 'view-form' : ''}`}
          layout="vertical"
          form={formInstance}
          onFinish={handleOnSubmit}
          initialValues={fieldValues}
          requiredMark={false}
          colon={false}
          validateTrigger={["onBlur","onChange"]}
        >
          <div className="top-left-container">
            <BackButton
              callback={() =>
                context === 'viewMember' ? navigate("/memberList")  : navigate("/listUsers")
              }
            />
          </div>

          <FieldRenderer
            form={formInstance}
            fieldConfig={fieldConfig}
            roleOptions={roleOptions}
            districtList={districtList}
            onChangeHandlers={handleFieldChange}
            context={context}
            authValue={authValue}
            userRoles={userRoles}
            stateList={stateList}
            handleRoleChange={handleRoleChange}
            handleDistrictSelect={handleDistrictSelect}
            handleStateSelect={handleStateSelect}
            isSameUser={isSameUser}
          />

          {fieldConfig.submit?.visible && (
            <Flex justify='center' className="submit-button-container">
              <Button
                className="submit-button"
                type="primary"
                htmlType="submit"
                disabled={fieldConfig.submit.disabled}
              >
                Submit
              </Button>
            </Flex>
          )}
        </Form>
      </div>
    </div>
  );
};

export default CreateStateUsers;
