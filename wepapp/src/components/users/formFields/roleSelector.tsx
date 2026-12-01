import { Select, Form } from "antd";
import { useSelector } from "react-redux";

interface RoleSelectorProps {
    roles: Array<any>;
    onSelect: (role:string) => void;
    disabled: boolean;
    allowedRoles: Array<string>;
    name: string;
    label: string;
}

const RoleSelector: React.FC<RoleSelectorProps> = ({ roles, onSelect, disabled, allowedRoles, name, label }) => {
    const filteredRoles = roles.filter((r:any) => allowedRoles.includes(r.role));
    

    return(
        <Form.Item
           label={label}
           name={name}
           rules={[{ required: true, message: 'Please select a Role!' },
           ]}
        >
          <Select
        placeholder="Select a Role"
        onSelect={onSelect}
        disabled={disabled}
        >
          {filteredRoles.map((r:any) => (
             <Select.Option key={r.id} value={r.id} >
                {r.roleName}
             </Select.Option>
          ))}
           </Select>
        </Form.Item>
    )
}

export default RoleSelector;