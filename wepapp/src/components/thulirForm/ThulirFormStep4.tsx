import React from "react";
import { Form, Input } from "antd";

interface ThulirFormStep4Props {
  inputRefs: React.MutableRefObject<{ [key: string]: any }>;
  handleOnChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  thulirFormData: any
}

const ThulirFormStep4: React.FC<ThulirFormStep4Props> = ({
  inputRefs,
  handleOnChange,
  thulirFormData
}) => (
  <>
            <Form.Item
              label="முகவரி - Address"
              name="address"
              rules={[{ required: true, message: "Address is required!" }]}
            >
              <Input
                ref={el => inputRefs.current['address'] = el}
                placeholder=" Address is required"
                name="address"
                onChange={handleOnChange}
              />
            </Form.Item>
            <Form.Item
              label="ஒருங்கிணைப்பாளர் பெயர் - Coordinator Name"
              name="districtCoordinatorName"
              rules={[
                { required: true, message: "District Coordinator is required!" },
                {
                  validator: (_: any, value: string) => {
                    if (!value) return Promise.resolve();
                    if (/\d/.test(value)) {
                      return Promise.reject(
                        "Numbers are not allowed in this field."
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input
                ref={el => (inputRefs.current["districtCoordinatorName"] = el)}
                placeholder="Enter Coordinator Name"
                name="districtCoordinatorName"
                value={thulirFormData.districtCoordinatorName}
                onChange={handleOnChange}
              />
            </Form.Item>
            <Form.Item
              label="தொடர்பு எண் - Contact Number"
              name="guideContact"
              rules={[
                { required: true, message: "Mobile number is required" },
                {
                  validator: (_, value) => {
                    value = value?.toString();
                    if (!value) return Promise.resolve();
                    
                    if (value.startsWith("044") && !value.startsWith("044 ")) {
                      return Promise.reject(
                        "Landline number must be in the format '044 XXXXXXXX'.",
                      );
                    }
                    if (value.startsWith("044 ")) {
                      if (!/^044 \d{8}$/.test(value)) {
                        return Promise.reject(
                          "Landline number must be in the format '044 XXXXXXXX'.",
                        );
                      }
                    } else {
                      if (!/^\d{10}$/.test(value)) {
                        return Promise.reject(
                          "Mobile number must be exactly 10 digits.",
                        );
                      }
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <Input
                ref={el => inputRefs.current['guideContact'] = el}
                placeholder="Enter Contact Number"
                onChange={(e) => {
                  const inputValue = e.target.value;
                  if (inputValue.startsWith("044") && !inputValue.startsWith("044 ")) {
                    e.target.value = "044 ";
                  }
                }}
              />
            </Form.Item>
  </>
);

export default ThulirFormStep4;