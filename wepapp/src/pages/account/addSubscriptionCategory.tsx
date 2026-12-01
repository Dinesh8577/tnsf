import { useSelector, useDispatch } from "react-redux";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Input, Button, Flex, Select, Modal, InputNumber } from "antd";
const { Option } = Select;
import { categoryAction } from "../../actions/categoryAction";
import { productAction } from "../../actions/productAction";
import type { InputRef } from 'antd';
import { hasAccess } from "../../components/permissionRoute";
import { access } from "../../actions/constants/common";
import { formatPrice } from "../../components/formatPrice";

interface Category {
  id: string;
  value: string;
}

const AddSubscriptionCategory = () => {
  //constants
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [form1] = Form.useForm();
  const authData = sessionStorage.getItem("AUTHDATA");
  const authValues = authData ? JSON.parse(authData) : null;
  //useStates
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [productList, setProductList] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>();
  const [productAddMode, setProductAddMode] = useState<boolean>(false);
  const [productEditMode, setProductEditMode] = useState<boolean>(false);
  const [subscribeAddMode, setSubscribeAddMode] = useState<boolean>(false);
  const [subscribeEditMode, setSubscribeEditMode] = useState<boolean>(false);
  const [selectedTitle, setSelectedTitle] = useState<any>();
  const [title, setTitle] = useState<string>();
  //api response
  const addCategory = useSelector((state: any) => state.addCategoryReducer);
  const categoryListResponse = useSelector((state: any) => state.listCategoryReducer);
  const productListResponse = useSelector((list: any) => list.listProductReducer);
  const subscribeEditResponse = useSelector((state: any) => state.editCategoryReducer)
  const productCreatedResponse = useSelector((state: any) => state.createSubscriptionModeReducer)
  //useRefs
  const addSubscriptionRef = useRef<InputRef>(null);
  const titleRef = useRef<InputRef>(null);
  //useEffects
  useEffect(() => {
    if (!authData) {
      navigate("/");
    }
    
  }, [authData, navigate]);

  useEffect(() => {
    if (addCategory.isSuccess) {
      setSubscribeAddMode(false);
      dispatch(categoryAction.listCategoryRequest("PRODUCT_TYPE"));
    }
  }, [addCategory]);
  
  useEffect(() => {
    if (categoryListResponse.isSuccess && categoryListResponse.list) {
      const newCategoryList = categoryListResponse.list.map((item: any) => ({
        id: item.id,
        value: item.categoryName,
      }));
      setCategoryList(newCategoryList);
    }
  }, [categoryListResponse]);

  useEffect(() => {
    if (productListResponse.isSuccess && productListResponse.list) {
      if(productListResponse.list.length > 0){
        setProductList(productListResponse.list);
        setTitle(productListResponse.list[0].title);
        setSelectedTitle(productListResponse.list[0]);
        form .setFieldsValue({
          title: productListResponse.list[0].title,
          description: productListResponse.list[0].description,
          price: productListResponse.list[0].price,
        });
      }else{
        setTitle('');
        formReset()
        setProductList([]);
      }
      productListResponse.isSuccess = false;
    }
    if(subscribeEditResponse.isSuccess && subscribeEditResponse.category){
      form1.setFieldsValue({
        newSubscriptionMode: "",
      });
      setSelected({
        key: subscribeEditResponse.category.id,
        label: subscribeEditResponse.category.categoryName,
      })
      setSubscribeEditMode(false);
      dispatch(categoryAction.listCategoryRequest("PRODUCT_TYPE"));
      subscribeEditResponse.isSuccess = false;
    }
    if(productCreatedResponse.isSuccess&& productCreatedResponse.list){
      form1.setFieldsValue({
        description: "",
        price: "",
        title: "",
      });
      setTitle(productCreatedResponse.list.title);
      form.setFieldsValue({
        description: productCreatedResponse.list.description,
        price: productCreatedResponse.list.price,
      });
      if(productAddMode)
        setProductAddMode(false);
      if(productEditMode)
        setProductEditMode(false);
      dispatch(productAction.listProductRequest(selected.key));
      productCreatedResponse.isSuccess= false;
    }
    
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productListResponse, subscribeEditResponse ,productCreatedResponse]);

  useEffect(() => {
    dispatch(categoryAction.listCategoryRequest("PRODUCT_TYPE"));
    return () => {
        setSubscribeAddMode(false);
        setSubscribeEditMode(false);
        setProductAddMode(false);
        setProductEditMode(false);
        setSelected(undefined);
        setTitle('');
        formReset();
    }
  }, [dispatch]);

  useEffect(() => {
    if(subscribeEditMode){
      form1.setFieldsValue({
        newSubscriptionMode: selected.label,
      });
    }
    if(subscribeAddMode){
      form1.setFieldsValue({
        newSubscriptionMode: undefined,
      });
    }
    if(productEditMode){
      form1.setFieldsValue({
        title: title,
        description: form.getFieldValue("description"),
        price: form.getFieldValue("price"),
      });
    }
    if(productAddMode){
      form1.setFieldsValue({
        title: "",
        description: undefined,
        price: undefined,
      });
    }
  }, [subscribeEditMode,subscribeAddMode,productAddMode,productEditMode]);

  useEffect(()=>{
    if ((!productAddMode || !productEditMode) && addSubscriptionRef.current) {
      addSubscriptionRef.current.focus();
    }
    if((subscribeAddMode || subscribeEditMode) && titleRef.current){
      titleRef.current.focus();

    }
  },[productAddMode,productEditMode,subscribeAddMode,subscribeEditMode,addSubscriptionRef,titleRef]);

  //functions
  const handleSelect = (value:any) => {
    setSelected(value);
    dispatch(productAction.listProductRequest(value.key));
  };

  const handleProductSelect = (value: any) => {
    const selectedProduct = productList.find((item: any) => item._id === value.key);
    setSelectedTitle(selectedProduct);
    if (selectedProduct) {
      form.setFieldsValue({
        description: selectedProduct.description,
        price: selectedProduct.price,
      });
    }
  };

   const formReset = ()=>{
    form.setFieldsValue({
      title: undefined,
      description: undefined,
      price: undefined,
    });
   }

  const createCategory = async () => {
    if(subscribeAddMode){
      const payload = {
        categoryName: form1.getFieldValue("newSubscriptionMode"),
        categoryType: "PRODUCT_TYPE",
        tenantId: authValues?.tenantId,
      };
      dispatch(categoryAction.addCategoryRequest(payload));
    }
    if(subscribeEditMode){
      const payload = {
        id: selected.key,
        tenantId: authValues?.tenantId,
        data:{
          categoryName: form1.getFieldValue("newSubscriptionMode"),
          categoryType: "PRODUCT_TYPE",
        }
      };
      dispatch(categoryAction.editCategoryRequest(payload));
    }
    if(productAddMode){
      const payload = {
        title: form1.getFieldValue("title"),
        description: form1.getFieldValue("description"),
        price: form1.getFieldValue("price"),
        categoryId: selected.key,
        tenantId: authValues?.tenantId,
        stateId:authValues?.stateId,
      };
      dispatch(productAction.createSubscriptionModeRequest(payload));
    }
    if(productEditMode){
      const payload = {
        id:selectedTitle._id,
        categoryId: selected.key,
        tenantId: authValues?.tenantId,
        title: form1.getFieldValue("title"),
        description: form1.getFieldValue("description"),
        price: form1.getFieldValue("price"),
        stateId:authValues?.stateId,
      };
      dispatch(productAction.createSubscriptionModeRequest(payload));
    }
  };
  

  const createProject = () => {
    return (
      <>
        <div className="new-form-btn">
          <Form.Item
            label="Title"
            name="title"
            rules={[
              {
                required: true,
                message: "Title is required!",
              },
            ]}
            style={{ width: "100%" }}

          >
            {!productAddMode && !productEditMode ? (
              <Select
                placeholder="Select a title"
                value={title || undefined}
                labelInValue
                onSelect={(value: any) => setTitle(value.value)}
                onChange={(selectedValue) => handleProductSelect(selectedValue)}
              >
                {productList.map((item: any) => (
                  <Option key={item._id} value={item.title}>
                    {item.title}
                  </Option>
                ))}
              </Select>
            ) : (
              <Input
                placeholder="Enter the title"
                ref={titleRef}
              />
            )}
          </Form.Item>
          <Flex gap={20} align="center">
            {!productAddMode && !productEditMode && (
              <>
                { hasAccess(authValues,[],access.CREATE) && <Button
                  type="primary"
                  style={{ height: "32px", minWidth: "87.62px" }}
                  onClick={() => setProductAddMode((prev) => !prev)}
                  disabled={!selected}
                >
                  Add new
                </Button>
                }
                { hasAccess(authValues,[],access.EDIT) && <Button
                  type="primary"
                  style={{ height: "32px", minWidth: "87.62px" }}
                  disabled={productList.length === 0}
                  onClick={() => setProductEditMode((prev) => !prev)}
                >
                  Edit
                </Button>
                }
              </>
            )}
          </Flex>

        </div>
  
        <Form.Item
          label="Description"
          name="description"
          rules={[
            {
              required: true,
              message: "Description is required!",
            },
            {
              pattern: new RegExp(/^[\u0B80-\u0BFFa-zA-Z0-9\s,.'"\-–—;:()!?]{5,}$/i),
              message:
                "Description must be at least 5 characters.",
            },
          ]}
        >
          <Input.TextArea
            autoSize={{ minRows: 3, maxRows: 5 }}
            placeholder={!productAddMode && !productEditMode ? "" :"Enter the description"}
            readOnly={!productAddMode && !productEditMode}
            tabIndex={!productAddMode && !productEditMode ? -1 : 0}
            style={{
              pointerEvents: !productAddMode && !productEditMode ? "none" : "auto",
            }}
          />
        </Form.Item>
  
        <Form.Item
          label="Price"
          name="price"
          rules={[
            {
              required: true,
              message: "Cost is required!",
            },
            {
              pattern: /^\d+(\.\d+)?$/,
              message: "Cost must be a valid number!",
            },
          ]}
        >
          <InputNumber
            step="0.01"
            placeholder={!productAddMode && !productEditMode ? "" :"Enter the cost"}
            readOnly={!productAddMode && !productEditMode}
            tabIndex={!productAddMode && !productEditMode ? -1 : 0}
            style={{
              pointerEvents: !productAddMode && !productEditMode ? "none" : "auto", width: "100%"
            }}
            formatter={(value) => formatPrice(value)}
            controls={false}
          />
        </Form.Item>
      </>
    );
  };
  
  

  const modelForm = () => {
    return (
      <Modal
            open={subscribeAddMode || productAddMode || subscribeEditMode || productEditMode}
            onCancel={
              () => {
                if(subscribeAddMode) setSubscribeAddMode(false);
                if(productAddMode) setProductAddMode(false);
                if(subscribeEditMode) setSubscribeEditMode(false);
                if(productEditMode) setProductEditMode(false);
              }}
            footer={null}
            afterOpenChange={(open) => {
              if (open) {
                requestAnimationFrame(() => {
                  if(subscribeAddMode || subscribeEditMode){
                    addSubscriptionRef.current?.focus();
                  }
                  if(productAddMode || productEditMode){
                    titleRef.current?.focus();
                  }
                  
                });
              }
            }}
            centered
          >
            <Form
              className="create-form"
              requiredMark={false}
              colon={false}
              form={form1}
              layout="vertical"
              onFinish={createCategory}
            >
                {(subscribeAddMode || subscribeEditMode) && (
                <Form.Item
                  label={`${subscribeEditMode?"Edit" : "Add New"} Subscription Mode`}
                  name="newSubscriptionMode"
                  rules={[
                    {
                      required: true,
                      message: "Subscription Mode is required!",
                    },
                    {
                      pattern: new RegExp(/^[\u0B80-\u0BFFa-zA-Z0-9]+([ ][\u0B80-\u0BFFa-zA-Z0-9]+)*$/),
                      message:
                      "Subscription Mode is not valid! Only one space is allowed between words.",
                    },
                  ]}
                  
                >
                  <Input placeholder="Enter new subscription mode" name="newSubscriptionMode" ref={addSubscriptionRef}/>
                </Form.Item>
                )}
                {(productAddMode || productEditMode )&& createProject()}
              <Flex gap={40} justify="center" style={{flexDirection: 'row-reverse'}}>
                <Button
                  className="submit-button"
                  type="primary"
                  htmlType="submit"
                >
                  Submit
                </Button>
                <Button
                  className="reset-button"
                  htmlType="reset"
                  onClick={ () => {
                    if(subscribeAddMode) setSubscribeAddMode(false);
                    if(productAddMode) setProductAddMode(false);
                    if(subscribeEditMode) setSubscribeEditMode(false);
                    if(productEditMode) setProductEditMode(false);
                  }}
                >
                  Cancel
                </Button>
              </Flex>
            </Form>
          </Modal>
    )
  }

  return (
    <div className="table-wrapper">
      <div className="create-page">
        <div className="create-form-wrapper">
          {modelForm()}
          <Form
            className="new-form"
            form={form}
            requiredMark={false}
            colon={false}
            layout="vertical"
          >
            <div className="new-form-btn" >

              <Form.Item 
                label="Product Category"
                style={{ width: "100%" }}>
                <Select
                  placeholder="Select category"
                  value={selected?.label || undefined}
                  onSelect={(value) => {
                    handleSelect(value)
                  }}
                  labelInValue
                  autoFocus
                >
                  {categoryList.map((item) => (
                  <Option key={item.id} value={item.id}>
                  {item.value}
                  </Option>
                  ))}
                </Select>
              </Form.Item>
              <Flex gap={20} align="center">
              { hasAccess(authValues,[],access.CREATE) && <Button
                onClick={() => setSubscribeAddMode((prev) => !prev)}
                type="primary"
                style={{ height: "32px", minWidth: "87.62px" }}
                >
                Add new
              </Button> }
              {hasAccess(authValues,[],access.EDIT) && <Button
                onClick={() => setSubscribeEditMode((prev) => !prev)}
                type="primary"
                style={{ height: "32px", minWidth: "87.62px" }}
                disabled={categoryList.length === 0 || selected === undefined}
                >
                Edit
              </Button>}
              </Flex>
            </div>
              {createProject()}
          </Form>
        </div>
      </div>
    </div>
  );
};

export default AddSubscriptionCategory;
