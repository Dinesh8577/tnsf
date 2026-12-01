import { Form, Select } from "antd";
import { useEffect } from "react";

interface PermissionSelectGroupProps {
  name: string;
  onChange: (permissions: string[]) => void;
  value: string[];
  disabled?: boolean;
}

const permissionOptions = [
  { label: "View", value: "view", disabled: true },
  { label: "Create", value: "create" },
  { label: "Edit", value: "edit" },
  { label: "Delete", value: "delete" },
  { label: "Approve", value: "approve" },
  { label: "Common Access", value: "common_access", disabled: true, style: { display: "none" } },
];

const PermissionSelectGroup: React.FC<PermissionSelectGroupProps> = ({
  name,
  onChange,
  value = [],
  disabled = false
}) => {
  const selectedPermissions = Array.from(new Set(["view", ...value.filter(v => v !== "view")]));

  const handleChange = (selected: string[]) => {
    const updated = Array.from(new Set(["view", ...selected]));
    onChange(updated);
  };

  useEffect(() => {
    if (!value.includes("view")) {
      onChange([...value, "view"]);
    }
  }, [onChange, value]);

  return (
    <Form.Item
      label="Permissions"
      name={name}
      rules={[{ required: true, message: "Please assign at least one permission" }]}
      initialValue={["view"]}
    >
      <Select
        mode="multiple"
        value={selectedPermissions}
        onChange={handleChange}
        disabled={disabled}
        options={permissionOptions}
        placeholder="Select permissions"
        style={{ width: "100%" }}
        maxTagCount={"responsive"}
        tagRender={(props:any) => {
          if (props.value === "common_access") return <span style={{ display: "none"}} />;
      
          return (
            <span className="ant-select-selection-item">
              {props.label}
            </span>
          );
        }}
      />
    </Form.Item>
  );
};

export default PermissionSelectGroup;
