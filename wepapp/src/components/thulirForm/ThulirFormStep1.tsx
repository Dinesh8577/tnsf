import React from "react";
import { Form, Input, Select } from "antd";

interface ThulirFormStep1Props {
  inputRefs: React.MutableRefObject<{ [key: string]: any }>;
  thulirFormData: any;
  handleOnChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSelectChange: (value: string, fieldName: string) => void;
  handleBlur: () => void;
  isEditMode: boolean;
  districtList: Array<{ districtName: string }>
}

const ThulirFormStep1: React.FC<ThulirFormStep1Props> = ({
  inputRefs,
  thulirFormData,
  handleOnChange,
  handleSelectChange,
  handleBlur,
  isEditMode,
  districtList
}) => (
  <>
    <Form.Item
      label="மின்னஞ்சல் - Email "
      name="email"
      rules={[
        { required: true, type: "email", message: "Email is required!" },
      ]}
    >
      <Input
        ref={el => (inputRefs.current["email"] = el)}
        placeholder="Enter Email"
        name="email"
        value={thulirFormData.email}
        onChange={handleOnChange}
        onBlur={handleBlur}
        disabled={isEditMode}
      />
    </Form.Item>
    <Form.Item
      label="மாவட்டம் - District"
      name="district"
      rules={[{ required: true, message: "District is required!" }]}
    >
      <Select
        ref={el => (inputRefs.current["district"] = el)}
        showSearch
        placeholder="Enter District Name"
        allowClear
        optionFilterProp="children"
        value={thulirFormData.district}
        onChange={value => handleSelectChange(value, "district")}
        popupClassName="custom-district-dropdown"
        filterOption={(input, option) => {
          if (!option || !option.children) return false;
          return option.children
            .toString()
            .toLowerCase()
            .includes(input.toLowerCase());
        }}
      >
        {districtList.map(district => (
          <Select.Option key={district.districtName} value={district.districtName}>
            {district.districtName}
          </Select.Option>
        ))}
      </Select>
    </Form.Item>
    <Form.Item
      label="கிராமம் (அ) நகரம்  பெயர் - Village (or) City Name"
      name="city"
      rules={[
        { required: true, message: "Village is required!" },
        {
          validator: (_, value) => {
            if (!value) return Promise.resolve();
            if (/\d/.test(value)) {
              return Promise.reject(
                "Numbers are not allowed in this field.",
              );
            }
            return Promise.resolve();
          },
        },
      ]}
    >
      <Input
        ref={el => (inputRefs.current["city"] = el)}
        placeholder="Enter Village Name"
        name="city"
        value={thulirFormData.city}
        onChange={handleOnChange}
      />
    </Form.Item>
  </>
);

export default ThulirFormStep1;