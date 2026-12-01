import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Modal, Button, Input,  InputRef, TableColumnType, Space, Flex, Dropdown, Select, Form, Radio } from "antd";
import { IoTrashOutline } from "react-icons/io5";
import { FaEdit, FaFilter } from "react-icons/fa";
import { useSelector, useDispatch } from 'react-redux';
import { createDate, GenerateOptimizedPdf, generateSubscriberLabel, GenerateXLS } from '../../services/helper';
import { subscribeAction } from '../../actions/subscribeAction';
import { FilterDropdownProps } from 'antd/es/table/interface';
import { access, role } from '../../actions/constants/common';
import { AiOutlineEye } from "react-icons/ai";
import { BsFiletypeXls } from "react-icons/bs";
import { MdOutlinePictureAsPdf, MdReportGmailerrorred } from "react-icons/md";
import { IoPrint } from "react-icons/io5";
import { Tooltip } from 'antd';
import { DownOutlined, PlusOutlined, MinusOutlined, CheckOutlined, CloseCircleOutlined, ExclamationCircleOutlined, UserOutlined, TeamOutlined } from '@ant-design/icons';
import { subscriberConstants,subscriptionConstants } from '../../actions/constants/commonConstant';
import { hasAccess } from '../../components/permissionRoute';
import { DashboardSubscriptionTable } from '../../components/dashboardTable';
import { SubscriptionDataType } from '../../types/subscriptionTypes';
import { getColumnSearchProps } from '../../components/columnSearch';
import { formatPrice, formatDiscount } from '../../components/formatPrice';
import TextArea from 'antd/es/input/TextArea';
import { categoryAction } from '../../actions/categoryAction';
import { productAction } from '../../actions/productAction';

interface ComplaintData {
    id: string | undefined ;
    complaint: string;
    complaintStatus: string;
    adminRemarks: string;
    extendedMonths: number; 
    extendedDate: string; 
    originalEndDate?: string; 
}
type DataIndex = keyof SubscriptionDataType;

