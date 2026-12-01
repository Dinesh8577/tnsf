import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { subscribeAction } from "../actions/subscribeAction";
import { districtAction } from "../actions/districtAction";
import HighchartsReact from "highcharts-react-official";
import Highcharts, { Options } from "highcharts";
import {  Empty, Select, Spin, Tooltip } from "antd";
import { LoadingOutlined } from "@ant-design/icons";
import { createDate, GenerateOptimizedPdf, GenerateXLS } from "../services/helper";
import UnderDevelopment from "../components/underDevelopment";
import { role } from "../actions/constants/common";
import getDynamicSubscriptionChartOptions from "../components/dashboardChart";
import { thulirAction } from "../actions/thulirAction";
import { DashboardSubscriptionTable, DashboardThulirMemberTable} from "../components/dashboardTable";
import BackButton from "../components/backButton";
import { MdOutlinePictureAsPdf } from "react-icons/md";
import { BsFiletypeXls } from "react-icons/bs";
import { membershipActions } from "../actions/membershipAction";
import { formatPrice, formatDiscount } from "../components/formatPrice";


interface ChartOptions {
    chart1: boolean;
    chart2: boolean;
    chart3: boolean;
    chart4: boolean;
    dropdown1?: boolean;
    dropdown2?: boolean;
    dropdown3?: boolean;
    dropdown4?: boolean;
}

