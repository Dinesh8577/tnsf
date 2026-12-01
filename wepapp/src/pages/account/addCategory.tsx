import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Input, Button, Flex } from "antd";
import { categoryAction } from "../../actions/categoryAction";


const AddCategory = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const authData = sessionStorage.getItem("AUTHDATA");
  const authValues = authData ? JSON.parse(authData) : null;

  const addCategory = useSelector((state: any) => state.addCategoryReducer)

  useEffect(() => {
    if (!authData) {
      navigate("/");
    }
  }, [authData, navigate]);

  const [form] = Form.useForm();

  useEffect(() => {
    if (addCategory.isSuccess) {
      form.resetFields();
    } else {
  
    }
  }, [addCategory, form])


  const handleOnSubmit = async (values: any) => {
    const { categoryName, categoryType } = values;

    const payload = {
      categoryName,
      categoryType: categoryType.toUpperCase(),
      tenantId: authValues?.tenantId,
    };
    dispatch(categoryAction.addCategoryRequest(payload));
  };

  const handleOnCancel = () => {
    form.resetFields();
  };

  return (
    <div className="table-wrapper">
      <div className="create-page">
        <div className="create-form-wrapper">
          <Form
            className="create-form"
            form={form}
            requiredMark={false}
            colon={false}
            layout="vertical"
            onFinish={handleOnSubmit}
          >
            <Form.Item
              label="Category Type"
              name="categoryType"
              rules={[
                {
                  required: true,
                  message: "Category Type is required!",
                }, {
                  pattern: new RegExp(/^[a-zA-Z_ -]*$/),
                  message: "Category Type is not valid!"
                }]}
            >
              <Input placeholder="Enter Category Type" autoFocus/>
            </Form.Item>
            <Form.Item
              label="Category Name"
              name="categoryName"
              rules={[{
                required: true,
                message: "Category Name is required!",
              }, {
                pattern: new RegExp(/^[a-zA-Z_ -]+$/),
                message: "Category Name is not valid!"
              }
              ]}
            >
              <Input placeholder="Enter Category Name" />
            </Form.Item>
            <Flex gap={40} justify="center">
              <Button
                className="reset-button"
                htmlType="reset"
                onClick={handleOnCancel}
              >
                Reset
              </Button>
              <Button
                className="submit-button"
                type="primary"
                htmlType="submit"
              >
                Submit
              </Button>
            </Flex>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default AddCategory;