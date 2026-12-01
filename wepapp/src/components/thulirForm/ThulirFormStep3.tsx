import React from "react";
import { Form, Input, DatePicker } from "antd";
import dayjs from "dayjs";

interface ThulirFormStep3Props {
  form: any;
  inputRefs: React.MutableRefObject<{ [key: string]: any }>;
  thulirFormData: any;
  setThulirFormData: (data: any) => void;
  handleOnChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const ThulirFormStep3: React.FC<ThulirFormStep3Props> = ({
  form,
  inputRefs,
  thulirFormData,
  setThulirFormData,
  handleOnChange,
}) => (
  <>
    <Form.Item
      label="துளிர் இல்லம் பெயர் - Thulir Illam Name"
      name="homeName"
      rules={[
        { required: true, message: "Thulir Illam Name is required!" },
      ]}
    >
      <Input
        ref={el => (inputRefs.current["homeName"] = el)}
        placeholder="Enter Thulir Illam Name"
        name="homeName"
        value={thulirFormData.homeName}
        onChange={handleOnChange}
      />
    </Form.Item>
    <Form.Item
      label="பதிவு எண் - Registration Number"
      name="registrationNumber"
      rules={[
        { required: true, message: "Registration Number is required!" },
        {
          validator: (_: any, value: string) => {
            if (!value) return Promise.resolve();
            if (!/^\d+$/.test(value)) {
              return Promise.reject("Please enter numbers only.");
            }
            return Promise.resolve();
          },
        },
      ]}
    >
      <Input
        ref={el => (inputRefs.current["registrationNumber"] = el)}
        placeholder="Enter Registration Number"
        name="registrationNumber"
        value={thulirFormData.registrationNumber}
        onChange={handleOnChange}
      />
    </Form.Item>
    <Form.Item
      label="பதிவு செய்த நாள் - Registered Date"
      name="registrationDate"
      rules={[
        { required: true, message: "Registered Date is required!" },
      ]}
    >
      <DatePicker
        ref={el => (inputRefs.current["registrationDate"] = el)}
        className="full-width"
        format="YYYY-MM-DD"
        value={thulirFormData.registrationDate ? dayjs(thulirFormData.registrationDate) : null}
        disabledDate={current =>
          current && current.isAfter(dayjs(), "day")
        }
        onChange={(date, dateString) => {
          setThulirFormData((prev: any) => ({
            ...prev,
            registrationDate: date ? date.toISOString() : "",
          }));
          form.setFieldsValue({ registrationDate: date });
        }}
      />
    </Form.Item>
  </>
);

export default ThulirFormStep3;