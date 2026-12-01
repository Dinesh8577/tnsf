import { Form, Input } from 'antd';
import PermissionCheckboxGroup from './permissionCheckboxGroup';
import DistrictSelector from './districtSelector';
import RoleSelector from './userRoleSelector';
import { district, UserFormContextType } from '../../../types/index';
import StateSelector from './stateSelector';
import { getDistrictsWithDisableFlag } from '../hooks/getUserFormContext';

interface FieldRendererProps {
  fieldConfig: Record<string, { visible: boolean; disabled: boolean; value?: any }>;
  form: any;
  onChangeHandlers?: Record<string, (value: any) => void>;
  roleOptions?: Array<{ label: string; value: string }>;
  districtList?: Array<{ _id: string; districtName: string }>;
  context: UserFormContextType;
  authValue: any;
  userRoles:any;
  stateList:Array<any>;
  handleRoleChange: (e:any) => void;
  handleDistrictSelect: (district:any) => void;
  handleStateSelect: (val:any) => void;
  isSameUser: boolean
}

const FieldRenderer: React.FC<FieldRendererProps> = ({
  fieldConfig,
  form,
  roleOptions = [],
  districtList = [],
  context,
  authValue,
  stateList=[],
  handleRoleChange,
  handleDistrictSelect,
  handleStateSelect,
  isSameUser
}) => {
    const updatedDistricts: any = getDistrictsWithDisableFlag(districtList,authValue);

  return (
    <>
      {fieldConfig.firstName?.visible && (
        <Form.Item name="firstName" label="First Name" rules={[{ required: true, message: 'First Name is required' }]}>
          <Input placeholder="Enter first name" disabled={fieldConfig.firstName.disabled || isSameUser} autoFocus />
        </Form.Item>
      )}

      {fieldConfig.lastName?.visible && (
        <Form.Item name="lastName" label="Last Name" rules={[{ required: true, message: 'Last Name is required' }]}>
          <Input placeholder="Enter last name" disabled={fieldConfig.lastName.disabled || isSameUser} />
        </Form.Item>
      )}

      {fieldConfig.email?.visible && (
        <Form.Item
          name="email"
          label="Email Address"
          rules={[
            { required: true, message: 'Email is required' },
            { type: 'email', message: 'Invalid email address' },
          ]}
        >
          <Input placeholder="Enter email" disabled={fieldConfig.email.disabled || isSameUser} />
        </Form.Item>
      )}

      {fieldConfig.phoneNumber?.visible && (
        <Form.Item
          name="phoneNumber"
          label="Phone Number"
          rules={[
            { pattern: /^[0-9]{10}$/, message: 'Phone number is not valid' },
            { required: true, message: 'Phone number is required' },
          ]}
        >
          <Input placeholder="Enter phone number" disabled={fieldConfig.phoneNumber.disabled || isSameUser} />
        </Form.Item>
      )}

      {fieldConfig.roleId?.visible && (
        <RoleSelector
          context={context}
          name='roleId'
          key="roleId"
          label="Role"
          value={form.getFieldValue("roleId")}
          disabled={fieldConfig.roleId.disabled || isSameUser}
          userRole={authValue.role}
          onSelect={handleRoleChange}
          roles={roleOptions}
          editData={form.getFieldValue("roleId")}
        />
      )}

      {fieldConfig.permissions?.visible && (
        <PermissionCheckboxGroup
         onChange={() => {}}
         value={fieldConfig.permissions.value}
         disabled={fieldConfig.districtIds.disabled || isSameUser}
         name='access'
        />
      )}

      {fieldConfig.password?.visible && (
        <Form.Item
          name="password"
          label="Password"
          rules={[
            { required: true, message: 'Password is required' },
            {
              pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{6,}$/,
              message: 'Password must contain at least 6 characters, 1 uppercase, 1 lowercase, 1 number, and 1 special character.',
            },
          ]}
        >
          <Input.Password placeholder="Enter password" disabled={fieldConfig.password.disabled || isSameUser} />
        </Form.Item>
      )}

      {fieldConfig.stateId?.visible && (
        <StateSelector
          key="stateId"
          value={form.getFieldValue("stateId")}
          stateId={authValue.stateId}
          stateName={authValue.stateName}
          userRole={authValue.role}
          context={context}
          stateList={stateList}
          disabled={fieldConfig.stateId.disabled || isSameUser}
          onChange={(val) => handleStateSelect(val)}
    />
      )}

      {fieldConfig.districtIds?.visible && (
        <DistrictSelector
        //@ts-ignore
         form={form}
         districts={updatedDistricts}
         onChange={handleDistrictSelect}
         value={fieldConfig.districtIds.value}
         disabled={fieldConfig.districtIds.disabled || isSameUser}
        />
      )}
    </>
  );
};

export default FieldRenderer;
