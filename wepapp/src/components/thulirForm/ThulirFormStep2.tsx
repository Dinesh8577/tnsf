import React from "react";
import { Form, Input, Radio } from "antd";

interface ThulirFormStep2Props {
  inputRefs: React.MutableRefObject<{ [key: string]: any }>;
  thulirFormData: any;
  setThulirFormData: (data: any) => void;
  handleOnChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const ThulirFormStep2: React.FC<ThulirFormStep2Props> = ({
  inputRefs,
  thulirFormData,
  setThulirFormData,
  handleOnChange,
}) => (
  <>
    <Form.Item label="பள்ளியின் பெயர் - School Name" name="schoolName">
      <Input
        ref={el => (inputRefs.current["schoolName"] = el)}
        placeholder="Enter School Name"
        name="schoolName"
        value={thulirFormData.schoolName}
        onChange={handleOnChange}
      />
    </Form.Item>
<Form.Item label="பள்ளியின் வகை - School Type" name="schoolType">
  <Radio.Group
    name="schoolTypeGroup"
    onChange={e =>
      setThulirFormData({
        ...thulirFormData,
        schoolType: e.target.value,
      })
    }
    value={thulirFormData.schoolType}
  >
    <Radio
      ref={el => (inputRefs.current["schoolType"] = el)}
      value="arasupalli"
    >
      அரசுப்பள்ளி
    </Radio>
    <br />
    <Radio value="arasudhaviPalli">அரசுதவி பெறும் பள்ளி</Radio>
    <br />
    <Radio value="thaniyarPalli">தனியார் பள்ளி</Radio>
  </Radio.Group>
</Form.Item>

<Form.Item
  label="துளிர் இல்லம் நடைபெறும் இடம் - Thulir Illam Location"
  name="homeLocation"
  rules={[{ required: true, message: "Illam Location is required!" }]}
>
  <Radio.Group
    name="homeLocationGroup"
    onChange={e =>
      setThulirFormData({
        ...thulirFormData,
        homeLocation: e.target.value,
      })
    }
    value={thulirFormData.homeLocation}
  >
    <Radio
      ref={el => (inputRefs.current["homeLocation"] = el)}
      value="school"
    >
      பள்ளியில்
    </Radio>
    <br />
    <Radio value="village">ஊர்ப் பகுதியில்</Radio>
    <br />
    <Radio value="organizer">
      ஒருங்கிணைப்பாளர் / ஆசிரியர் வீட்டில்
    </Radio>
  </Radio.Group>
</Form.Item>

  </>
);

export default ThulirFormStep2;