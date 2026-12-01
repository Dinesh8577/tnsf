import { Button, Flex, Form, Modal, Table, Upload } from "antd";
import { InboxOutlined, DownloadOutlined, InfoCircleOutlined } from "@ant-design/icons";
import ExcelJS from "exceljs";
import type { TableProps, UploadProps } from "antd";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { categoryAction } from "../../actions/categoryAction";
import { useDispatch, useSelector } from "react-redux";
import { productAction } from "../../actions/productAction";
import { subscribeAction } from "../../actions/subscribeAction";
import { CloseOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import BackButton from "../../components/backButton";
import { SubscriptionDetails } from "../../types/subscriptionTypes";
import { sessionStorageGet } from "../../services/helper";
import EditableCell, { DataProcessor } from "../../components/dataProcess";
import { districtAction } from "../../actions/districtAction";

const { Dragger } = Upload;

const CreateBulkSubscription = () => {
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [userData, setUserData] = useState<any[]>([]);
  const [dataReceived, setDataReceived] = useState<any>(1);
  const [editingKey, setEditingKey] = useState("");
  const [uploadErrors, setUploadErrors] = useState<{ col: number; row: number }[]>([]);
  const [subscriptionType, setSubscriptionType] = useState<string>("");
  const [orderType, setOrderType] = useState<string>("");
  const [totalData, setTotalData] = useState<number>(0);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [bookList, setBookList] = useState<any[]>([]);
  const [allBookList, setAllBookList] = useState<any[]>([]);
  const [allCategoryList, setAllCategoryList] = useState<any>([]);
  const [districtList, setDistrictList] = useState<any>([]);
  const [showError, setShowError] = useState<boolean>(false);
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [isInitialProductLoad, setInitialProductLoad] = useState<boolean>(false);
  const [price, setPrice] = useState<number>(0);
  const [bookCount, setBookCount] = useState<number>(1);
  const [discountPercentage, setDiscountPercentage] = useState<number>(0);
  const [currPrice, setCurrPrice] = useState<number>(0);

  const listCategoryResponse = useSelector((list: any) => list.listCategoryReducer);
  const listProductResponse = useSelector((list: any) => list.listProductReducer);
  const listDistrictResponse = useSelector((list: any) => list.listDistrictReducer);

  const listCreateBulkSubscriptionResponse = useSelector(
    (list: any) => list.createBulkSubscriptionReducer,
  );
  const authValues = sessionStorageGet("AUTHDATA");

  const convertExcelDate = (serialDate: any, number: any) => {    
    // Handle JavaScript Date objects (from ExcelJS)
    if (serialDate instanceof Date) {
      if (number === 0) {
        return dayjs(serialDate).format("YYYY-MM-DD");
      }
      if (number === 1) {
        return dayjs(serialDate);
      }
    }
    
    if (number === 0) {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (dateRegex.test(serialDate)) {
        return serialDate;
      }
      const excelStartDate = new Date(1900, 0, 1);
      const convertedDate = new Date(
        excelStartDate.getTime() + (serialDate - 1) * 24 * 60 * 60 * 1000,
      );
      const formattedDate = dayjs(convertedDate).format("YYYY-MM-DD");
      return formattedDate;
    }
    if (number === 1) {
      const format = "YYYY-MM-DD";
      const parsedDate = dayjs(serialDate, format, true);
      return parsedDate;
    }
  };
  const handleChange = (value: any, record: any, dataIndex: string) => {
    const updatedItem = { ...record, [dataIndex]: value };
    switch (dataIndex) {
      case "startDate":
      case "subscriptionType":
        handleDateAndSubscriptionChange(updatedItem, dataIndex);
        break;

      case "type":
        handleTypeSelection(updatedItem, value);
        break;

      case "subscriptionMode":
        handleSubscriptionModeSelection(updatedItem, value);
        break;

      case "testType":
        handleTestTypeSelection(value);
        break;

      case "subscribe":
        handleSubscribeSelection(updatedItem, value);
        break;

      default:
        if (dataIndex !== "startDate") {
          updatedItem.startDate = convertExcelDate(updatedItem.startDate, 1);
        }
        break;
    }
  };

  const handleDateAndSubscriptionChange = (updatedItem: any, dataIndex: string) => {
    if (updatedItem.startDate && updatedItem.subscriptionType) {
      const increment = updatedItem.subscriptionType === "Yearly" ? 1 : 10;

      if (dataIndex === "startDate") {
        updatedItem.endDate = dayjs(updatedItem.startDate).add(increment, "year");
      } else {
        updatedItem.endDate = dayjs(updatedItem.startDate, "YYYY-MM-DD", true).add(
          increment,
          "year",
        );
      }
    }

    form.setFieldsValue({
      subscriptionType: updatedItem.subscriptionType,
      endDate: updatedItem.endDate,
    });
  };

  const handleTypeSelection = (updatedItem: any, value: string) => {
    const isSingle = value === "Single";

    updatedItem.type = { single: isSingle, bulk: !isSingle };

    if (isSingle) {
      updatedItem.noOfSubscription = "No Data";
      updatedItem.nameOfInstitution = "No Data";
      updatedItem.headOfInstitution = "No Data";
      setPrice(currPrice);
      setBookCount(1)
      
    } else {
      updatedItem.noOfSubscription = "";
      updatedItem.nameOfInstitution = "";
      updatedItem.headOfInstitution = "";
    }

    setOrderType(value);
    form.setFieldsValue({
      type: updatedItem.type.single ? "Single" : "Bulk",
      noOfSubscription: updatedItem.noOfSubscription,
      nameOfInstitution: updatedItem.nameOfInstitution,
      headOfInstitution: updatedItem.headOfInstitution,
    });
  };

  const handleSubscriptionModeSelection = (updatedItem: any, value: string) => {
    const isTestMode = value === "TEST";

    updatedItem.testType = { offline: true, online: false };

    form.setFieldsValue({
      testType: isTestMode
        ? updatedItem.testType.offline
          ? "Offline"
          : "Online"
        : "No Data",
    });

    const productId = categoryData.find((book: any) => book.name === value);
    if (productId) {
      dispatch(productAction.listProductRequest(productId.id));
    }
    setSubscriptionType(value);
  };

  const handleTestTypeSelection = (value: string) => {
    form.setFieldsValue({ testType: value });
  };

  const handleSubscribeSelection = (updatedItem: any, value: string) => {
    const selectedBook = bookList.find((book: any) => book.name === value);
    if (selectedBook) {
      updatedItem.price = selectedBook.price;
      updatedItem.subscribe = selectedBook.name;
      setPrice(selectedBook.price);
    }
  };

  const draggerProps: UploadProps = {
    name: "file",
    multiple: true,
    accept: "'.xls,.xlsx",
    beforeUpload: (file) => {
      if (file) {
        const reader = new FileReader();
        reader.onload = async (e: ProgressEvent<FileReader>) => {
          if (e.target) {
            const data = e.target.result as ArrayBuffer;
            const workbook = new ExcelJS.Workbook();
            await workbook.xlsx.load(data);

            const worksheet = workbook.worksheets[0];
            
            // Convert worksheet to JSON
            const parsedData: any[] = [];
            const headers: string[] = [];
            
            worksheet.eachRow((row, rowNumber) => {
              if (rowNumber === 1) {
                row.eachCell((cell) => {
                  headers.push(String(cell.value || ''));
                });
              } else {
                const rowData: any = {};
                row.eachCell((cell, colNumber) => {
                  rowData[headers[colNumber - 1]] = cell.value;
                });
                parsedData.push(rowData);
              }
            });
              

            if (parsedData.length > 100) {
              toast.error("You can only upload 100 records at a time");
              return;
            } else {
              DataProcessor.populateTheData(
                parsedData as [],
                {
                  allCategoryList,
                  authValues,
                  convertExcelDate,
                  dayjs,
                },
                {
                  setSubscriptionType,
                  setOrderType,
                  setUserData,
                  setTotalData,
                  setPrice,
                  setBookCount,
                  setDiscountPercentage,
                },
              );
              setDataReceived(!dataReceived);
            }
          }
        };
        reader.readAsArrayBuffer(file);
      }

      return false;
    },
  };
  const isEditing = (record: any) => record.key === editingKey;

  const Save = async (key: any) => {
    try {
      const row = (await form.validateFields()) as SubscriptionDetails;
      row.startDate = dayjs(row.startDate).format("YYYY-MM-DD");
      row.endDate = dayjs(row.endDate).format("YYYY-MM-DD");
      if (typeof row.type === "string") {
        row.type = {
          single: row.type === "Single",
          bulk: row.type === "Bulk",
        };
      } else {
        row.type = { single: true, bulk: false };
      }
      row.price = String(row.price);
      row.noOfSubscription = Number(row.noOfSubscription) || 1;

      const newData = [...userData];
      const index = newData.findIndex((item) => key === item.key);

      if (index > -1) {
        const item = newData[index];
        newData.splice(index, 1, { ...item, ...row });
        setUserData(newData);
        setEditingKey("");
      } else {
        newData.push(row);
        setUserData(newData);
        setEditingKey("");
      }
    } catch (error) {
      toast.error("Please fill all the fields before saving");
    }
  };
  const Edit = (record: Partial<SubscriptionDetails> & { key: React.Key }) => {
    setEditingKey(record.key);
    form.setFieldsValue({
      ...record,
      startDate: convertExcelDate(record.startDate, 1),
      endDate: convertExcelDate(record.endDate, 1),
      testType:
        record.subscriptionMode === "TEST"
          ? record.testType?.offline
            ? "Offline"
            : "Online"
          : "No Data",
      type: record.type?.single ? "Single" : "Bulk",
    });
    if (record.subscriptionMode) {
      const productId = categoryData.find(
        (book: any) => book.name === record.subscriptionMode,
      );
      if (productId?.id) {
        dispatch(productAction.listProductRequest(productId.id));
      }
    }
    setDiscountPercentage(record.discountPercentage || 0);
    handleChange(record.subscriptionMode, record, "subscriptionMode");
    setOrderType(record.type?.single ? "Single" : "Bulk");
  };
  const getTextWidth = (text: any) => {
    return text.length * 12 + 32;
  };
  const Cancel = () => {
    setEditingKey("");
  };

  const columns = [
    {
      title: "District",
      dataIndex: "district",
      editable: true,
      width: getTextWidth("district"),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Subscription Mode",
      dataIndex: "subscriptionMode",
      editable: true,
      width: getTextWidth("subscriptionMode"),
      render(text: any, _: any) {
        if (!allBookList.some((item: any) => item.categoryName === text)) {
          text = undefined;
        }
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Test Type",
      dataIndex: "testType",
      editable: true,
      width: getTextWidth("testType  "),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children:
            text === "No Data" ? (
              text
            ) : text == undefined ? (
              text
            ) : text.offline ? (
              <div>Offline</div>
            ) : (
              <div>Online</div>
            ),
        };
      },
    },
    {
      title: "Subscribe",
      dataIndex: "subscribe",
      editable: true,
      width: getTextWidth("subscribe           "),
      render(text: any, _: any) {
        if (!allCategoryList.some((book: any) => book.title === text)) {
          text = undefined;
        }
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Type",
      dataIndex: "type",
      editable: true,
      width: getTextWidth("type   "),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children:
            text && text.single ? (
              <div>Single</div>
            ) : text == undefined ? undefined : (
              <div>Bulk</div>
            ),
        };
      },
    },
    {
      title: "No of Subscription",
      dataIndex: "noOfSubscription",
      editable: true,
      width: getTextWidth("noOfSubs"),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Price",
      dataIndex: "price",
      editable: true,
      width: getTextWidth("price     "),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Discount %",
      dataIndex: "discountPercentage",
      editable: true,
      width: getTextWidth("discountPercentage"),
      render(text: any, _: any) {
        return {
          props: {
            className: text===undefined || text===null ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Total Price",
      dataIndex: "totalPrice",
      editable: true,
      width: getTextWidth("totalPrice"),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Name of Institution",
      dataIndex: "nameOfInstitution",
      editable: true,
      width: getTextWidth("nameOfInstitution"),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Head of Institution",
      dataIndex: "headOfInstitution",
      editable: true,
      width: getTextWidth("headOfInstitution"),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Subscription Type",
      dataIndex: "subscriptionType",
      editable: true,
      width: getTextWidth("subscription"),
      render(text: any, _: any) {
        if (!["Yearly", "Life"].includes(text)) {
          text = undefined;
        }
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Start Date",
      dataIndex: "startDate",
      editable: true,
      width: getTextWidth("startDate "),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "End Date",
      dataIndex: "endDate",
      editable: true,
      width: getTextWidth("endDate   "),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Auto Renewal",
      dataIndex: "autoRenewal",
      editable: true,
      width: getTextWidth("autoRenewal"),
      render(text: any, _: any) {
        return {
          props: {
            className: text == undefined ? "error-border" : "",
          },
          children: text ? <div> Yes </div> : text == undefined ? text : <div>No</div>,
        };
      },
    },
    {
      title: "First Name",
      dataIndex: "firstName",
      editable: true,
      width: getTextWidth("firstName"),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Last Name",
      dataIndex: "lastName",
      editable: true,
      width: getTextWidth("Last Name"),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Gender",
      dataIndex: "gender",
      editable: true,
      width: getTextWidth("Gender"),
      render(text: any, _: any) {
        if (text !== "Male" && text !== "Female") {
          text = undefined;
        }
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Email",
      dataIndex: "email",
      editable: true,
      width: getTextWidth("Email           "),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Phone Number",
      dataIndex: "phoneNumber",
      editable: true,
      width: getTextWidth("Phone Number"),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Address",
      dataIndex: "address",
      editable: true,
      width: getTextWidth("Address"),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "City",
      dataIndex: "city",
      editable: true,
      width: getTextWidth("City     "),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "State",
      dataIndex: "state",
      editable: true,
      width: getTextWidth("State    "),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "PinCode",
      dataIndex: "pinCode",
      editable: true,
      width: getTextWidth("PinCode"),
      render(text: any, _: any) {
        return {
          props: {
            className: !text ? "error-border" : "",
          },
          children: <div>{text}</div>,
        };
      },
    },
    {
      title: "Action",
      dataIndex: "action",
      render: (_: any, record: SubscriptionDetails) => {
        return isEditing(record) ? (
          <span>
            <Button className="create-button" onClick={() => Save(record.key)}>
              Save
            </Button>
            <Button onClick={Cancel} className="create-button">
              Cancel
            </Button>
          </span>
        ) : (
          <Button onClick={() => Edit(record)} disabled={editingKey !== ""}>
            Edit
          </Button>
        );
      },
    },
  ];

  const determineInputType = (dataIndex: string) => {
    switch (dataIndex) {
      case "subscriptionMode":
      case "type":
      case "subscriptionType":
      case "district":
      case "testType":
      case "gender":
      case "subscribe":
        return "dropdown";
      case "startDate":
      case "endDate":
        return "date";
      case "autoRenewal":
        return "toggle";
      default:
        return "text";
    }
  };

  const getDropdownData = (dataIndex: string) => {
    switch (dataIndex) {
      case "subscriptionMode":
        return categoryData;
      case "testType":
        return [
          { id: 1, name: "Offline" },
          { id: 2, name: "Online" },
        ];
      case "type":
        return [
          { id: 1, name: "Single" },
          { id: 2, name: "Bulk" },
        ];
      case "subscriptionType":
        return [
          { id: 1, name: "Yearly" },
          { id: 2, name: "Life" },
        ];
      case "gender":
        return [
          { id: 1, name: "Male" },
          { id: 4, name: "Female" },
        ];
      case "district":
        return districtList;
      case "subscribe":
        return bookList;
      default:
        return [];
    }
  };

  const mergedColumns: TableProps<SubscriptionDetails>["columns"] = columns.map((col) => {
    if (!col.editable) {
      return col;
    }
    return {
      ...col,
      onCell: (record: SubscriptionDetails) => ({
        record,
        inputType: determineInputType(col.dataIndex),
        dataIndex: col.dataIndex,
        title: col.title,
        editing: isEditing(record),
        dropdownData: getDropdownData(col.dataIndex),
        orderType,
        price,
        discountPercentage,
        bookCount,
        subscriptionType,
        setDiscountPercentage,
        setBookCount,
        handleChange,
      }),
    };
  });

  const onSubmit = () => {
    let errors: { col: number; row: number }[] = [];

    if (editingKey !== "") {
      toast.error("Please save the edited row before submitting");
      return;
    }
    if (userData.length === 0) {
      toast.error("Please upload the data before submitting");
      return;
    }

    const fieldMappings: { [key: string]: number } = {
      district: 1,
      subscriptionMode: 2,
      testType: 3,
      subscribe: 4,
      type: 5,
      noOfSubscription: 6,
      price: 7,
      discountPercentage: 8,
      totalPrice: 9,
      nameOfInstitution: 10,
      headOfInstitution: 11,
      subscriptionType: 12,
      startDate: 13,
      endDate: 14,
      autoRenewal: 15,
      firstName: 16,
      lastName: 17,
      gender: 18,
      email: 19,
      phoneNumber: 20,
      address: 21,
      city: 22,
      state: 23,
      pinCode: 24,
    };

    userData.forEach((item: any, index: number) => {
      Object.keys(fieldMappings).forEach((key) => {
        if (item[key] === undefined || item[key] === "") {
          errors.push({ col: fieldMappings[key], row: index + 2 });
        }
      });
    });

    if (errors.length == 0 && totalData > 0) {
      const finalData = userData.map((item: any, index: number) => {
        return {
          districtId: districtList.find((i: any) => i.name === item.district)?.id,
          testType:
            item?.testType == "No Data"
              ? { offline: false, online: true }
              : item.testType == "Offline"
                ? { offline: true, online: false }
                : { offline: false, online: true },
          type: item.type,
          numberOfSubscription:
            item.noOfSubscription == "No Data" ? "1" : item.noOfSubscription,
          price: item.price,
          discountPercentage: item.discountPercentage,
          totalPrice: item.totalPrice,
          nameOfInstitution:
            item.nameOfInstitution == "No Data" ? "" : item.nameOfInstitution,
          headOfInstitution:
            item.headOfInstitution == "No Data" ? "" : item.headOfInstitution,
          subscriptionType: item.subscriptionType,
          startDate: item.startDate,
          endDate: item.endDate,
          autoRenewal: item.autoRenewal,
          firstName: item.firstName,
          lastName: item.lastName,
          gender: item.gender,
          email: item.email,
          phoneNumber: item.phoneNumber.toString(),
          address: item.address,
          city: item.city,
          state: item.state,
          postalCode: item.pinCode.toString(),
          productId: allCategoryList.find((book: any) => book.title === item.subscribe)
            ?._id,
        };
      });
      dispatch(subscribeAction.createBulkSubscriptionRequest(finalData));
    } else {
      setUploadErrors(errors);
      toast.error("Please fill all the fields before submitting");
    }
  };

  const downloadSampleData = () => {
    window.open(
      "https://docs.google.com/spreadsheets/d/12iy2ce20TpjMvthhMBy4YG0uq88kG3H5JQza1t2L9V4/edit?gid=769007903#gid=769007903",
    );
  };

  const onCancel = () => {
    setOpenModal(true);
  };
  const handleReset = () => {
    setDataReceived(1);
    setEditingKey("");
    setUploadErrors([]);
    setSubscriptionType("");
    setOrderType("");
    setTotalData(0);
    setShowError(false);
    setOpenModal(false);
    setInitialProductLoad(true);
    setBookList([]);
  };
  
  useEffect(() => {
    if (orderType === "Bulk") {
      const calculatedPrice = Math.round(price * bookCount);
      const totalPrice = Math.round(
        calculatedPrice - (calculatedPrice / 100) * discountPercentage,
      );
      form.setFieldsValue({ price: calculatedPrice, totalPrice });
    }
    if (orderType === "Single") {
      const totalPrice = Math.round(price - (price / 100) * discountPercentage);
      form.setFieldsValue({ price, totalPrice });
    }
  }, [discountPercentage, bookCount, price, orderType]);

  useEffect(() => {
    dispatch(categoryAction.listCategoryRequest("PRODUCT_TYPE"));
    dispatch(productAction.listProductRequest({}));
    dispatch(districtAction.listDistrictRequest(authValues.tenantId))
    return () => {
      setShowError(false);
    };
  }, []);

  useEffect(() => {
    if (listCategoryResponse.isSuccess) {
      const modifyCategory = listCategoryResponse?.list
        ?.filter((item: any) => item.categoryName != "BOOK")
        .map((item: any) => {
          return {
            id: item.id,
            name: item.categoryName,
          };
        });
      setCategoryData(modifyCategory);
      setAllBookList(listCategoryResponse.list);
    }
    if (listProductResponse.isSuccess) {
      if (isInitialProductLoad) {
        const modifyProduct =
          listProductResponse?.list?.length > 0
            ? listProductResponse?.list?.map((item: any) => {
                return {
                  id: item._id,
                  name: item.title,
                  price: item.price,
                };
              })
            : [];
        if (modifyProduct.length > 0) {
          form.setFieldsValue({
            subscribe: modifyProduct[0].name,
          });
          setPrice(modifyProduct[0].price);
          setCurrPrice(modifyProduct[0].price);
        } else {
          form.setFieldsValue({ subscribe: "" });
        }
        setBookList(modifyProduct || []);
      } else {
        setAllCategoryList(listProductResponse?.list || []);
        setInitialProductLoad(true);
      }
      listProductResponse.isSuccess = false;
    }
    
    if (listDistrictResponse.isSuccess) {
      const modifyDistrict = listDistrictResponse.districtList.filter((item:any) => authValues.districtList.some((i:any) => i.districtId.toString() === item._id.toString())).map((item: any) => {
        return {
          id: item._id,
          name: item.districtName,
        };
      });
      setDistrictList(modifyDistrict);
    }
    if (listCreateBulkSubscriptionResponse.isSuccess) {
      setShowError(false);
      setUserData([]);
      setTotalData(0);
      navigate("/subscriptions");
      listCreateBulkSubscriptionResponse.isSuccess = false;
    }

    if (
      listCreateBulkSubscriptionResponse.isError &&
      listCreateBulkSubscriptionResponse?.list &&
      listCreateBulkSubscriptionResponse?.list?.length > 0
    ) {
      const errorReason: any = [];
      const errorResult: [] = listCreateBulkSubscriptionResponse.list.map((item: any) => {
        const category = allCategoryList.find((book: any) => book._id === item.productId);
        errorReason.push(item.reason);
        return {
          district: districtList.find((i: any) => i.id === item.district)?.name,
          subscriptionMode: category?.categoryName,
          testType: item.testType.offline ? "Offline" : "Online",
          subscribe: category?.title,
          type: item.type.single ? "Single" : "Bulk",
          noOfSubscription: item.numberOfSubscription,
          price: item.price,
          nameOfInstitution: item.nameOfInstitution,
          headOfInstitution: item.headOfInstitution,
          subscriptionType: item.subscriptionType,
          startDate: item.startDate,
          endDate: item.endDate,
          autoRenewal: item.autoRenewal ? "Yes" : "No",
          firstName: item.firstName,
          lastName: item.lastName,
          gender: item.gender,
          email: item.email,
          phoneNumber: item.phoneNumber,
          address: item.address,
          city: item.city,
          state: item.state,
          pinCode: item.postalCode,
        };
      });
      DataProcessor.populateTheData(
        errorResult as [],
        {
          allCategoryList,
          authValues,
          convertExcelDate,
          dayjs,
        },
        {
          setSubscriptionType,
          setOrderType,
          setUserData,
          setTotalData,
          setPrice,
          setBookCount,
          setDiscountPercentage,
        },
      );

      if (errorReason.length > 0) {
        setShowError(true);
        setUploadErrors(errorReason);
      }
      listCreateBulkSubscriptionResponse.isError = false;
    }
  }, [
    listCategoryResponse,
    listProductResponse,
    listCreateBulkSubscriptionResponse,
    listDistrictResponse,
  ]);

  return (
    <>
      <Modal
        open={openModal}
        footer={
          <Flex justify="center" gap={10}>
            <Button key="ok" type="primary" onClick={handleReset}>
              OK
            </Button>
            <Button key="cancel" type="default" onClick={() => setOpenModal(false)}>
              CANCEL
            </Button>
          </Flex>
        }
        centered
        closable={false}
      >
        <Flex align="center" gap={10}>
          <InfoCircleOutlined style={{ fontSize: 24, color: "red" }} />
          <p>Are you sure you want to reset? By clicking OK, the table will be reset.</p>
        </Flex>
      </Modal>

      <div className="list-page Bulk-subscription">
        <BackButton callback={() => navigate("/subscriptions")} />
        <div className="top-container" style={{ display: "flex" }}>
          <div className="search-wrapper">
            <Flex gap={20}>
              <h2>{totalData ? totalData : 0} Total</h2>
              <Button onClick={downloadSampleData}>
                <DownloadOutlined /> DOWNLOAD THE SAMPLE DATA
              </Button>
            </Flex>
          </div>
          {!dataReceived && (
            <div>
              <Button className="create-State" onClick={onSubmit}>
                SAVE
              </Button>
              <Button className="create-State" onClick={onCancel}>
                RESET
              </Button>
            </div>
          )}
        </div>
        {showError == true ? (
          <div className="errorTable-wrapper">
            <div className="close-icon" onClick={() => setShowError(false)}>
              <CloseOutlined />
            </div>
            <p>Errors while uploading </p>
            <ol>
              {uploadErrors.map((item: any, index: number) => (
                <li key={index}>{item}</li>
              ))}
            </ol>
          </div>
        ) : null}
        <Flex
          justify="center"
          align={`${!dataReceived ? "" : "center"}`}
          style={{
            minHeight: "60vh",
            overflow: "auto",
            marginTop: showError ? "20px" : "0",
          }}
        >
          {dataReceived ? (
            <Dragger {...draggerProps}>
              <p className="ant-upload-drag-icon">
                <InboxOutlined
                  style={{
                    color: "#c75b73e6",
                    fontSize: "36px",
                  }}
                />
              </p>
              <p className="ant-upload-text">Click or drag file to this area to upload</p>
              <p className="ant-upload-hint">
                Support for a single or bulk upload. Kindly download the sample records to
                upload the data.
              </p>
            </Dragger>
          ) : (
            <Form
              form={form}
              style={{
                width: "100%",
              }}
            >
              <Table
                dataSource={userData}
                components={{
                  body: {
                    cell: EditableCell,
                  },
                }}
                scroll={{ x: "max-content" }}
                tableLayout="fixed"
                className="custom-table"
                columns={mergedColumns}
                pagination={{
                  defaultPageSize: 6,
                  showSizeChanger: false,
                  pageSizeOptions: [],
                }}
              ></Table>
            </Form>
          )}
        </Flex>
      </div>
    </>
  );
};
export default CreateBulkSubscription;
