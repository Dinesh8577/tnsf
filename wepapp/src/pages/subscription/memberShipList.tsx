import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  Space,
  Table,
  TableColumnsType,
  Button,
  Input,
  TableColumnType,
  InputRef,
  Tooltip,
} from "antd";
import { BsFiletypeXls } from "react-icons/bs";
import { MdOutlinePictureAsPdf } from "react-icons/md";
import Pagination from "../../components/pagination";
import { AiOutlineSearch } from "react-icons/ai";
import { membershipActions } from "../../actions/membershipAction";
import { FilterDropdownProps } from "antd/es/table/interface";
import Highlighter from "react-highlight-words";
import { RiArrowDropDownLine, RiArrowDropUpLine } from "react-icons/ri";
import BackButton from "../../components/backButton";
import {
  GenerateMembershipPdf,
  GenerateXLS,
} from "../../services/helper";
import { ExpandedRowContent } from "../../components/ExpandedRowContent";
import { MemberShipTypes } from "../../types/membershipTypes";

const MemberShipList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();

  const authData = sessionStorage.getItem("AUTHDATA");

  const memberShipList = useSelector((state: any) => state.memberShipList);
  const memberShipTypeList = useSelector((state: any) => state.getMemberShipStatusListReducer,);
  const memberShipStatusUpdate = useSelector((state: any) => state.updateMembershipStatusReducer);
  const authValues = authData ? JSON.parse(authData) : "";
  const [listUsers, setListUsers] = useState<MemberShipTypes[]>([]);
  const [totalData, setTotalData] = useState(0);
  const [searchedColumn, setSearchedColumn] = useState("");
  const [userCount, setUserCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  type DataIndex = keyof MemberShipTypes;
  const searchInput = useRef<InputRef>(null);
  const [searchTerms, setSearchTerms] = useState<
    Record<string, string | undefined>
  >({});
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([]);
  const queryParams = new URLSearchParams(location.search);
  const typeFilter = queryParams.get("type");
  const districtName = queryParams.get("districtName");

  const user = {
    page: currentPage,
    limit: "5",
    tenantId: authValues?.tenantId,
  };
  const [pageSize, setPageSize] = useState<number>(Number(user.limit));
  useEffect(() => {
    if (!authData) {
      navigate("/");
    }
  }, [navigate, authData]);

  const handleOnPageChange = (page: number, pageSize?: number) => {
    setCurrentPage(page);

    if (pageSize) {
      setPageSize(pageSize);
    }
    dispatch(
      membershipActions.getMemberShipListRequest({
        ...user,
        page,
        limit: pageSize ?? pageSize,
        ...searchTerms,
      }),
    );
  };

  useEffect(() => {
    if (!authData) return;

    const payload: any = typeFilter ? { type: typeFilter } : user;

    if (districtName) {
      payload.districtName = districtName;
    }

    if (typeFilter) {
      dispatch(membershipActions.getMembershipStatusListByTypeRequest(payload));
    } else {
      dispatch(membershipActions.getMemberShipListRequest(payload));
    }
  }, [location.search]);

  useEffect(()=>{
      if (authData) {
        if(memberShipStatusUpdate?.isSuccess){
        dispatch(
          membershipActions.getMemberShipListRequest({
            ...user,
          }),
        );
      }
    }
    
  },[memberShipStatusUpdate?.isSuccess])

  useEffect(() => {
    if (memberShipList.isSuccess && !typeFilter) {
      setTotalData(memberShipList?.memberShipList?.totalCount);
      const formattedData =
        memberShipList?.memberShipList?.paginatedResults?.map((item: any) => ({
          _id: item?._id,
          name: item?.name || "",
          district: item?.district || "",
          mobileNumber: item?.mobileNumber || "",
          city: item?.city || "",
          interestedArea: item?.interestedArea || "No Data",
          uniqueId: item?.uniqueId || "",
          age: item?.age || "",
          occupation: item?.occupation || "",
          workLocation: item?.workLocation || "",
          residentialAddress: item?.residentialAddress || "",
          state: item?.state || "",
          pinCode: item?.pinCode || "",
          guardianName: item?.guardianName || "",
          contactNumber: item?.contactNumber || "",
          paymentStatus: item?.paymentStatus || "Pending",
          razorpayPaymentId: item?.razorpayPaymentId || "No Data",
          razorpayOrderId: item?.razorpayOrderId || "No Data",
          participation: item?.participation || "",
          paymentReferenceId: item?.paymentReferenceId || "",
          willingToJoin: item?.willingToJoin || "",
          isActive: item?.isActive || false,
          tenantId: item?.tenantId || "",
          createdAt: item?.createdAt || "",
          createdBy: item?.createdBy || "",
          updatedAt: item?.updatedAt || "",
          updatedBy: item?.updatedBy || "",

        }));
      setListUsers(formattedData);
      setUserCount(memberShipList.memberShipList.totalCount);
    } else if (memberShipTypeList.isSuccess) {
      setTotalData(memberShipTypeList?.list?.length);
      const startIndex = (currentPage - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const formattedData = memberShipTypeList?.list
        ?.slice(startIndex, endIndex)
        .map((item: any) => ({
          _id: item?._id,
          name: item?.name || "",
          district: item?.district || "",
          mobileNumber: item?.mobileNumber || "",
          city: item?.city || "",
          interestedArea: item?.interestedArea || "No Data",
          age: item?.age || "",
          occupation: item?.occupation || "",
          workLocation: item?.workLocation || "",
          residentialAddress: item?.residentialAddress || "",
          paymentReferenceId: item?.paymentReferenceId || "",
          state: item?.state || "",
          pinCode: item?.pinCode || "",
          guardianName: item?.guardianName || "",
          contactNumber: item?.contactNumber || "",
          paymentStatus: item?.paymentStatus || "Pending",
          razorpayPaymentId: item?.razorpayPaymentId || "No Data",
          razorpayOrderId: item?.razorpayOrderId || "No Data",
          participation: item?.participation || "",
          willingToJoin: item?.willingToJoin || "",
          uniqueId: item?.uniqueId || "",
          isActive: item?.isActive || false,
          tenantId: item?.tenantId || "",
          createdAt: item?.createdAt || "",
          createdBy: item?.createdBy || "",
          updatedAt: item?.updatedAt || "",
          updatedBy: item?.updatedBy || "",
        }));
      setListUsers(formattedData);
      setUserCount(memberShipTypeList?.list?.length);
    }
  }, [memberShipList, memberShipTypeList]);

  const handleColumnSearch = (
    selectedKeys: string[],
    confirm: FilterDropdownProps["confirm"],
    dataIndex: DataIndex,
  ) => {
    confirm();
    const columnSearchText = selectedKeys[0];
    const updatedSearchTerms = { ...searchTerms };

    if (columnSearchText && columnSearchText.trim() !== "") {
      updatedSearchTerms[dataIndex] = columnSearchText;
    } else {
      delete updatedSearchTerms[dataIndex];
    }

    setSearchTerms(updatedSearchTerms);
    setSearchedColumn(dataIndex);
    setCurrentPage(1);

    const searchPayload = {
      page: "1",
      limit: "5",
      tenantId: authValues?.tenantId,
      ...updatedSearchTerms,
    };

    dispatch(membershipActions.getMemberShipListRequest(searchPayload));
  };

  const handleReset = (clearFilters: () => void, dataIndex: DataIndex) => {
    clearFilters();
    const updatedSearchTerms = { ...searchTerms };
    delete updatedSearchTerms[dataIndex];
    setSearchTerms(updatedSearchTerms);

    const updatedPayload = {
      page: currentPage,
      limit: 5,
      tenantId: authValues?.tenantId,
      ...updatedSearchTerms,
    };

    dispatch(membershipActions.getMemberShipListRequest(updatedPayload));
  };

  const getColumnSearchProps = (
    dataIndex: DataIndex,
  ): TableColumnType<MemberShipTypes> => ({
    filterDropdown: ({
      setSelectedKeys,
      selectedKeys,
      confirm,
      clearFilters,
    }) => (
      <div style={{ padding: 8 }} onKeyDown={(e) => e.stopPropagation()}>
        <Input
          ref={searchInput}
          placeholder={`Search ${dataIndex}`}
          value={selectedKeys[0]}
          onChange={(e) =>
            setSelectedKeys(e.target.value ? [e.target.value] : [])
          }
          onPressEnter={() =>
            handleColumnSearch(selectedKeys as string[], confirm, dataIndex)
          }
          style={{ marginBottom: 8, display: "block" }}
        />
        <Space>
          <Button
            type="primary"
            onClick={() =>
              handleColumnSearch(selectedKeys as string[], confirm, dataIndex)
            }
            size="small"
            style={{ width: 90 }}
          >
            Search
          </Button>
          <Button
            onClick={() => {
              if (clearFilters) {
                handleReset(clearFilters, dataIndex);
              }
              confirm({ closeDropdown: true });
            }}
            size="small"
            style={{ width: 90 }}
          >
            Reset
          </Button>
        </Space>
      </div>
    ),
    filterIcon: (filtered: boolean) => (
      <AiOutlineSearch style={{ color: filtered ? "#1677ff" : undefined }} />
    ),
    onFilterDropdownOpenChange: (visible) => {
      if (visible) {
        setTimeout(() => searchInput.current?.select(), 100);
      }
    },
    render: (text: string) =>
      searchedColumn === dataIndex || searchTerms[dataIndex] ? (
        <Highlighter
          highlightStyle={{ backgroundColor: "#ffc069", padding: 0 }}
          searchWords={[searchTerms[dataIndex] || ""]}
          autoEscape
          textToHighlight={text ? text.toString() : ""}
        />
      ) : (
        text
      ),
  });


  const columns: TableColumnsType<MemberShipTypes> = [
    {
      title: "Id",
      dataIndex: "uniqueId",
      sorter: (a,b) => a.uniqueId.localeCompare(b.uniqueId),
      sortDirections: ["ascend","descend"],
      ...(typeFilter ? {} : getColumnSearchProps("uniqueId")),
      render: (_,record) => <span>{record.uniqueId}</span>
    },
    {
      title: "Name",
      dataIndex: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
      sortDirections: ["descend", "ascend"],
      ...(typeFilter ? {} : getColumnSearchProps("name")),
      render: (_, record) => <span>{record.name}</span>,
    },
    {
      title: "District",
      dataIndex: "district",
      sortDirections: ["descend", "ascend"],
      ...(typeFilter ? {} : getColumnSearchProps("district")),
      render: (_, record) => <span>{record.district}</span>,
    },
    {
      title: "City",
      dataIndex: "city",
      sortDirections: ["descend", "ascend"],
      ...(typeFilter ? {} : getColumnSearchProps("city")),
      render: (_, record) => <span>{record.city}</span>,
    },
    {
      title: "Mobile Number",
      dataIndex: "mobileNumber",
      sortDirections: ["descend", "ascend"],
      ...(typeFilter ? {} : getColumnSearchProps("mobileNumber")),
      render: (_, record) => <span>{record.mobileNumber}</span>,
    },
    {
      title: "State",
      dataIndex: "state",
      sortDirections: ["descend", "ascend"],
      ...(typeFilter ? {} : getColumnSearchProps("state")),
      render: (_, record) => <span>{record.state}</span>,
    },
    {
      title: "Status",
      dataIndex: "isActive",
      render: (_, record) => (
        <span>{record.isActive ? "Active" : "InActive"}</span>
      ),
    },
  ];

  const handleBack = () => {
    navigate("/dashboard");
  };

  const generateDoc = (type: any) => {
    if (type === "xls") {
      const transformedData = memberShipTypeList.list.map((item: any) => ({
        Id: item.uniqueId,
        Name: item?.name || "N/A",
        MobileNumber: item?.mobileNumber || "N/A",
        District: item?.district || "N/A",
        City: item?.city || "N/A",
        Occupation: item?.occupation || "N/A",
        WorkLocation: item?.workLocation || "N/A",
        ResidentialAddress: item?.residentialAddress || "N/A",
        State: item?.state || "N/A",
        PinCode: item?.pinCode || "N/A",
        Age: item?.age?.toString() || "N/A",
        GuardianName: item?.guardianName || "N/A",
        InterestedArea: item?.interestedArea || "N/A",
        Participation: item?.participation || "N/A",
        isActive:
          item?.isActive != null ? (item.isActive ? "Yes" : "No") : "No Data",
      }));

      GenerateXLS(transformedData, "Membership");
    } else {
      const transformedData = memberShipTypeList.list.map((item: any) => ({
        Id: item.uniqueId,
        Name: item.name,
        MobileNumber: item.mobileNumber,
        District: item.district,
        City: item.city,
        Occupation: item.occupation,
        WorkLocation: item.workLocation,
        ResidentialAddress: item.residentialAddress,
        State: item.state,
        PinCode: item.pinCode,
        Age: item.age,
        GuardianName: item.guardianName,
        InterestedArea: item.interestedArea,
        Participation: item.participation,
        isActive: item.isActive,
      }));
      GenerateMembershipPdf(transformedData, `${typeFilter}`, {
        customFilename: "Membership",
        customColumnWidths: [
          40, 60, 60, 45, 45, 45, 60, 60, 60, 40, 30, 60, 60, 60, 40,
        ],
      });
    }
  };

  return (
    <div className="list-page">
      {typeFilter && <BackButton callback={handleBack} />}
      {typeFilter && <h2>{`${typeFilter} - TNSF MemberShips`}</h2>}
      <div
        className="table-text-align"
        style={{ display: "flex", justifyContent: "space-between" }}
      >
        <div style={{ flexShrink: 0 }}>
          <h2>{totalData ? totalData : 0} Total</h2>
        </div>
        {typeFilter && (
          <div
            className="top-container"
            style={{ display: "flex", justifyContent: "end" }}
          >
            <Tooltip title="Generate excel">
              <span>
                <BsFiletypeXls
                  className="react-icon"
                  size={25}
                  onClick={() => generateDoc("xls")}
                  cursor="pointer"
                />
              </span>
            </Tooltip>
            <Tooltip title="Generate pdf">
              <span>
                <MdOutlinePictureAsPdf
                  className="react-icon"
                  size={25}
                  onClick={() => generateDoc("pdf")}
                  cursor="pointer"
                />
              </span>
            </Tooltip>
          </div>
        )}
      </div>

      <div className="table-wrapper memberShipList">
        <Table
          rowKey={(record) => record._id.toString()}
          columns={columns}
          rowClassName={(record) =>
            expandedRowKeys.includes(record._id) ? "expanded-row-highlight" : ""
          }
          expandable={{
            expandedRowKeys: expandedRowKeys,
            onExpandedRowsChange: (keys) => setExpandedRowKeys([...keys]),
            expandedRowRender: (record) => (
              <ExpandedRowContent record={record} tableType="MemberShip"  authValues={authValues} />
            ),
            expandIcon: ({ expanded, onExpand, record }) => (
              <span
                className={`expand-icon  ${expanded ? "expanded" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onExpand(record, e);
                }}
              >
                {expanded ? (
                  <RiArrowDropUpLine fontSize={35} color="grey" />
                ) : (
                  <RiArrowDropDownLine fontSize={35} color="grey" />
                )}
              </span>
            ),
          }}
          pagination={false}
          showSorterTooltip={{ target: "sorter-icon" }}
          dataSource={listUsers}
          scroll={{ x: "max-content" }}
        />
      </div>

      {userCount > Number(user.limit) && (
        <div className="paging-container">
          <Pagination
            total={userCount}
            defaultCurrent={currentPage}
            defaultPageSize={Number(user.limit)}
            callback={handleOnPageChange}
          />
        </div>
      )}
    </div>
  );
};

export default MemberShipList;
