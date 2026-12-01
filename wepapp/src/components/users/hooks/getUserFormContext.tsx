import { roleNames, role } from '../../../actions/constants/common';


export const getUserFormContext = (
  pathname: string,
  userRole: string
): any => {
  const isStateUser = userRole === roleNames.stateAdmin || userRole === roleNames.stateMember;
  
  if (pathname.includes('viewUsers')) {
    return isStateUser ? 'viewStateUser' : 'viewDistrictUser';
  }

  if (pathname.includes('editUsers')) {
    return isStateUser ? 'editStateUser' : 'editDistrictUser';
  }

  if (pathname.includes('viewMember')) return 'viewMember';

  return 'createStateUser';
};

export const filterRolesByContext = (
  roles: any[],
  userRole: string,
  context: string,
  editingRoleId?: string,
  value?:any
) => {
  return roles.filter((r: any) => {
    if (context === "editStateUser" || context === "editDistrictUser") {
      if (userRole === role.superAdmin) {
        return r.role !== role.member && (r.role !== role.superAdmin || r.id === value);
      }
      return r.role !== role.member && ( r.role !== role.superAdmin || value === r.id);
    } else {
      if (userRole === role.superAdmin || userRole === role.stateAdmin || userRole === role.stateMember || userRole === role.districtMember || userRole === role.districtAdmin) {
        return (
          r.role === role.stateAdmin || r.role === role.stateMember
        );
      }
    }
    return false;
  });
};

interface DistrictItem {
  _id: string;
  districtName: string;
  [key: string]: any;
}

interface AuthValue {
  role: string;
  districtList?: { districtId: string }[];
}

export const getDistrictsWithDisableFlag = (
  districtList: DistrictItem[] = [],
  authValue: AuthValue
): DistrictItem[] => {
  if(authValue?.role === role.superAdmin || authValue.role === role.stateAdmin || authValue.role === role.stateMember){
    return districtList
  }
  return districtList.map((item) => {
    const isAllowed = authValue?.districtList?.some(
      (i) => i?.districtId === item._id
    );

    return {
      ...item,
      disable: !isAllowed
    };
  });
};
