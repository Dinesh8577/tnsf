import { Form, Input, Select } from "antd";
import { role as ROLE } from "../../../actions/constants/common";

interface StateSelectorProps {
  value?: string;
  stateName?: string;
  stateId?: string;
  userRole: string;
  context: string;
  disabled?: boolean;
  stateList?: { _id: string; stateName: string }[];
  onChange?: (value: string) => void;
}

const StateSelector: React.FC<StateSelectorProps> = ({
  value,
  stateName,
  stateId,
  userRole,
  stateList = [],
  context,
  disabled,
  onChange,
}) => {
  const isReadOnlyContext = context === "viewStateUser" || context === "viewMember";

  return (
    <Form.Item
      label="Assigned State"
      name="stateId"
      initialValue={value}
      rules={[{ required: true, message: "State is required!" }]}
    >
      {userRole === ROLE.stateAdmin ? (
        <>
          <Input value={stateName} readOnly disabled={disabled || isReadOnlyContext} />
          <Form.Item name="stateId" initialValue={stateId} hidden>
            <Input />
          </Form.Item>
        </>
      ) : (
        <Select
          placeholder="Select the state"
          value={value}
          disabled={disabled || isReadOnlyContext}
          onChange={onChange}
        >

          {stateList.map((s) => (
            <Select.Option key={s._id} value={s._id} >
              {s.stateName}
            </Select.Option>
          ))}
        </Select>
      )}
    </Form.Item>
  );
};

export default StateSelector;
