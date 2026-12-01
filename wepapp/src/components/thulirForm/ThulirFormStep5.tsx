import React, { useCallback } from "react";
import { Button, Form, Input, Radio, Table, Select } from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { toast } from "react-toastify";

interface ThulirFormStep4Props {
  inputRefs: React.MutableRefObject<{ [key: string]: any }>;
  thulirFormData: any;
  handleOnChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  setThulirFormData: (e: any) => void;
}

const ThulirFormStep5: React.FC<ThulirFormStep4Props> = ({
  inputRefs,
  thulirFormData,
  handleOnChange,
  setThulirFormData
}) => {
  // Initialize children array if it doesn't exist
  const children = thulirFormData.children || [];

  // Add new row with automatic default role selection (first captain, second vice, rest member)
  const addChildRow = () => {
    let role = "member";
    const hasCaptain = children.some((c: any) => c.role === "captain");
    const hasVice = children.some((c: any) => c.role === "vice_captain");
    if (!hasCaptain) role = "captain"; else if (!hasVice) role = "vice_captain";
    const newChild = { name: "", role, village: "" };
    setThulirFormData({
      ...thulirFormData,
      children: [...children, newChild]
    });
  };

  // Delete row
  const deleteChildRow = (index: number) => {
    const childToDelete = children[index];
    if (childToDelete.role === 'captain' || childToDelete.role === 'vice_captain') {
      toast.error(`Cannot delete ${childToDelete.role === 'captain' ? 'Captain' : 'Vice Captain'}. This role is mandatory!`);
      return;
    }
    
    const updatedChildren = children.filter((_: any, i: number) => i !== index);
    setThulirFormData({
      ...thulirFormData,
      children: updatedChildren
    });
  };

  // Update child data
  const updateChildData = (index: number, field: string, value: string) => {
    const updatedChildren = [...children];
    updatedChildren[index] = {
      ...updatedChildren[index],
      [field]: value
    };

    setThulirFormData({
      ...thulirFormData,
      children: updatedChildren
    });
  };

  // Handle changing a role ensuring unique captain & vice_captain
  const handleRoleChange = useCallback((index: number, newRole: string) => {
    const updated = [...children];
    const current = updated[index];
    if (!current) return;

    // Prevent changing captain or vice_captain to member if it would leave the role empty
    if (current.role === 'captain' && newRole !== 'captain') {
      const otherCaptain = updated.find((c, i) => c.role === 'captain' && i !== index);
      if (!otherCaptain) {
        toast.error('Captain role is mandatory! Please assign another child as Captain first.');
        return;
      }
    }
    
    if (current.role === 'vice_captain' && newRole !== 'vice_captain') {
      const otherViceCaptain = updated.find((c, i) => c.role === 'vice_captain' && i !== index);
      if (!otherViceCaptain) {
        toast.error('Vice Captain role is mandatory! Please assign another child as Vice Captain first.');
        return;
      }
    }

    if (newRole === 'captain' || newRole === 'vice_captain') {
      // Find existing holder of that role (if not this row) and demote to member
      const existingIndex = updated.findIndex((c, i) => c.role === newRole && i !== index);
      if (existingIndex !== -1) {
        updated[existingIndex] = { ...updated[existingIndex], role: 'member' };
      }
    }

    updated[index] = { ...current, role: newRole };
    setThulirFormData({ ...thulirFormData, children: updated });
  }, [children, setThulirFormData, thulirFormData]);



  // Initialize with captain and vice captain if children array is empty
  React.useEffect(() => {
    if (children.length === 0) {
      setThulirFormData((prevData: any) => ({
        ...prevData,
        children: [
          { name: "", role: "captain", village: "" },
          { name: "", role: "vice_captain", village: "" }
        ]
      }));
    }
  }, [children.length, setThulirFormData]);

  // Table columns
  const columns = [
    {
      title: 'S.No',
      dataIndex: 'rowNumber',
      key: 'rowNumber',
      width: 60,
      fixed: 'left' as const,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: 'Child Name',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      render: (text: string, record: any, index: number) => (
        <div style={{ minWidth: 100 }}>
          <Input
            placeholder="Enter Name"
            value={text}
            onChange={(e) => updateChildData(index, 'name', e.target.value)}
            required
            style={{ width: '100%' }}
            maxLength={120}
          />
        </div>
      ),
    },
    {
      title: 'Child Role',
      dataIndex: 'role',
      key: 'role',
      width: 140,
      render: (_: string, record: any, index: number) => (
        <Select
          value={record.role}
          onChange={(val) => handleRoleChange(index, val)}
          style={{ width: '100%' }}
          options={[
            { label: 'Captain', value: 'captain' },
            { label: 'Vice Captain', value: 'vice_captain' },
            { label: 'Member', value: 'member' },
          ]}
        />
      ),
    },
    {
      title: 'Village / Address',
      dataIndex: 'village',
      key: 'village',
      ellipsis: true,
      render: (text: string, record: any, index: number) => (
        <div style={{ minWidth: 100 }}>
          <Input
            placeholder="Enter Address/Village"
            value={text}
            onChange={(e) => updateChildData(index, 'village', e.target.value)}
            required
            maxLength={160}
          />
        </div>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      width: 70,
      fixed: 'right' as const,
      render: (_: any, record: any, index: number) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => deleteChildRow(index)}
          disabled={
            children.length <= 2 || 
            record.role === 'captain' || 
            record.role === 'vice_captain'
          }
          title={
            record.role === 'captain' || record.role === 'vice_captain' 
              ? `Cannot delete ${record.role === 'captain' ? 'Captain' : 'Vice Captain'} - this role is mandatory`
              : children.length <= 2 
                ? 'Minimum 2 children required'
                : 'Delete this child'
          }
        />
      ),
    },
  ];

  return (
  <>
    <Form.Item
      label="குழந்தை ஒருங்கிணைப்பாளர் பெயர் - Child Coordinator Name"
      name="childCoordinatorName"
      rules={[
        { required: true, message: "Child Coordinator Name is required!" },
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
        ref={el => (inputRefs.current["childCoordinatorName"] = el)}
        placeholder="Enter Name"
        name="childCoordinatorName"
        value={thulirFormData.childCoordinatorName}
        onChange={handleOnChange}
      />
    </Form.Item>
    <div style={{ border: '1px solid #d9d9d9', padding: "10px 10px 0px 10px", borderRadius: 4, marginBottom: 24, maxHeight: 344, overflowX: 'auto' }}>
      <Form.Item 
        label="குழந்தைகள் - Children" 
        required
        name="children"
        rules={[
          {
            validator: () => {
              // Check if minimum required children exist
              if (children.length < 2) {
                return Promise.reject(new Error('At least 2 children (Captain and Vice Captain) are required!'));
              }

              const hasCaptain = children.some((child: any) => child.role === 'captain');
              const hasViceCaptain = children.some((child: any) => child.role === 'vice_captain');
              
              if (!hasCaptain) {
                return Promise.reject(new Error('Captain role is mandatory!'));
              }
              
              if (!hasViceCaptain) {
                return Promise.reject(new Error('Vice Captain role is mandatory!'));
              }
              
              // Check if all children have both name and village filled
              for (let i = 0; i < children.length; i++) {
                const child = children[i];
                
                if (!child.name?.trim()) {
                  return Promise.reject(new Error(`Child ${i + 1}: Name is required!`));
                }
                
                if (!child.village?.trim()) {
                  return Promise.reject(new Error(`Child ${i + 1}: Village/Address is required!`));
                }
                
                // Additional validation for Captain and Vice Captain
                if (child.role === 'captain' && !child.name?.trim()) {
                  return Promise.reject(new Error('Captain must have a name!'));
                }
                
                if (child.role === 'vice_captain' && !child.name?.trim()) {
                  return Promise.reject(new Error('Vice Captain must have a name!'));
                }
              }
              
              return Promise.resolve();
            }
          }
        ]}
      >
        <Table
          dataSource={children}
          columns={columns}
          pagination={false}
          size="small"
          bordered
            scroll={{ x: 720 }}
          rowKey={(record, index) => index || 0}
        />
        <div style={{ marginTop: 16 }}>
          <Button
            type="dashed"
            onClick={addChildRow}
            icon={<PlusOutlined />}
            style={{ width: '100%' }}
            >
            Add Child
          </Button>
        </div>
      </Form.Item>
    </div>

    <Form.Item label="இதழ் - Magazine" name="magazine" rules={[{ required: true, message: "Please select a magazine"}]}>
       <Radio.Group value={thulirFormData.magazine} onChange={(e) => setThulirFormData({...thulirFormData,magazine:e.target.value})}>
         <Radio value={"Thulir"}>Thulir - ₹200</Radio>
         <Radio value={"Jantar_mantar"}>Jantar Mantar - ₹200</Radio>
         <Radio value={"both"} >Both - ₹400</Radio>
       </Radio.Group>
    </Form.Item>
  </>
);
};

export default ThulirFormStep5;