const Dashboard = () => {

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const authData = useMemo(() => JSON.parse(sessionStorage.getItem('AUTHDATA') || ''), []);
    const { districtId, tenantId } = authData;
    const [subscriptionStatus, setSubscriptionStatus] = useState<any>([]);
    const [subscriptionStatusDetails, setSubscriptionStatusDetails] = useState<any>([]);
    const [selectedSubscriptionStatusData, setChooseSubscriptionStatus] = useState<any>([]);
    const [showTable, setShowTable] = useState<any>(false);
    const [title, setTitle] = useState<any>('');
    const [currentPage, setCurrentPage] = useState(1);
    const [subscribeCount, setSubscriberCount] = useState(0)
    const [districtList, setListDistrict] = useState<any>([]);

    const [subscriptionActiveCount, setSubscriptionActiveCount] = useState<any>([]);
    const [subscriptionUpcomingExpire, setSubscriptionUpcomingExpire] = useState<any>([]);

    const [subscriptionStatusOptions, setSubscriptionStatusOptions] = useState<any>({});
    const [subscriptionActiveOptions, setSubscriptionActiveOptions] = useState<any>({});
    const [thulirMemberCountOptions, setThulirMemberCountOptions] = useState<any>({});
    
    const [thulirMemberCount, setThulirMemberCount] = useState<any>([]);
    const [thulirMemberDetails, setThulirMemberDetails] = useState<any>([]);
    const [membershipCount, setMemberShipCount ] = useState<any>([]);
    const [usersTopicCount,setUsersTopicCount] = useState([]);

    const [selectedStatusDistrict, setSelectedStatusDistrict] = useState('All');
    const [selectedActiveDistrict, setSelectedActiveDistrict] = useState('All');
    const [selectedThulirMemberDistrict, setSelectedThulirMemberDistrict] = useState('All');
    const [selectedMembershipDistrict, setSelectedMembershipDistrict] = useState('All')
    const [chartViewRestrict, setChartViewRestrict] = useState<ChartOptions>();
    const [selectedAnalyticsDistrict,setAnalyticsDistrict] = useState("All");
    const [selectedType,setSelectedType] = useState({ title: null, selected: false });


    const [initialLoadComplete, setInitialLoadComplete] = useState(false);
    const subscriptionStatusDataRef = useRef<Options | null>(null);
    const subscriptionActiveDataRef = useRef<Options | null>(null);
    const ThulirMemberDataRef = useRef<Options | null>(null);
    const [subscriptionStatusChartTrigger, setSubscriptionStatusChartTrigger] = useState(0);
    const [subscriptionActiveChartTrigger, setSubscriptionActiveChartTrigger] = useState(0); 
    const [ThulirMemberChartTrigger, setThulirMemberChartTrigger] = useState(0);
    const [currentTable, setCurrentTable] = useState<string>('');
   
    const user = {
        page: currentPage,
        limit: 5,
    }
    const tableTypes = useMemo(() => ({
        Subscription: 'Subscription',
        Thulir: 'Thulir'
    }), []);
    const [pageSize, setPageSize] = useState<number>(Number(user.limit)); 

    // filtered Districts
    const filteredDistricts = authData.districtList?.map((item: any) => {
        return item.districtId;
    });
    //District Admin
    const listSubscriptionStatusCountByDistrictResponse = useSelector((state: any) => state.listSubscriptionStatusCountByDistrictReducer);
    const listSubscriptionStatusByDistrictResponse = useSelector((state: any) => state.listSubscriptionStatusByDistrictReducer);
    const listSubscriptionActiveCountResponse = useSelector((state: any) => state.listSubscriptionActiveCountReducer);
    const listSubscriptionUpcomingExpireResponse = useSelector((state: any) => state.listSubscriptionUpcomingExpireReducer);

    //State Admin
    const listSubscriptionStatusCountByStateResponse = useSelector((state: any) => state.listSubscriptionStatusCountByStateReducer);
    const listSubscriptionStatusByStateResponse = useSelector((state: any) => state.listSubscriptionStatusByStateReducer);

    const listThulirMemberCountByStateResponse = useSelector((state: any) => state.getThulirMembersCountByStatus);
    const listThulirMemberDetailsByStateResponse = useSelector((state: any) => state.getThulirMembersDetailsByStatus);

    const listMembershipStatusCountResponse = useSelector((state:any) => state.getMemberShipStatusCountReducer)

    const districtListResponse = useSelector((list: any) => list.listDistrictReducer);
    const userCountsTopicResponse = useSelector((list:any) => list.getSubscriptionUserCountsWithTopic);


    useEffect(() => {
        if (!authData) {
            navigate('/');
        }
    }, [navigate, authData]);


    //filter the data to display in the table
    const formatTableData = (e: any,tableType:string) => {
        if(tableType === tableTypes.Subscription) {   
            const finalData = e.map((recordItem: any) => {
                return {
                    _id: recordItem?._id,
                    subscriberName: recordItem?.subscriberData ? `${recordItem?.subscriberData.firstName || ''} ${recordItem?.subscriberData.lastName || ''}` : '',
                    email: recordItem?.subscriberData ? recordItem?.subscriberData.email : '',
                    subscription: recordItem?.product.title || '',
                    testType: recordItem?.testType || '',
                    startDate: createDate(recordItem?.startDate),
                    endDate: createDate(recordItem?.endDate),
                    subscriptionStatus: recordItem?.subscriptionStatus || '',
                    subUniqueId: recordItem?.subUniqueId || '',
                    autoRenewal: recordItem?.autoRenewal || false,
                    price: recordItem?.price || '',
                    discountPercentage: recordItem?.discountPercentage || 0,
                    totalPrice: recordItem?.totalPrice || 0,
                    status: recordItem?.status || '',
                    district: recordItem?.district?.districtName || '',
                    state: recordItem?.state.stateName || '',
                    category: recordItem?.category?.categoryName || '',
                    numberOfSubscription: recordItem?.numberOfSubscription || 1,
                }
            })
            return finalData;
        }else if(tableType === tableTypes.Thulir) {
            
            const finalData = e.map((recordItem: any) => {
                return{
                    _id: recordItem?._id,
                    uniqueId: recordItem?.uniqueId,
                    email: recordItem?.email,
                    district: recordItem?.district,
                    city: recordItem?.city,
                    schoolName: recordItem?.schoolName,
                    schoolType: recordItem?.schoolType  || 'No Data',
                    homeLocation: recordItem?.homeLocation,
                    homeName: recordItem?.homeName,
                    registrationNumber: recordItem?.registrationNumber,
                    address: recordItem?.address,
                    guideTeacher: recordItem?.guideTeacher,
                    childCoordinatorName: recordItem?.childCoordinatorName,
                    districtCoordinatorName: recordItem?.districtCoordinatorName,
                    isActive: recordItem?.isActive,    
                    paymentStatus: recordItem?.paymentStatus || 'Pending',
                    razorpayPaymentId: recordItem?.razorpayPaymentId || 'No Data',
                    razorpayOrderId: recordItem?.razorpayOrderId || 'No Data',
                    registrationDate: createDate(recordItem?.registrationDate),
                    updatedAt:createDate(recordItem?.updatedAt),
                    updatedBy: recordItem?.updatedBy,
                    
                }
            })
            return finalData;   
        }else if(tableType === "Subscription Analytics") {   
            const finalData = e.map((recordItem: any) => {
                return {
                    _id: recordItem?._id,
                    subscriberName: recordItem?.subscriberData ? `${recordItem?.subscriberData.firstName || ''} ${recordItem?.subscriberData.lastName || ''}` : '',
                    email: recordItem?.subscriberData ? recordItem?.subscriberData.email : '',
                    subscription: recordItem?.product.title || '',
                    testType: recordItem?.testType || '',
                    startDate: createDate(recordItem?.startDate),
                    endDate: createDate(recordItem?.endDate),
                    subscriptionStatus: recordItem?.subscriptionStatus || '',
                    subUniqueId: recordItem?.subUniqueId || '',
                    autoRenewal: recordItem?.autoRenewal || false,
                    price: recordItem?.price || '',
                    discountPercentage: recordItem?.discountPercentage || 0,
                    totalPrice: recordItem?.totalPrice || 0,
                    status: recordItem?.status || '',
                    district: recordItem?.district?.districtName || '',
                    state: recordItem?.state.stateName || '',
                    category: recordItem?.category?.categoryName || '',
                    numberOfSubscription: recordItem?.numberOfSubscription || 1,
                }
            })
            return finalData;
        }
    }
    const fillTableData = (formatTableData: [], tableTitle: string,tableType:string) => {
        if(tableType === tableTypes.Subscription) {
            setChooseSubscriptionStatus(formatTableData);
            setSubscriberCount(formatTableData.length);
            setShowTable(true);
            setTitle(tableTitle);
        }else if(tableType === tableTypes.Thulir) {
            setChooseSubscriptionStatus(formatTableData);
            setSubscriberCount(formatTableData.length);
            setShowTable(true);
            setTitle(tableTitle);
        }else if(tableType === "Member"){
            setChooseSubscriptionStatus(formatTableData);
            setSubscriberCount(formatTableData.length || 0 );
            setShowTable(true);
            setTitle(tableTitle);
        } else if (tableType === "Subscription Analytics") {
            setChooseSubscriptionStatus(formatTableData);
            setSubscriberCount(formatTableData.length);
            setShowTable(true);
            setTitle(tableTitle);
        }
    }
    //get the subscription status by district
    const handleStatusChartClick = useCallback((e: any,tableType:string) => {        
        setCurrentTable(tableType);
        if(tableType === 'Subscription') {
            if (subscriptionStatusDetails.length > 0) {
                subscriptionStatusDetails.map((item: any) => {
                    if (item.subscriptionStatus === e) {
                        const filteredData = formatTableData(item.records,tableType);
                        fillTableData(filteredData, `${e} - Subscription Status`,tableType);
                    }
                })
            }
            if (subscriptionUpcomingExpire.length > 0) {
                subscriptionUpcomingExpire.map((item: any) => {
                    if (item.month === e) {
                        const filteredData = formatTableData(item.subscriptions,tableType);
                        fillTableData(filteredData, `${e} - Months Expiring Subscription`,tableType);
                    }
                })
            }
        }else if (tableType === 'Thulir') {
            let status:any = {
                "New": "New",
                "Active":"Active",
                "Inactive": "InActive"
            }
            if (thulirMemberDetails.length > 0) {
                thulirMemberDetails.map((item: any) => {
                    if (status[item.status] === e) {
                        const filteredData = formatTableData(item.ThulirMembers,tableType);
                        fillTableData(filteredData, `${e} - Thulir Members`, tableType);
                    }
                })
            }

        }else if (tableType === "Member") {
           const selected = districtList.find((item: any) => item._id === selectedMembershipDistrict);
           const query = new URLSearchParams({ type: e });
           
           if (selected?.districtName && selected?.districtName !== "All") {
             query.append("districtName", selected.districtName);
           }
           navigate(`/subscriptions/memberShipList?${query.toString()}`);

        }else if (tableType === "Subscription Analytics"){
            setSelectedType({selected:true,title:e})
        }

    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [subscriptionStatusDetails, subscriptionUpcomingExpire, thulirMemberDetails, districtList, selectedMembershipDistrict, navigate]);

    const handleOnPageChange = (page: number, pageSize?: number) => {
        setCurrentPage(page);
        if (pageSize) {
            setPageSize(pageSize); 
        }
    }
    
    // get the subscription status by district else get the subscription status by state
    const handleDistrictChange = (e: any, type: string) => {
        if (type === 'status') {
            setSelectedStatusDistrict(e.key);
                dispatch(subscribeAction.getSubscriptionStatusCountByDistrictRequest({ districtId: e.key === "All" ? null : e.key}));
                dispatch(subscribeAction.getSubscriptionStatusByDistrictRequest({ districtId: e.key === "All" ? null : e.key }));
        }
        else if( type === 'active') {
            setSelectedActiveDistrict(e.key);            
                dispatch(subscribeAction.getSubscriptionUpcomingExpireRequest({ districtId: e.key === "All" ?null : e.key }, authData.role));
                dispatch(subscribeAction.getSubscriptionActionCountRequest({districtId: e.key === "All" ?null : e.key }, authData.role));
        }
        else if (type === 'count') {
            setSelectedThulirMemberDistrict(e.key);
                dispatch(thulirAction.getThulirMembersCountByStatus({tenantId:tenantId, districtName: e.key == 'All' ?null :e.districtName }));
                dispatch(thulirAction.getThulirMembersDetailsByStatus({ tenantId:tenantId,districtName: e.key == 'All' ?null :e.districtName }));   
        }
        else if (type === "membership") {
            setSelectedMembershipDistrict(e.key)
        } else if( type === "analytics"){
            setAnalyticsDistrict(e.key)
            dispatch(subscribeAction.getSubscriptionUserCountsByTopic({ districtId: e.key == "All"  ? null : e.key }))
        }
    }
   
    const subscriptionChartOptions = useMemo(() => {
        if (subscriptionStatus.length === 0) return null;
        return getDynamicSubscriptionChartOptions(
          "Subscription Status",
          subscriptionStatus.map((item: any) => item.subscriptionStatus),
          subscriptionStatus.map((item: any) => item.count),
          ['#FFC107', '#FF5722', '#4CAF50'],
          handleStatusChartClick,
          tableTypes.Subscription
        );
      }, [subscriptionStatus, handleStatusChartClick, tableTypes]);
      
    const activeChartOptions = useMemo(() => {
        if (subscriptionActiveCount.length === 0) return null;
        return getDynamicSubscriptionChartOptions(
            "Expiring Subscriptions",
            subscriptionActiveCount.map((item: any) => item.month),
            subscriptionActiveCount.map((item: any) => item.count),
            ['#E91E63', '#00BCD4', '#9C27B0', '#FF9800', '#4CAF50'],
            handleStatusChartClick,
            tableTypes.Subscription
        );
    }, [subscriptionActiveCount, handleStatusChartClick, tableTypes]);
    
    const thulirChartOptions = useMemo(() => {
        if (thulirMemberCount.length === 0) return null;        
        return getDynamicSubscriptionChartOptions(
            "Thulir Members",
            thulirMemberCount.map((item: any) => item.status),
            thulirMemberCount.map((item: any) => item.count),
            ['#FFC107', '#FF5722', '#4CAF50'],
            handleStatusChartClick,
            "Thulir"
    );
    },[thulirMemberCount, handleStatusChartClick]);  

    const membershipChartOptions = useMemo(() => {
        if (membershipCount.length === 0) return null;        
        return getDynamicSubscriptionChartOptions(
            "TNSF Membership",
            ["New","Active","InActive"],
            Object.values(membershipCount),
            ['#FFC107', '#FF5722', '#4CAF50'],
            handleStatusChartClick,
            "Member"
    );
    },[membershipCount, handleStatusChartClick]);  

    const topicCountOptions = useMemo(() => {
       if(usersTopicCount.length === 0) return null;
       return getDynamicSubscriptionChartOptions(
        "Subscription Analytics",
        usersTopicCount.map((i:any) =>i._id),
        usersTopicCount.map((i:any) =>i.count),
        ['#007bff', '#28a745', '#6c757d'],
        handleStatusChartClick,
        "Subscription Analytics"
       )
    },[usersTopicCount, handleStatusChartClick])

    useMemo(() => {        
    if (subscriptionChartOptions !== subscriptionStatusDataRef.current) {
        subscriptionStatusDataRef.current = subscriptionChartOptions;
        setSubscriptionStatusChartTrigger(prev => prev + 1);
        }
    }, [subscriptionChartOptions]);
    
    useMemo(() => {
    if (activeChartOptions !== subscriptionActiveDataRef.current) {
        subscriptionActiveDataRef.current = activeChartOptions;
        setSubscriptionActiveChartTrigger(prev => prev + 1);
        }
    }, [activeChartOptions]);
    
    useMemo(() => {
    if (thulirChartOptions !== ThulirMemberDataRef.current) {
        ThulirMemberDataRef.current = thulirChartOptions;
        setThulirMemberChartTrigger(prev => prev + 1);
        }
    }, [thulirChartOptions]);
         
    useEffect(() => {
    if (!initialLoadComplete) {
        if (subscriptionStatusDataRef.current || subscriptionActiveDataRef.current || ThulirMemberDataRef.current || membershipCount.length !== 0
        ) {   
            setSubscriptionStatusOptions(subscriptionStatusDataRef.current);
            setSubscriptionActiveOptions(subscriptionActiveDataRef.current);
            setThulirMemberCountOptions(ThulirMemberDataRef.current);
            setInitialLoadComplete(true);
        }
    } else {
        if (subscriptionStatusChartTrigger > 0 && subscriptionStatusDataRef.current) {
            setSubscriptionStatusOptions(subscriptionStatusDataRef.current);
        }
        if (subscriptionActiveChartTrigger > 0 && subscriptionActiveDataRef.current) {
            setSubscriptionActiveOptions(subscriptionActiveDataRef.current);
            
        }
        if (ThulirMemberChartTrigger > 0 && ThulirMemberDataRef.current) {
            setThulirMemberCountOptions(ThulirMemberDataRef.current);
        }
    }
    }, [
        initialLoadComplete, 
        subscriptionStatusChartTrigger, 
        subscriptionActiveChartTrigger, 
        ThulirMemberChartTrigger,
        membershipCount.length
    ]);   

    useEffect(() => {
        if (listSubscriptionStatusCountByDistrictResponse.isSuccess && listSubscriptionStatusByDistrictResponse.isSuccess) {
            setSubscriptionStatus(listSubscriptionStatusCountByDistrictResponse.list);
            setSubscriptionStatusDetails(listSubscriptionStatusByDistrictResponse.list);
        }
        return () => {
            setSubscriptionStatus([]);
            setSubscriptionStatusDetails([]);
        }
    }, [
        listSubscriptionStatusCountByDistrictResponse,
        listSubscriptionStatusByDistrictResponse,
    ]);

    useEffect(() => {
        if(listSubscriptionActiveCountResponse.isSuccess && listSubscriptionUpcomingExpireResponse.isSuccess) {
            setSubscriptionActiveCount(listSubscriptionActiveCountResponse.list);
            setSubscriptionUpcomingExpire(listSubscriptionUpcomingExpireResponse.list);
            
        }
        return () => {
            setSubscriptionActiveCount([]);
            setSubscriptionUpcomingExpire([]);
        }
    },[listSubscriptionActiveCountResponse, listSubscriptionUpcomingExpireResponse]);

    //works for State Admin only
    useEffect(() => {
        if (listSubscriptionStatusCountByStateResponse.isSuccess && listSubscriptionStatusByStateResponse.isSuccess) {
            setSubscriptionStatus(listSubscriptionStatusCountByStateResponse.list);
            setSubscriptionStatusDetails(listSubscriptionStatusByStateResponse.list);
        }
        return () => {
            setSubscriptionStatus([]);
            setSubscriptionStatusDetails([]);
        }
    }, [listSubscriptionStatusCountByStateResponse, listSubscriptionStatusByStateResponse]);

    useEffect(()=>{
        if(listThulirMemberCountByStateResponse.isSuccess && listThulirMemberDetailsByStateResponse.isSuccess){
            setThulirMemberCount(listThulirMemberCountByStateResponse.thulirMemberCount);
            setThulirMemberDetails(listThulirMemberDetailsByStateResponse.thulirMemberDetails);
        }
        return () => {
            setThulirMemberCount([]);
            setThulirMemberDetails([]);
        }
    },[listThulirMemberCountByStateResponse,listThulirMemberDetailsByStateResponse])

    useEffect(()=>{
        if(listMembershipStatusCountResponse.isSuccess){
            setMemberShipCount(listMembershipStatusCountResponse.list);
        }
        return () => {
            setMemberShipCount([]);
        }
    },[listMembershipStatusCountResponse]);

    useEffect(() => {
        if(userCountsTopicResponse.isSuccess){
            setUsersTopicCount(userCountsTopicResponse.list)
        };
        if(selectedType.selected && userCountsTopicResponse.isSuccess){
            if (userCountsTopicResponse) {
                        const filteredData = formatTableData(userCountsTopicResponse.list,"Subscription Analytics");
                        fillTableData(filteredData, `${selectedType.title} - Subscription Analytics`,"Subscription Analytics");
            }
        }
        return () => {
            setUsersTopicCount([])
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    },[userCountsTopicResponse])

    useEffect(() => {
        if (districtListResponse.isSuccess) {
            const activeDistrict = districtListResponse.districtList.filter((item: any) => item.status === 'Active');
            setListDistrict([{ districtName: "All", _id: "All" }, ...activeDistrict]);
        }
        return () => {
            setListDistrict([]);
        }
    }, [districtListResponse]);

    useEffect(() => {
        if (authData) {
            if (authData?.access && authData?.access?.includes('view')) {
                
                dispatch(subscribeAction.getSubscriptionStatusCountByDistrictRequest({ districtId }));
                dispatch(subscribeAction.getSubscriptionStatusByDistrictRequest({ districtId }));
                dispatch(subscribeAction.getSubscriptionActionCountRequest({} , authData.role));
                dispatch(subscribeAction.getSubscriptionUpcomingExpireRequest({ }, authData.role));
                dispatch(subscribeAction.getSubscriptionUserCountsByTopic({ type : selectedType.selected ? "list": null, topic: selectedType.title }))
            }
                dispatch(districtAction.listDistrictRequest(tenantId));
            if (authData.role !== role.superAdmin) {
                dispatch(thulirAction.getThulirMembersCountByStatus({tenantId}));
                dispatch(thulirAction.getThulirMembersDetailsByStatus({tenantId}));
                dispatch(membershipActions.getMembershipStatusCountByDistrictRequest({ districtName: selectedMembershipDistrict !== "All" ? selectedMembershipDistrict : null,tenantId }))
            }
        }
           
    }, [authData,dispatch, districtId, tenantId, selectedMembershipDistrict]);

    useEffect(() => {
            dispatch(subscribeAction.getSubscriptionUserCountsByTopic({ type : selectedType.selected ? "list": null, topic: selectedType.title , districtId: selectedAnalyticsDistrict !== "All" && selectedAnalyticsDistrict ? selectedAnalyticsDistrict : null}))
    },[selectedType.selected, selectedType.title, dispatch, selectedAnalyticsDistrict])
    

    const generateTable = (type: any,tableType:string) => {
        if(tableType === tableTypes.Subscription) {
            if (type === "xls") {
                const transformedData = selectedSubscriptionStatusData.map((item: any) => ({
                "Subscription Id": item.subUniqueId|| "N/A",
                "Subscriber Name": item?.subscriberName || "N/A",
                "Email": item?.email || "N/A",
                "Subscription": item?.subscription || "N/A",
                "Subscription Type": item.category || "N/A",
                "Test Type": (item?.testType != null ? (item.testType ? "Online" : "Offline") : "N/A"),
                "Start Date": item?.startDate || "N/A",
                "Expire Date": item?.endDate || "N/A",
                "Subscription Status": item?.subscriptionStatus || "N/A",
                "Status": item?.status || "N/A",
                "Price": formatPrice(item?.price) || "N/A",
                "Discount Percentage": formatDiscount(item?.discountPercentage) || "N/A",
                "Total Price":  formatPrice(item?.totalPrice) || "N/A",
                "Auto Renewal": (item?.autoRenewal != null ? (item.autoRenewal ? "Enabled" : "Disabled") : "N/A"),
                "District": item?.district || "N/A",
                "State": item?.state || "N/A",
                
            }));
            GenerateXLS(transformedData,"Subscriptions");
            } else {
                {
                    const transformedData = selectedSubscriptionStatusData.map((item: any) => ({
                        "Subscription Id": item.subUniqueId|| "N/A",
                        "Subscriber": item?.subscriberName || "N/A",
                        "Subscription": item?.subscription || "N/A",
                        "Subscription Status": item?.subscriptionStatus || "N/A",
                        "Status": item.status || "N/A",
                        "Number of Subscription": item.numberOfSubscription || "N/A",
                        "Type": item.numberOfSubscription > 1 ? "Bulk" : "Single",
                        "Price": formatPrice(item.price) || "N/A",
                        "Discount Percentage": formatDiscount(item?.discountPercentage) || "N/A",
                        "Total Price": formatPrice(item?.totalPrice) || formatPrice(item.price) || "N/A",
                        "District": item?.district || "N/A",
                        "State": item?.state || "N/A",
                        "Start Date": item?.startDate || "N/A",
                        "Expire Date": item?.endDate || "N/A",
                    }));
                    
                    GenerateOptimizedPdf(transformedData, `Subscription List`,{customFilename:"Subscription List",customColumnWidths:[60, 60, 60, 50, 40, 60, 30, 30, 50, 30,60,60,60,60]});
                }
            }
        }else if(tableType === tableTypes.Thulir) {
            if (type === "xls") {
                const transformedData = selectedSubscriptionStatusData.map((item: any) => ({
                    "Id": item?.uniqueId,
                    "Email": item?.email || "N/A",
                    "District": item?.district || "N/A",
                    "City": item?.city || "N/A",
                    "School Name": item?.schoolName || "N/A",
                    "School Type": item?.schoolType || "N/A",
                    "Home Location": item?.homeLocation || "N/A",
                    "Home Name": item?.homeName || "N/A",
                    "Registration Number": item?.registrationNumber || "N/A",
                    "Address": item?.address || "N/A",
                    "Guide Teacher": item?.guideTeacher || "N/A",
                    "Child Coordinator Name": item?.childCoordinatorName || "N/A",
                    "District Coordinator Name": item?.districtCoordinatorName || "N/A",
                    "Is Active": (item.isActive != null ? (item.isActive ? 'Yes' : 'No') : 'No Data'),
                })); 

                GenerateXLS(transformedData,"ThulirMembers");
            } 
            else {
                
                const transformedData = selectedSubscriptionStatusData.map((item: any) => ({
                    Id: item.uniqueId,
                    Email: item.email,
                    District: item.district,
                    City: item.city,
                    SchoolName: item.schoolName,
                    SchoolType: item.schoolType,
                    HomeLocation: item.homeLocation,
                    HomeName: item.homeName,
                    RegistrationNumber: item.registrationNumber,
                    Address: item.address,
                    GuideTeacher: item.guideTeacher,
                    ChildCoordinatorName: item.childCoordinatorName,
                    DistrictCoordinatorName: item.districtCoordinatorName,
                }));
                GenerateOptimizedPdf(transformedData, `${title}`,{customFilename:title,customColumnWidths:[40,60, 60, 60, 60, 40, 50, 70, 60, 100, 60,60,60]});
            }
        }else if ( tableType === "Subscription Analytics") {
            if (type === "xls") {
                const transformedData = selectedSubscriptionStatusData.map((item: any) => ({
                "Subscription Id": item.subUniqueId|| "N/A",
                "Subscriber Name": item?.subscriberName || "N/A",
                "Email": item?.email || "N/A",
                "Subscription": item?.subscription || "N/A",
                "Subscription Type": item.category || "N/A",
                "Test Type": (item?.testType != null ? (item.testType ? "Online" : "Offline") : "N/A"),
                "Start Date": item?.startDate || "N/A",
                "Expire Date": item?.endDate || "N/A",
                "Subscription Status": item?.subscriptionStatus || "N/A",
                "Status": item?.status || "N/A",
                "Price": formatPrice(item?.price) || "N/A",
                "Discount Percentage": formatDiscount(item?.discountPercentage) || "N/A",
                "Total Price": formatPrice(item?.totalPrice) || "N/A",
                "Auto Renewal": (item?.autoRenewal != null ? (item.autoRenewal ? "Enabled" : "Disabled") : "N/A"),
                "District": item?.district || "N/A",
                "State": item?.state || "N/A",
                
            }));
            GenerateXLS(transformedData,`${selectedType.title} - Subscriptions`);
            } else {
                {
                    const transformedData = selectedSubscriptionStatusData.map((item: any) => ({
                        "Subscription Id": item.subUniqueId|| "N/A",
                        "Subscriber": item?.subscriberName || "N/A",
                        "Subscription": item?.subscription || "N/A",
                        "Subscription Status": item?.subscriptionStatus || "N/A",
                        "Status": item.status || "N/A",
                        "Number of Subscription": item.numberOfSubscription || "N/A",
                        "Type": item.numberOfSubscription > 1 ? "Bulk" : "Single",
                        "Price": formatPrice(item.price) || "N/A",
                        "Discount Percentage": formatDiscount(item?.discountPercentage) || "N/A",
                        "Total Price": formatPrice(item?.totalPrice) || formatPrice(item.price) || "N/A",
                        "District": item?.district || "N/A",
                        "State": item?.state || "N/A",
                        "Start Date": item?.startDate || "N/A",
                        "Expire Date": item?.endDate || "N/A",
                    }));
                    
                    GenerateOptimizedPdf(transformedData, `${selectedType.title} - Subscriptions`,{customFilename:`${selectedType.title} - Subscriptions`,customColumnWidths:[60, 60, 60, 50, 40, 60, 30, 30, 50, 30,60,60,60,60]});
                }
            }
            }
    }
    const onClickBack = () => {
        setShowTable(false);
        setSubscriberCount(0)
        setCurrentPage(1);
        setSelectedType({ selected: false, title: null })
    }

    useEffect(() => {
        setChartViewRestrict({
            chart1: true,
            chart2: true,
            chart3: true,
            chart4: true,
            dropdown1: true,
            dropdown2: true,
            dropdown3: true,
            dropdown4: true
            
        })
    },[authData])
    
    const selectOption = <> {districtList.length > 0 && districtList
        .filter((item: any) =>
            item._id === "All" || filteredDistricts?.includes(item._id)
        )
        .map((item: any, index: any) => (
            <Select.Option key={index} value={item._id}>
                {item.districtName}
            </Select.Option>
        ))}</>
    
    if(authData && (authData.role === 'SUPER_ADMIN' || authData.role === 'MEMBER')){
        return <UnderDevelopment />
    }

    return (
        <div className="dashboard">
            {
                    !showTable ? (
                        <div className="dashboard__charts">
                            <div className="dashboard__chart-1">
                                {listSubscriptionStatusCountByDistrictResponse.isLoading ?
                                 <Spin indicator={<LoadingOutlined spin />}  className="internal-spinner"/>
                                 :<>
                                <div className="chart-filter">
                                    {initialLoadComplete && chartViewRestrict?.dropdown1?
                                        (<Select
                                            value={selectedStatusDistrict}
                                            onSelect={(value: string, option: any) => {
                                                const key = value;
                                                const districtName = option.children;
                                                handleDistrictChange({ key, districtName }, 'status')
                                            }}
                                            className="district-dropdown"
                                        >
                                            {selectOption}
                                        </Select>):null}    
                                </div>
                                
                                {initialLoadComplete && subscriptionChartOptions && chartViewRestrict?.chart1? 
                                    <HighchartsReact 
                                    highcharts={Highcharts} 
                                    options={subscriptionStatusOptions} 
                                    /> 
                                    : 
                                    <>
                                    <h2 className="dashboard__chart-caption" >
                                       Subscription Status
                                    </h2>
                                    <div className="noData"> 
                                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                                    </div>
                                    </>
                                }
                                </>
                                }
                            </div>
                            <div className="dashboard__chart-2">
                                {listSubscriptionUpcomingExpireResponse.isLoading ?
                                 <Spin indicator={<LoadingOutlined spin />}  className="internal-spinner"/>
                                 :<>
                                <div className="chart-filter">
                                    {initialLoadComplete && chartViewRestrict?.dropdown2?
                                        (<Select
                                            value={selectedActiveDistrict}
                                            onSelect={(value: string, option: any) => {
                                                    const key = value;
                                                    const districtName = option.children;
                                                    handleDistrictChange({ key, districtName }, 'active')
                                                }
                                            }
                                            className="district-dropdown"
                                        >
                                           {selectOption}
                                        </Select>):null
                                    }
                                </div>
                                {initialLoadComplete && activeChartOptions && chartViewRestrict?.chart2?  
                                    <HighchartsReact 
                                        highcharts={Highcharts} 
                                        options={subscriptionActiveOptions}  
                                    /> 
                                : 
                                <>
                                <h2 className="dashboard__chart-caption" >
                                  Expiring Subscriptions
                                </h2>

                                <div className="noData"> 
                                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} /> 
                                </div>
                                </>
                                }
                                </>}
                            </div>
                            {<div className="dashboard__chart-3">
                                {listThulirMemberCountByStateResponse.isLoading ?
                                 <Spin indicator={<LoadingOutlined spin />}  className="internal-spinner"/>
                                 :<>
                                <div className="chart-filter">
                                    {initialLoadComplete && chartViewRestrict?.dropdown3?
                                        (<Select
                                            value={selectedThulirMemberDistrict}
                                            onSelect={(value: string, option: any) => {
                                                    const key = value;
                                                    const districtName = option.children;
                                                    handleDistrictChange({ key, districtName }, 'count')
                                                }
                                            }
                                            className="district-dropdown"
                                        >
                                            {selectOption}
                                        </Select>):null
                                    }
                                </div>
                                {initialLoadComplete && thulirChartOptions && chartViewRestrict?.chart3 ?  
                                    <HighchartsReact 
                                        highcharts={Highcharts} 
                                        options={thulirMemberCountOptions}  
                                    /> 
                                :
                                <> 
                                <h2 className="dashboard__chart-caption" >
                                  Thulir Members
                                </h2>
                                <div className="noData"> 
                                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} /> 
                                </div>
                                </>
                                }
                                </>
                            }
                            </div>
                            }
                            {<div className="dashboard__chart-4">
                                 {listMembershipStatusCountResponse.isLoading ?
                                 <Spin indicator={<LoadingOutlined spin />}  className="internal-spinner"/>
                                 :<>
                                <div className="chart-filter">
                                    {initialLoadComplete && chartViewRestrict?.dropdown4?
                                        (<Select
                                            value={selectedMembershipDistrict}
                                            onSelect={(value: string, option: any) => {
                                                    const key = value;
                                                    const districtName = option.children;
                                                    dispatch(membershipActions.getMembershipStatusCountByDistrictRequest({ tenantId,districtName: districtName !== "All" ? districtName : null }))
                                                    handleDistrictChange({ key, districtName }, 'membership')
                                                }
                                            }
                                            className="district-dropdown"
                                        >{selectOption}
                                        </Select>):null
                                    }
                                </div>
                                {initialLoadComplete 
                                && membershipChartOptions 
                                && listMembershipStatusCountResponse?.list 
                                &&  !Object.values(listMembershipStatusCountResponse.list).every(count => count === 0) 
                                &&chartViewRestrict?.chart4 ?  
                                    <HighchartsReact 
                                        highcharts={Highcharts} 
                                        options={membershipChartOptions}  
                                    /> 
                                :
                                <>
                                <h2 className="dashboard__chart-caption" >
                                TNSF Membership
                                </h2>
                                <div className="noData"> 
                                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} /> 
                                </div>
                                </>
                                }
                                </>}
                            </div>}
                            {<div className="dashboard__chart-5">
                                {userCountsTopicResponse.isLoading ?
                                 <Spin indicator={<LoadingOutlined spin />}  className="internal-spinner"/>
                                 :<>
                                <div className="chart-filter">
                                    {initialLoadComplete && chartViewRestrict?.dropdown4?
                                        (<Select
                                            value={selectedAnalyticsDistrict}
                                            onSelect={(value: string, option: any) => {
                                                    const key = value;
                                                    const districtName = option.children;
                                                    handleDistrictChange({ key, districtName }, 'analytics')
                                                }
                                            }
                                            className="district-dropdown"
                                        >{selectOption}
                                        </Select>):null
                                    }
                                </div>
                                {initialLoadComplete 
                                && topicCountOptions 
                                && userCountsTopicResponse?.list 
                                &&  !Object.values(userCountsTopicResponse.list).every(count => count === 0) 
                                &&chartViewRestrict?.chart4 ?  
                                    <HighchartsReact 
                                        highcharts={Highcharts} 
                                        options={topicCountOptions}  
                                    /> 
                                :
                                <>
                                <h2 className="dashboard__chart-caption" >
                                Subscription Analytics
                                </h2>
                                <div className="noData"> 
                                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} /> 
                                </div>
                                </>
                                }
                                </>}
                            </div>}
                        </div>
                    ) : (
                        <div className="table-wrapper">
                            <BackButton callback={onClickBack} />
                            <h2>{title}</h2>
                            <div className="table-text-align" style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <div>
                                    <h2>{subscribeCount ? subscribeCount : 0} Total</h2>
                                </div>
                                <div className="top-container" style={{ display: 'flex', justifyContent: 'end' }}>
                                    <Tooltip title="Generate excel">
                                        <span>
                                            <BsFiletypeXls
                                                className="react-icon"
                                                size={25}
                                                onClick={() => generateTable('xls', currentTable)}
                                                cursor="pointer"
                                            />
                                        </span>
                                    </Tooltip>
                                    <Tooltip title="Generate pdf">
                                        <span>
                                            <MdOutlinePictureAsPdf
                                                className="react-icon"
                                                size={25}
                                                onClick={() => generateTable('pdf', currentTable)}
                                                cursor="pointer"
                                            />
                                        </span>
                                    </Tooltip>
                                </div>
                            </div>
                                {(currentTable === "Subscription" || currentTable === "Subscription Analytics") ? (
                                    <DashboardSubscriptionTable
                                        tableType="SubscriptionDashboardTable"
                                        subscribeCount={subscribeCount}
                                        chooseSubscriptionStatus={selectedSubscriptionStatusData}
                                        currentPage={currentPage}
                                        pageSize={pageSize}
                                        handleOnPageChange={handleOnPageChange}
                                    />
                                ) : (
                                    <DashboardThulirMemberTable
                                        tableType={'ThulirDashboard'}
                                        dataSource={selectedSubscriptionStatusData}
                                        authValues={authData}
                                        options={{
                                            total: subscribeCount,
                                            currentPage: currentPage,
                                            pageSize: pageSize,
                                            handleOnPageChange: handleOnPageChange
                                        }}
                                    />
                                )}
                        </div>
                    )
            }
        </div>
    )
}

export default Dashboard;