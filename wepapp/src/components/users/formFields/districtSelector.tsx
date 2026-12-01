import { Form, Select } from "antd";
import { district } from "../../../types/index";
import { useWatch } from "antd/es/form/Form";

interface DistrictSelectorProps {
  districts: Array<district>;
  onChange: (e: Array<district> | string[]) => void;
  lockedToDistrict?: boolean;
  disabled: boolean;
  value: any;
  form: any;
}

const DistrictSelector: React.FC<DistrictSelectorProps> = ({
  districts,
  onChange,
  lockedToDistrict,
  disabled,
  value,
  form,
}) => {
  const activeDistricts = districts.filter((d: any) => d.status === "Active");

  const allDistrictIds = activeDistricts.map((d: any) => ({
    id: d._id,
    disabled: d?.disable,
  }));

  const enabledDistrictIds = allDistrictIds
    .filter((i: any) => !i.disabled)
    .map((i: any) => i.id);

  const watchedDistricts: string[] = useWatch("districtIds", form) || [];

  const isAllSelected =
    enabledDistrictIds.length > 0 &&
    enabledDistrictIds.every((id: any) => watchedDistricts.includes(id));

  const handleChange = (selected: any) => {
    if (selected.includes("ALL")) {
      const newSelected = isAllSelected ? [] : enabledDistrictIds;
      onChange(newSelected);
      form.setFieldValue("districtIds", newSelected);
    } else {
      onChange(selected);
    }
  };

  if (lockedToDistrict) {
    return (
      <Form.Item
        label="Assigned Districts"
        rules={[{ required: true, message: "Please select a district" }]}
      >
        <Select
          maxTagCount="responsive"
          value={value}
          placeholder="Select district"
          mode="multiple"
          disabled={false}
          filterOption={false}
        >
          {districts.map((district: any) => (
            <Select.Option key={district._id} value={district._id} disabled>
              {district.districtName}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
    );
  }

  return (
    <Form.Item
      label="Assigned Districts"
      name="districtIds"
      rules={[{ required: true, message: "Please select a district" }]}
    >
      <Select
        maxTagCount="responsive"
        value={value}
        placeholder="Select district"
        onChange={handleChange}
        mode="multiple"
        disabled={disabled}
      >
        {enabledDistrictIds.length > 0 && (
          <Select.Option key="ALL" value="ALL">
            {isAllSelected ? "Deselect All Districts" : "Select All Districts"}
          </Select.Option>
        )}

        {activeDistricts.map((district: any) => (
          <Select.Option
            key={district._id}
            value={district._id}
            disabled={district.disable}
          >
            {district.districtName}
          </Select.Option>
        ))}
      </Select>
    </Form.Item>
  );
};

export default DistrictSelector;
