import { UserFormContextType } from '../../../types';
import { access } from '../../../actions/constants/common';

interface FieldConfig {
  visible: boolean;
  disabled: boolean;
  value?: any;
}

type FieldMap = Record<string, FieldConfig>;

const defaultAccess = [access.VIEW, access.COMMON_ACCESS];

const baseFieldConfig: FieldMap = {
  firstName: { visible: true, disabled: false, value: '' },
  lastName: { visible: true, disabled: false, value: '' },
  email: { visible: true, disabled: false, value: '' },
  phoneNumber: { visible: true, disabled: false, value: '' },
  roleId: { visible: true, disabled: false, value: '' },
  permissions: { visible: true, disabled: false, value: defaultAccess },
  password: { visible: false, disabled: true, value: '' },
  stateId: { visible: true, disabled: false, value: '' },
  districtIds: { visible: true, disabled: false, value: [] },
  submit: { visible: true, disabled: false },
};

export const getUserFormFieldConfig = (context: UserFormContextType): FieldMap => {
  switch (context) {
    case 'createStateUser':
      return {
        ...baseFieldConfig,
        password: { visible: true, disabled: false, value: '' },
      };

    case 'editStateUser':
      return {
        ...baseFieldConfig,
        firstName: { visible: true, disabled: true, value: '' },
        lastName: { visible: true, disabled: true, value: '' },
        email: { visible: true, disabled: true, value: '' },
        password: { visible: false, disabled: true, value: '' },
      };

    case 'editDistrictUser':
      return {
        ...baseFieldConfig,
        firstName: { visible: true, disabled: true, value: '' },
        lastName: { visible: true, disabled: true, value: '' },
        email: { visible: true, disabled: true, value: '' },
        stateId: { visible: false, disabled: true, value: null },
        districtIds: { visible: true, disabled: false, value: [] },
        password: { visible: false, disabled: true, value: '' },
      };

    case 'viewStateUser':
      return {
        ...baseFieldConfig,
        firstName: { visible: true, disabled: true, value: '' },
        lastName: { visible: true, disabled: true, value: '' },
        email: { visible: true, disabled: true, value: '' },
        phoneNumber: { visible: true, disabled: true, value: '' },
        roleId: { visible: true, disabled: true, value: '' },
        permissions: { visible: true, disabled: true, value: defaultAccess },
        password: { visible: false, disabled: true, value: '' },
        stateId: { visible: true, disabled: true, value: '' },
        districtIds: { visible: true, disabled: true, value: [] },
        submit: { visible: false, disabled: true },
      }
    case 'viewDistrictUser':
      return {
        ...baseFieldConfig,
        firstName: { visible: true, disabled: true, value: '' },
        lastName: { visible: true, disabled: true, value: '' },
        email: { visible: true, disabled: true, value: '' },
        phoneNumber: { visible: true, disabled: true, value: '' },
        roleId: { visible: true, disabled: true, value: '' },
        permissions: { visible: true, disabled: true, value: defaultAccess },
        password: { visible: false, disabled: true, value: '' },
        stateId: { visible: false, disabled: true, value: '' },
        districtIds: { visible: true, disabled: true, value: [] },
        submit: { visible: false, disabled: true },
      };
    case 'viewMember':
      return {
        ...baseFieldConfig,
        firstName: { visible: true, disabled: true, value: '' },
        lastName: { visible: true, disabled: true, value: '' },
        email: { visible: true, disabled: true, value: '' },
        phoneNumber: { visible: true, disabled: true, value: '' },
        roleId: { visible: true, disabled: true, value: '' },
        permissions: { visible: false, disabled: true, value: defaultAccess },
        password: { visible: false, disabled: true, value: '' },
        stateId: { visible: false, disabled: true, value: '' },
        districtIds: { visible: false, disabled: true, value: [] },
        submit: { visible: false, disabled: true },
      }

    default:
      return baseFieldConfig;
  }
};
