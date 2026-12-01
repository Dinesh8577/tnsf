import { Form, Select } from "antd";
import { UserFormContextType } from "../../../types/index";
import { filterRolesByContext } from "../hooks/getUserFormContext";
import { roleNames, role } from "../../../actions/constants/common";
import { useLocation } from "react-router-dom";

interface RoleSelectorProps {
  name: string;
  label?: string;
  value?: string;
  disabled?: boolean;
  userRole: string;
  context: UserFormContextType;
  editData?: any;
  roles: any[];
  onSelect: (val: string) => void;
}

const RoleSelector: React.FC<RoleSelectorProps> = ({
  name,
  label = "Role",
  value,
  disabled = false,
  userRole,
  context,
  editData,
  roles,
  onSelect,
}) => {
  const location = useLocation();
  const authDataStr = sessionStorage.getItem('AUTHDATA') || '';
  const authData = authDataStr ? JSON.parse(authDataStr) : null;
  const authRole: string = authData?.role; 

  const originalFiltered = filterRolesByContext(roles, userRole, context, editData, value);
  let filteredRoles = originalFiltered;
  
  const isUserStateMember = userRole === roleNames.stateMember || userRole === role.stateMember 
       || roleNames.districtAdmin || userRole === role.districtAdmin || roleNames.districtMember 
       || userRole === role.districtMember || roleNames.stateAdmin || userRole === role.stateAdmin;

  const isEditContext = location.pathname.includes("editUsers");
  const isAddnewstateUsers = location.pathname.includes("addNewStateUsers");
  if(isUserStateMember && isAddnewstateUsers){
      if ((authRole === role.stateMember) ) {
        const allowedCodes = [ role.stateMember];
        filteredRoles = originalFiltered.filter(r => allowedCodes.includes(r.role));
    }
  }
 if (isUserStateMember && isEditContext) {
  const rules = {
    [role.districtAdmin]: {
      [roleNames.stateAdmin]: { disabled: true },
      [roleNames.stateMember]: { disabled: true },
      [roleNames.districtMember]: { allowed: [role.districtMember, role.districtAdmin] },
      [roleNames.districtAdmin]: { allowed: [role.districtAdmin, role.districtMember] },
    },
    [role.stateAdmin]: {
      [roleNames.stateMember]: { allowed: [role.districtAdmin, role.districtMember, role.stateMember] },
      [roleNames.districtMember]: { allowed: [role.districtMember] },
      [roleNames.districtAdmin]: { allowed: [role.districtAdmin, role.districtMember, role.stateAdmin] },
      [roleNames.stateAdmin]: { allowed: [role.stateMember, role.stateAdmin] },
    },
    [role.districtMember]: {
      [roleNames.stateAdmin]: { disabled: true },
      [roleNames.stateMember]: { disabled: true },
      [roleNames.districtAdmin]: { disabled: true },
      [roleNames.districtMember]: { allowed: [role.districtMember] },
    },
    [role.stateMember]: {
      [roleNames.stateAdmin]: { disabled: true },
      [roleNames.stateMember]: { allowed: [role.stateMember, role.districtAdmin, role.districtMember] },
      [roleNames.districtMember]: { allowed: [role.districtMember] },
      [roleNames.districtAdmin]: { allowed: [role.districtMember, role.districtAdmin] },
    },
  };

  const rule = rules[authRole]?.[String(value) as keyof typeof rules[typeof authRole]];

  if (rule) {
    if ('disabled' in rule && rule.disabled) {
      disabled = true;
    }
    if ('allowed' in rule && rule.allowed) {
      filteredRoles = originalFiltered.filter(r => rule.allowed.includes(r.role));
    }
  }
}


  return (
    <Form.Item
      label={label}
      name={name}
      rules={[{ required: true, message: "Please select a Role!" }]}
    >
      <Select
        placeholder="Select a Role"
        onSelect={(e) => onSelect(e)}
        disabled={disabled}
        value={value}
        allowClear
      >
        {filteredRoles.length === 0 ? (
          <Select.Option disabled>No roles available</Select.Option>
        ) : (
          filteredRoles.map((r) => {
            let displayName = r.roleName;
            if (r.role === role.stateMember || r.roleName === roleNames.stateMember) displayName = roleNames.stateMember;
            if (r.role === role.districtAdmin || r.roleName === roleNames.districtAdmin) displayName = roleNames.districtAdmin;
            if (r.role === role.districtMember || r.roleName === roleNames.districtMember) displayName = roleNames.districtMember;
            return (
              <Select.Option
                key={r.id}
                value={r.id}
                disabled={r.roleName === roleNames.superAdmin}
              >
                {displayName}
              </Select.Option>
            );
          })
        )}
      </Select>
    </Form.Item>
  );
};

export default RoleSelector;