const SubscriptionList = () => {
    //constants
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const path = window.location.pathname;
    const authData = sessionStorage.getItem('AUTHDATA');
    const authValues = authData ? JSON.parse(authData) : '';
    const date = new Date();
    const issueDate = date.toLocaleString('en-US', { month: 'short', year: 'numeric' });
    const menuItems = [
        { key: "single", label: "Single" },
        { key: "bulk", label: "Bulk" }
    ];
    
    //api calls
    const subscribeList = useSelector((state: any) => state.listSubscribeReducer);
    const generateSubscribeList = useSelector((state: any) => state.listGenerateSubscribeReducer);
    const deleteSubscription = useSelector((state: any) => state.deleteSubscription);
    const updateSubscriptionStatus = useSelector((state: any) => state.updateSubscriptionStatus);
    const updateSubscriptionComplain = useSelector((state: any) => state.updateSubscriptionComplain);
    const categoryListResponse = useSelector((state: any) => state.listCategoryReducer);
    const productListResponse = useSelector((list: any) => list.listProductReducer);
    //useStates
    const [subscriptions, setSubscribeState] = useState<SubscriptionDataType[]>([])
    const [selectedRowKey, setSelectedRowKey] = useState<[string] | []>([]);
    const [searchTerms, setSearchTerms] = useState<Record<string, string | undefined>>({});
    const [currentPage, setCurrentPage] = useState(1);
    const [searchedColumn, setSearchedColumn] = useState('');
    const [totalData, setTotalData] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [remarks, setRemarks] = useState("");
    const [remarksError, setRemarksError] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState("");
    const [generateType, setGenerateType] = useState<string>("");
    const [determineStatus, setDetermineStatus] = useState<string>("");
    const [buttonType,setButtonType]=useState<string>("");
    const [complaint,setComplaint] = useState<ComplaintData>({
        id: "",
        complaint: "",
        complaintStatus: "",
        adminRemarks: "",
        extendedMonths: 0,
        extendedDate: "",
        originalEndDate: ""
    });
    const [categoryList,setCategoryList] = useState()
    const [productList, setProductList] = useState([])
    const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined)
    const [selectedProduct, setSelectedProduct] = useState<string | undefined>(undefined)
    const [selectionType, setSelectionType] = useState<string>('single')
    const [isPrintOptionsOpen, setIsPrintOptionsOpen] = useState(false)
    //useRef
    const inputRef = useRef<InputRef>(null);

    const user = {
        page: currentPage,
        limit: "5",
    }

    const [pageSize, setPageSize] = useState<number>(Number(user.limit)); 

    //useEffects
    useEffect(() => {
        if (!authData) {
            navigate('/');
        }
    }, [navigate, authData]);
    useEffect(() => {
        if (authData){
            dispatch(subscribeAction.getSubscribeRequest(user));
            dispatch(categoryAction.listCategoryRequest("PRODUCT_TYPE"));
        }
        if (path === "/subscriptions") {
            const keysToRemove = [
                subscriptionConstants.createState,
                subscriptionConstants.formState,
                subscriptionConstants.editViewState,
                subscriptionConstants.SubscriptionDataState,
                subscriberConstants.subscriberDataState,
                subscriberConstants.editViewState,
                subscriberConstants.createState,
            ];
            keysToRemove.forEach((key) => sessionStorage.removeItem(key));
        }
    }, []);

    useEffect(() => {
        if (deleteSubscription && deleteSubscription.isSuccess) {
            setTimeout(() => {
                window.location.reload();
            }, 2000);
        }
    }, [deleteSubscription.isSuccess]);

    useEffect(() => {
        if (updateSubscriptionStatus && updateSubscriptionStatus.isSuccess) {
            dispatch(subscribeAction.getSubscribeRequest(user));
            setDetermineStatus("")
            setSelectedRowKey([]);
            setRemarks('');
        }
        if (updateSubscriptionComplain && updateSubscriptionComplain.isSuccess) {
            dispatch(subscribeAction.getSubscribeRequest(user));
            resetComplaintData();
            setSelectedRowKey([]);
        }
    }, [updateSubscriptionStatus.isSuccess,updateSubscriptionComplain.isSuccess]);

    useEffect(() => {
        if (subscribeList.isSuccess) {
            const state = subscribeList.list.subscriptionList;
            setTotalData(subscribeList.list.subscriptionCount);
            const data = state.map((item: any) => ({
                _id: item?._id,
                subUniqueId: item.subUniqueId,
                subscriberName: item.subscriberData ? `${item.subscriberData.firstName || ''} ${item.subscriberData.lastName || ''}` : '',
                email: item.subscriberData ? item.subscriberData.email : '',
                subscriptionType: item.product?.title || '',
                testType: item.testType || '',
                startDate: createDate(item.startDate),
                endDate: createDate(item.endDate),
                subscriptionStatus: item.subscriptionStatus || '',
                numberOfSubscription: item.numberOfSubscription || 0,
                autoRenewal: item.autoRenewal || false,
                price: item.price || '',
                discountPercentage: item.discountPercentage || '',
                totalPrice: item.totalPrice || '',
                status: item.status || '',
                district: item.district.districtName || '',
                state: item.state.stateName || '',
                category: item.category.categoryName || '',
                complaint:item.complaint || "",
                originalEndDate: item.endDate || "",
                adminRemarks: item.adminRemarks || "",
                complaintStatus: item.complaintStatus || "",
                extendedDate: item.extendedDate ? createDate(item.extendedDate) : "",
            }));
            setSubscribeState(data);
        }
    }, [subscribeList.isSuccess])  

    useEffect(() => {
        if (generateSubscribeList.isSuccess && generateSubscribeList.isListLoaded) {
            if (generateType === "xls") {
                const transformedData = generateSubscribeList.list.subscriptionList.map((item: any) => ({
                    "Subscription Id": item.subUniqueId|| "N/A",
                    "Subscriber": item.subscriberData?.firstName + " " + item.subscriberData?.lastName || "N/A",
                    "Email": item.subscriberData?.email || "N/A",
                    "Subscription": item.product?.title || "N/A",
                    "Subscription Type": item.subscriptionType || "N/A",
                    "Subscription Status": item.subscriptionStatus || "N/A",
                    "Status": item.status || "N/A",
                    "Number of Subscription": item.numberOfSubscription || "N/A",
                    "Type": item.numberOfSubscription > 1 ? "Bulk" : "Single",
                    "Price": formatPrice(item.price) || "N/A",
                    "Discount Percentage": formatDiscount(item.discountPercentage) || "N/A",
                    "Total Price": formatPrice(item.totalPrice) || "N/A",
                    "District": item.district?.districtName || "N/A",
                    "State": item.state?.stateName || "N/A",
                    "Start Date": item.startDate ? formatDate(item.startDate) : "N/A",
                    "Expire Date": item.endDate ? formatDate(item.endDate) : "N/A",
                    
                }));
                GenerateXLS(transformedData,"subscriptions");
            } else if (generateType === "subscriberLabel") {
                
                const transformedData = generateSubscribeList.list.subscriptionList.map((item: any) => ({
                    "Subscription Id": item.subUniqueId|| "N/A",
                    "Order Number": " ",
                    "Subscriber": `${item.subscriberData?.firstName + " " + item.subscriberData?.lastName}` || "N/A",
                    "Product Name": `${item?.product?.title}` || "N/A",
                    "Issue Date": `${issueDate}` || "N/A",
                    "Address": `${item.subscriberData?.address + "," + item.subscriberData?.city + "," }` || "N/A",
                    "State": `${item.state?.stateName} - ${item.subscriberData?.postalCode}` || "N/A",
                    "Contact": `${item.subscriberData?.phoneNumber}`,
                    "Number of Copies": `${item.numberOfSubscription}` || "N/A",
                }));
                generateSubscriberLabel(transformedData);
            }
            else {
                const transformedData = generateSubscribeList.list.subscriptionList.map((item: any) => ({
                    "Subscription Id": item.subUniqueId || "N/A",
                    "Subscriber": `${item.subscriberData?.firstName + " " + item.subscriberData?.lastName} (${item.subscriberData?.email})` || "N/A",
                    "Subscription": `${item.product?.title} (${item.subscriptionType})` || "N/A",
                    "Subscription Status": item.subscriptionStatus || "N/A",
                    "Status": item.status || "N/A",
                    "Number of Subscription": item.numberOfSubscription || "N/A",
                    "Type": item.numberOfSubscription > 1 ? "Bulk" : "Single",
                    "Price": formatPrice(item.price) || "N/A",
                    "Discount Percentage": formatDiscount(item.discountPercentage) || "0",
                    "Total Price": formatPrice(item.totalPrice) || formatPrice(item.price) ||"N/A",
                    "District": item.district?.districtName || "N/A",
                    "State": item.state?.stateName || "N/A",
                    "Start Date": item.startDate ? formatDate(item.startDate) : "N/A",
                    "Expire Date": item.endDate ? formatDate(item.endDate) : "N/A",
                }));
                GenerateOptimizedPdf(transformedData, `Subscription List`,{customFilename:"Subscription List",customColumnWidths:[60, 60, 60, 50, 40, 60, 30, 30, 50, 30,60,60,60,60]});
            }
            generateSubscribeList.isListLoaded = false
        }

    }, [generateSubscribeList.isSuccess,generateSubscribeList]);

    useEffect(() => {
        if (categoryListResponse.isSuccess && categoryListResponse.list) {
            const newCategoryList = categoryListResponse.list.map((item: any) => ({
                label: item.categoryName,
                value: item.id,
            }));
            setCategoryList(newCategoryList);
        }
    }, [categoryListResponse]);

    useEffect(() => {
        if(productListResponse.isSuccess && productListResponse.list){
            const newProductList = productListResponse.list.map((item: any) => ({
                label: item.title || item.productName || item.name,
                value: item._id || item.id
            }));
            setProductList(newProductList);
        }
    },[productListResponse])

    const showModal = (button:string,record:SubscriptionDataType | null) => {
        setButtonType(button);
        setIsModalOpen(true);
        const endDate = record ? record.endDate : "";
        setComplaint(prev => ({
            ...prev,
            id: record?._id,
            complaint: record?.complaint || "",
            extendedDate: endDate,
            originalEndDate: endDate,
            extendedMonths: 0,
            adminRemarks: record?.adminRemarks || ""
        }));
    };

    const handleSave = () => {
        const isDistrictAdmin = authValues.role === role.districtAdmin;
        const isStateAdmin = authValues.role === role.stateAdmin;
        if (buttonType === "onHold") {
            if (!remarks.trim()) {
                setRemarksError(true);
                return;
            }
            setRemarksError(false);
            const data = {
                subscriptionId: selectedRowKey,
                remarks: remarks.trim(),
                subscriptionStatus: "OnHold"
            };
            dispatch(subscribeAction.updateSubscriptionRequest(data));
            setRemarks("");
            setSelectedRowKey([]);
            setIsModalOpen(false);
            return;
        }
        if (buttonType === "Complaint") {
            if (isDistrictAdmin) {
                if (!complaint.complaint || !complaint.complaint.trim()) {
                    return;
                }
                dispatch(subscribeAction.updateSubscriptionComplain({
                    id: complaint.id,
                    complaint: complaint.complaint.trim(),
                    complaintStatus: "Raised"
                }));
            }
            if (isStateAdmin) {
                const [day, month, year] = complaint?.extendedDate?.split("-") || ["", "", ""];
                const isoDate = `${year}-${month}-${day}`;
                dispatch(subscribeAction.updateSubscriptionComplain({
                    id: complaint.id,
                    complaintStatus: "Resolved",
                    extendedDate: isoDate || "",
                    adminRemarks: complaint.adminRemarks?.trim() || ""
                }));
            }
            setIsModalOpen(false);
            return;
        }
        setIsModalOpen(false);
    };

    const parseDateString = (dateStr: string) => {
        if(!dateStr) return new Date();
        const direct = new Date(dateStr);
        if(!isNaN(direct.getTime())) return direct;
        const parts = dateStr.split(/[-/]/);
        if(parts.length === 3) {
            const [dd, mm, yyyy] = parts;
            const parsed = new Date(Number(yyyy), Number(mm)-1, Number(dd));
            if(!isNaN(parsed.getTime())) return parsed;
        }
        return new Date();
    };

    const computeextendedDate = (monthsAhead: number, baseDateStr?: string) => {
        const base = parseDateString(baseDateStr || complaint.originalEndDate || complaint.extendedDate || "");
        const calcDate = new Date(base.getTime());
        calcDate.setMonth(calcDate.getMonth() + monthsAhead);
        const yyyy = calcDate.getFullYear();
        const mm = String(calcDate.getMonth() + 1).padStart(2,'0');
        const dd = String(calcDate.getDate()).padStart(2,'0');
        return `${dd}-${mm}-${yyyy}`; // dd-mm-yyyy format
    };

    const handleAddMonth = () => {
        setComplaint(prev => {
            const current = prev as ComplaintData;
            const newExtendedMonths = (current.extendedMonths || 0) + 1;
            const extendedDate = computeextendedDate(newExtendedMonths, current.originalEndDate);
            return { ...current, extendedMonths: newExtendedMonths, extendedDate };
        });
    };

    const handleSubtractMonth = () => {
        setComplaint(prev => {
            const current = prev as ComplaintData;
            const newExtendedMonths = Math.max((current.extendedMonths || 0) - 1, 0);
            const extendedDate = newExtendedMonths === 0 
                ? (current.originalEndDate || "")
                : computeextendedDate(newExtendedMonths, current.originalEndDate);
            return { ...current, extendedMonths: newExtendedMonths, extendedDate };
        });
    };
    const resetComplaintData = () => {
      setComplaint({
        id: "",
        complaint: "",
        complaintStatus: "",
        adminRemarks: "",
        extendedMonths: 0,
        extendedDate: "",
        originalEndDate: "",
      });

    };

    const handleCancel = () => {
        setIsModalOpen(false);
        setRemarks('');
        setRemarksError(false);
        setSelectedRowKey([])
        setDetermineStatus("");
        resetComplaintData()
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setRemarks(e.target.value);
        if (e.target.value.trim()) {
            setRemarksError(false);
        }
    };

    const handleColumnSearch = (
        selectedKeys: string[],
        confirm: FilterDropdownProps['confirm'],
        dataIndex: DataIndex
    ) => {
        confirm();
        const columnSearchText = selectedKeys[0];
        const updatedSearchTerms = { ...searchTerms, [dataIndex]: columnSearchText };
        setSearchTerms(updatedSearchTerms);
        setSearchedColumn(dataIndex);
        const searchPayload = {
            ...user, ...updatedSearchTerms
        };
        dispatch(subscribeAction.getSubscribeRequest(searchPayload));
    };

    const handleReset = (clearFilters: () => void, dataIndex: DataIndex) => {
        clearFilters();
        const updatedSearchTerms = { ...searchTerms };
        delete updatedSearchTerms[dataIndex];
        setSearchTerms(updatedSearchTerms);
        dispatch(subscribeAction.getSubscribeRequest({ ...user, ...updatedSearchTerms }));
    };

    const handleCheckboxChange = (record: SubscriptionDataType) => {
        if (selectedRowKey.find((item) => item === record._id)) {
            setSelectedRowKey((prevKeys) => (prevKeys.filter((item) => item !== record._id) as [string] | []));
            if(selectedRowKey.length===1) {
                setDetermineStatus("");
            }
        } else {
            setSelectedStatus(record.subscriptionStatus)
            if(selectedRowKey.length === 0) {
                setDetermineStatus(record.subscriptionStatus);
            }
            setSelectedRowKey(prevKeys => [...prevKeys, record._id] as [string] | []);
        }
    };
    
    const handleOnPageChange = (page: number, pageSize?: number) => {
        setCurrentPage(page);
        if (pageSize) {
            setPageSize(pageSize); 
        }
        dispatch(subscribeAction.getSubscribeRequest({ 
            ...user, 
            page, 
            limit: pageSize ?? pageSize, 
            ...searchTerms 
        }));
    };
    
    const handleCreateState = ({ key }: { key: string }) => {
        if (key === 'single') {
            navigate("createSubscription", { state: { isCreate: true } });
        } else if(key === 'bulk') {
            navigate("createBulkSubscription");
        }else{
            navigate("createSubscription", { state: { isCreate: true } });
        }
        
    };

    const handleEditOnClick = (e: any) => {
        navigate("editSubscription", { state: { _id: e, isEdit: true } });
    }

    const handleViewOnClick = (e: any) => {
        navigate("viewSubscription", { state: { _id: e, isView: true } });
    }

    const handleOnDelete = (key: any) => {
        dispatch(subscribeAction.deleteSubscriptionRequest(key))
    }

    const handleOnApprove = (key: any) => {
        const data = {
            "subscriptionId": key,
            "subscriptionStatus": "Approved"
        };
        dispatch(subscribeAction.updateSubscriptionRequest(data));
        setSelectedRowKey([])
    };

    const handlePrintLabel = (e: any) => {
        setGenerateType("subscriberLabel");
        const dispatchData:{
            page: number;
            limit: number;
            isLabelled: boolean;
            subscriptionStatus: string;
            status: string;
            isBulk?: boolean;
            categoryId?: string;
            productId?: string;
        } = {
            page: 1,
            limit: 1,
            isLabelled: true,
            subscriptionStatus: "Approved",
            status: "Active",
        }
        if(selectionType==="bulk"){
            dispatchData.isBulk = true;
        }else if(selectionType==="single"){
            dispatchData.isBulk = false;
        }else if(selectionType==="all" && dispatchData.hasOwnProperty('isBulk')){
            delete dispatchData.isBulk;
        }

        if(selectedCategory){
            dispatchData.categoryId  = selectedCategory;
        }
        if(selectedProduct){
            dispatchData.productId  = selectedProduct;
        }
        dispatch(
          subscribeAction.getGenerateSubscribeRequest(dispatchData)
        );
    }

    const formatDate = (date: string): string => {
        const d = new Date(date);
        return `${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}`;
    }

    const generateTable = (type: any) => {
        setGenerateType(type)
        const searchPayload = { page: 1, limit: subscribeList.list.subscriptionCount, ...searchTerms };
        dispatch(subscribeAction.getGenerateSubscribeRequest(searchPayload));
    };

    const columnsSearch = (dataIndex: DataIndex): TableColumnType<SubscriptionDataType> => {
        return getColumnSearchProps(
          dataIndex,
          searchedColumn,
          searchTerms,
          handleColumnSearch,
          handleReset,
        ) as TableColumnType<SubscriptionDataType>;
    };

    const listComplaints = (status: string) => {
        const payload: any = { page: 1, limit: user.limit };
        if (status!=''){
            payload.complaintStatus = status;
            setSearchTerms({...searchTerms, complaintStatus: status});
        }else{
            const updatedSearchTerms = { ...searchTerms };
            delete updatedSearchTerms['complaintStatus'];
            setSearchTerms(updatedSearchTerms);
        }
        dispatch(subscribeAction.getSubscribeRequest(payload));
    };    

    const onCategorySelect = (id: string) => {
        setSelectedCategory(id);
        setSelectedProduct(undefined);
        setProductList([]);
        dispatch(productAction.listProductRequest(id));
    }

    const onProductSelect = (id: string) => {
        setSelectedProduct(id);
    }

    return (
        <div className='list-page'>
            <Modal
                title={buttonType=="onHold"?"Remarks":"Complaint"}
                open={isModalOpen}
                onOk={handleSave}
                onCancel={handleCancel}
                afterOpenChange={(open) => {
                    if (open) {
                      inputRef.current?.focus();
                    }
                }}
                centered
            >
                {buttonType=="onHold"&& <Input
                    placeholder="Enter your remarks"
                    value={remarks}
                    onChange={handleInputChange}
                    onPressEnter={handleSave}
                    ref={inputRef}
                />}
                {remarksError && <p> Please Provide Remarks </p>}

                {buttonType=="Complaint" &&
                    <Form layout="vertical">
                        <Form.Item label="Complaint Status" required={authValues.role !== role.stateAdmin}>
                            <TextArea 
                                placeholder="Complaint" 
                                disabled={authValues.role === role.stateAdmin}
                                onChange={(e) => setComplaint((prev) => ({ ...prev, complaint: e.target.value }))}
                                autoSize={{ minRows: 3, maxRows: 5 }}
                                value={complaint.complaint}
                                onPressEnter={authValues.role === role.districtAdmin || 
                                            authValues.role === role.districtMember ? handleSave : undefined}
                            />
                        </Form.Item>
                        {hasAccess(authValues,[role.stateAdmin,role.superAdmin],access.EDIT) && (
                            <>
                                <Form.Item label="Extend Date">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div style={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            border: '1px solid #d9d9d9', 
                                            borderRadius: 4, 
                                            padding: '4px 8px', 
                                            minWidth: 120, 
                                            justifyContent: 'space-between', 
                                            gap: 12 
                                        }}>
                                            <MinusOutlined 
                                                style={{ 
                                                    cursor: complaint.extendedMonths > 0 ? 'pointer' : 'not-allowed', 
                                                    color: complaint.extendedMonths > 0 ? '#000' : '#bbb' 
                                                }} 
                                                onClick={complaint.extendedMonths > 0 ? handleSubtractMonth : undefined} 
                                            />
                                            <span style={{ fontWeight: 500, width: 24, textAlign: 'center' }}>
                                                {complaint.extendedMonths}
                                            </span>
                                            <PlusOutlined 
                                                style={{ cursor: 'pointer' }} 
                                                onClick={handleAddMonth} 
                                            />
                                        </div>
                                        <Input 
                                            style={{ width: 170 }} 
                                            readOnly 
                                            value={complaint.extendedDate} 
                                            placeholder="DD-MM-YYYY" 
                                        />
                                    </div>
                                    <div style={{ marginTop: 4, fontSize: 12, color: '#888' }}>
                                        Click + to add months; date auto-calculates from Expire date.
                                    </div>
                                </Form.Item>
                            </>
                        )}
                        {((hasAccess(authValues,[role.districtAdmin,role.districtMember],access.EDIT) && complaint.adminRemarks) ||
                          hasAccess(authValues,[role.stateAdmin,role.superAdmin],access.EDIT)) && (
                            <Form.Item label="Admin Note" required={authValues.role !== role.stateAdmin}>
                                <TextArea 
                                    placeholder="Admin Note" 
                                    onChange={(e) => setComplaint((prev) => ({ ...prev, adminRemarks: e.target.value }))}
                                    autoSize={{ minRows: 3, maxRows: 5 }}
                                    value={complaint.adminRemarks}
                                    disabled={authValues.role !== role.stateAdmin}
                                    onPressEnter={authValues.role === role.stateAdmin || 
                                            authValues.role === role.stateMember ? handleSave : undefined}
                                />
                            </Form.Item>
                        )}
                    </Form>
                }

            </Modal>
            <div className='top-container' >
                <div className='search-wrapper'>
                    <div>
                        <h2>{totalData ? totalData : 0} Total</h2>
                    </div>
                </div>
                <div className='icon-container'>
                    <Tooltip title='Generate excel'><span><BsFiletypeXls className="react-icon" cursor='pointer' size={25} onClick={() => generateTable("xls")} /></span></Tooltip>
                    <Tooltip title='Generate pdf'><span><MdOutlinePictureAsPdf className="react-icon" size={25} cursor='pointer' onClick={() => generateTable("pdf")} /></span></Tooltip>
                        {hasAccess(authValues,[role.stateAdmin,role.stateMember],access.VIEW) && (
                            <Dropdown 
                                open={isPrintOptionsOpen}
                                onOpenChange={setIsPrintOptionsOpen}
                                trigger={['click']}
                                placement="bottomRight"
                                dropdownRender={() => (
                                    <div style={{
                                        backgroundColor: '#fff',
                                        borderRadius: '8px',
                                        boxShadow: '0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12)',
                                        border: '1px solid #d9d9d9',
                                        padding: '16px',
                                        minWidth: '320px'
                                    }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', fontSize: '13px' }}>
                                                    Select Category:
                                                </label>
                                                <Select
                                                    placeholder="Select Category"
                                                    style={{ width: '100%' }}
                                                    value={selectedCategory}
                                                    onChange={onCategorySelect}
                                                    allowClear
                                                    options={categoryList}
                                                    size="small"
                                                />
                                            </div>
                                            
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', fontSize: '13px' }}>
                                                    Select Product:
                                                </label>
                                                <Select
                                                    placeholder="Select Product"
                                                    style={{ width: '100%' }}
                                                    value={selectedProduct}
                                                    onChange={onProductSelect}
                                                    allowClear
                                                    options={productList}
                                                    size="small"
                                                />
                                            </div>
                                            
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', fontSize: '13px' }}>
                                                    Print Type:
                                                </label>
                                                <Radio.Group 
                                                    value={selectionType} 
                                                    onChange={(e) => setSelectionType(e.target.value)}
                                                    style={{ display: 'flex', gap: '12px' }}
                                                    size="small"
                                                >
                                                    <Radio value="single">
                                                        <UserOutlined style={{color:'#1677ff', marginRight: '4px'}} />
                                                        Single
                                                    </Radio>
                                                    <Radio value="bulk">
                                                        <TeamOutlined style={{color:'#722ed1', marginRight: '4px'}} />
                                                        Bulk
                                                    </Radio>
                                                    <Radio value="all">
                                                        <CheckOutlined style={{color:'#52c41a', marginRight: '4px'}} />
                                                        All
                                                    </Radio>
                                                </Radio.Group>
                                            </div>
                                            
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '8px' }}>
                                                <Button 
                                                    size="small" 
                                                    onClick={() => setIsPrintOptionsOpen(false)}
                                                >
                                                    Cancel
                                                </Button>
                                                <Button 
                                                    size="small"
                                                    type="primary" 
                                                    onClick={() => {
                                                        handlePrintLabel(selectionType);
                                                        setIsPrintOptionsOpen(false);
                                                    }}
                                                >
                                                    <IoPrint size={12} style={{ marginRight: '4px' }} />
                                                    Print
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            >
                                <Button 
                                    className="print-label-btn" 
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        padding: '4px 12px',
                                        height: '32px',
                                        borderRadius: '6px',
                                        border: '1px solid #d9d9d9',
                                        backgroundColor: '#fff',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <IoPrint size={16} color="#ffffffff" />
                                    <span style={{ fontSize: '14px', color: '#fffdfdff' }}>Print</span>
                                    <DownOutlined style={{ fontSize: '12px', color: '#ffffffff' }} />
                                </Button>
                            </Dropdown>
                        )}
                    {hasAccess(authValues,[role.districtAdmin],access.CREATE) ? (
                            <Dropdown menu={{ items: menuItems, onClick: handleCreateState }} trigger={['click']}>
                                <Button className="create-State">Add New Subscription <DownOutlined /></Button>
                            </Dropdown>
                    ) : 
                    hasAccess(authValues,[],access.CREATE) &&
                        (
                            <Button className='create-State' onClick={()=>handleCreateState({ key: "single" })}>
                                Add New Subscription
                            </Button> 
                    )}
                </div>

            </div>
            <div className='table-wrapper'>   
                {selectedRowKey.length > 0 && (
                    <div className="icon-wrapper">
                        <div className='selected-row'>
                            {hasAccess(authValues,[],access.EDIT) && selectedRowKey.length==1 &&
                                <Tooltip title="Edit">
                                    <FaEdit 
                                        className='edit-icon' 
                                        onClick={() => handleEditOnClick(selectedRowKey[0])} />
                                </Tooltip>} 
                            {hasAccess(authValues,[],access.VIEW) && selectedRowKey.length==1 &&
                                <Tooltip title="View">
                                    <AiOutlineEye 
                                        className='view-icon' 
                                        onClick={() => handleViewOnClick(selectedRowKey[0])} />
                                </Tooltip>}
                            {hasAccess(authValues,[role.districtAdmin],access.EDIT) && selectedRowKey.length==1 &&(
                                <Tooltip title="Complaint">
                                    <MdReportGmailerrorred  
                                        className='complaint-icon' 
                                        onClick={() => showModal("Complaint",subscriptions.find(sub => sub._id === selectedRowKey[0]) || null)} />
                                </Tooltip>
                            )}                         
                        </div>
                        <Flex align='center'>
                            {hasAccess(authValues,[],access.APPROVE) && (
                                <div>
                                    {(selectedStatus !== "Approved") && (
                                        <Button className='create-State custom-btn' onClick={() => handleOnApprove(selectedRowKey)}>Approve</Button>
                                    )}
                                    {(selectedStatus === "New") && (
                                        <Button className='create-State custom-btn' onClick={() => showModal("onHold",null)}>OnHold</Button>
                                    )}
                                </div>
                            )}
                            {hasAccess(authValues,[],access.DELETE) && selectedRowKey.length==1 &&<Tooltip title="Delete"> <IoTrashOutline className="delete-icon" onClick={() => handleOnDelete(selectedRowKey[0])} /></Tooltip>}
                        </Flex>
                    </div>
                )}
            <DashboardSubscriptionTable 
                tableType="SubscriptionTable"
                subscribeCount={totalData}
                chooseSubscriptionStatus={subscriptions}
                currentPage={currentPage}
                pageSize={pageSize}
                authValues={authValues}
                handleOnPageChange={handleOnPageChange}
                optional={{
                    handleCheckboxChange,
                    columnsSearch,
                    selectedRowKey,
                    determineStatus,
                    showModal,
                    listComplaints
                }}
            />
            </div>
        </div>
    );
};

export default SubscriptionList;