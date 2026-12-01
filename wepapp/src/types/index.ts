import { ReactNode } from "react";
import { Users } from "./userType";
import { SubscriptionDataType } from "./subscriptionTypes";
import { ThulirDataType } from "./thulirTypes";
import { IMember } from "./membershipTypes";

export interface MenuConfigItem {
  key: string;
  label: string;
  icon?: ReactNode;
  roles: string[];
  excludedRoles?: string[];
  permission: string | Array<string>;
  children?: MenuConfigItem[];
}

export interface district {
    _id: string;
    districtName: string;
    districtCode: string;
    tenantId: string;
    stateId: string;
    stateName: string;
    stateCode: string;
    createdAt: string;
    status: string;
}

export type UserFormContextType =
  | 'createStateUser'
  | 'editStateUser'
  | 'viewStateUser'
  | 'editDistrictUser'
  | 'viewDistrictUser'
  | 'viewMember';

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  roleName: string;
}

export interface SearchDropdownProps {
  dataIndex: string;
  selectedKeys: React.Key[];
  setSelectedKeys: (keys: React.Key[]) => void;
  confirm: (param?: { closeDropdown?: boolean }) => void;
  clearFilters?: () => void;
  formRest?: any;
  handleColumnSearch?: (
    selectedKey?: string[],
    confirm?: (param?: { closeDropdown?: boolean }) => void,
    dataIndex?: string,
  ) => void;
}

export type DataIndex =
  | keyof Users
  | keyof SubscriptionDataType
  | keyof ThulirDataType
  | keyof IMember;
export type columnSearchProps = SubscriptionDataType | Users | ThulirDataType | IMember;
