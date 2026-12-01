import { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { userActions } from "../../actions/userAction";
import {
  Checkbox,
  Table,
  TableColumnsType,
  TableColumnType,
  InputRef,
  Tooltip,
} from "antd";
import { AiOutlineEye } from "react-icons/ai";
import { FilterDropdownProps } from "antd/es/table/interface";
import Pagination from "../../components/pagination";
import { sessionStorageRemove } from "../../services/helper";
import { getColumnSearchProps } from "../../components/columnSearch";
import { IMember } from "../../types/membershipTypes";

const MemberList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [memberList, setMemberList] = useState<IMember[]>([]);
  const [selectedRowKey, setSelectedRowKeys] = useState<string>("");
  const [searchTerms, setSearchTerms] = useState<Record<string, string | undefined>>({});
  const [searchedColumn, setSearchedColumn] = useState("");
  const [totalData, setTotalData] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const defaultPayLoad = {
    page: 1,
    limit: 5,
  };
  const [pageSize, setPageSize] = useState<number>(Number(defaultPayLoad.limit));
  const memberListResponse = useSelector((state: any) => state.listMembers);
  const authData = sessionStorage.getItem("AUTHDATA");
  const authValues = authData ? JSON.parse(authData) : null;

  type DataIndex = keyof IMember;

  const onCheckChange = (e: any) => {
    if (selectedRowKey === "") {
      setSelectedRowKeys(e);
    } else {
      setSelectedRowKeys("");
    }
  };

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
      ...updatedSearchTerms,
    };

    dispatch(userActions.getMemberListRequest(searchPayload));
  };

  const handleReset = (clearFilters: () => void, dataIndex: DataIndex) => {
    clearFilters();
    const updatedSearchTerms = { ...searchTerms };
    delete updatedSearchTerms[dataIndex];
    setSearchTerms(updatedSearchTerms);

    const updatedPayload = {
      page: currentPage,
      limit: 5,
      ...updatedSearchTerms,
    };

    dispatch(userActions.getMemberListRequest(updatedPayload));
  };

  const columnsSearch = (dataIndex: DataIndex): TableColumnType<IMember> => {
    return getColumnSearchProps(
      dataIndex,
      searchedColumn,
      searchTerms,
      handleColumnSearch,
      handleReset,
    ) as TableColumnType<IMember>;
  };

  const columns: TableColumnsType<IMember> = [
    {
      title: "",
      dataIndex: "id",
      key: "id",
      render: (_: any, record: any) => {
        return (
          <Checkbox
            className="list-page-checkbox"
            checked={record.id === selectedRowKey}
            disabled={record.id !== selectedRowKey && selectedRowKey !== ""}
            onChange={() => onCheckChange(record.id)}
          />
        );
      },
    },
    {
      title: "First Name",
      dataIndex: "firstName",
      key: "firstName",
      sorter: (a, b) => a.firstName.localeCompare(b.firstName),
      sortDirections: ["descend", "ascend"],
      ...columnsSearch("firstName"),
      render: (_, record) => <span>{record.firstName}</span>,
    },
    {
      title: "Last Name",
      dataIndex: "lastName",
      key: "lastName",
      sorter: (a, b) => a.lastName.localeCompare(b.lastName),
      sortDirections: ["descend", "ascend"],
      ...columnsSearch("lastName"),
      render: (_, record) => <span>{record.lastName}</span>,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      sorter: (a, b) => a.email.localeCompare(b.email),
      sortDirections: ["descend", "ascend"],
      ...columnsSearch("email"),
      render: (_, record) => <span>{record.email}</span>,
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (_, record) => <span>{record.role}</span>,
    },
    {
      title: "Phone Number",
      dataIndex: "phoneNumber",
      key: "phoneNumber",
      ...columnsSearch("phoneNumber"),
      render: (_, record) => <span>{record.phoneNumber}</span>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (_: any, record: any) => {
        return record.status ? "Active " : "Inactive";
      },
    },
  ];

  const handleViewOnClick = (selectedRowKey: string) => {
    navigate("viewMember", { state: { userId: selectedRowKey } });
  };

  const handleOnPageChange = (page: number, pageSize?: number) => {
    setCurrentPage(page);

    if (pageSize) {
      setPageSize(pageSize);
    }
    dispatch(
      userActions.getMemberListRequest({
        ...defaultPayLoad,
        page,
        limit: pageSize ?? pageSize,
        ...searchTerms,
      }),
    );
  };

  useEffect(() => {
    if (authValues) {
      dispatch(userActions.getMemberListRequest(defaultPayLoad));
    }
  }, []);

  useEffect(() => {
    sessionStorageRemove("USER_EDIT_VIEW_STATE");
    sessionStorageRemove("USER_VIEW_STATE");
  }, []);

  useEffect(() => {
    if (memberListResponse.isSuccess) {
      const members = memberListResponse.list.paginatedResults.map((item: any) => {
        return {
          id: item._id || "N/A",
          firstName: item.firstName,
          lastName: item.lastName,
          email: item.email,
          role: item.roleName,
          phoneNumber: item.phoneNumber,
          status: item.isActive,
        };
      });
      setTotalData(memberListResponse.list.totalCount);
      setMemberList(members);
    }
  }, [memberListResponse]);

  return (
    <div className="list-page">
      <div
        className="list-header"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
      >
        <h2>{totalData ? totalData : 0} Total</h2>
      </div>
      <div className="table-wrapper">
        {selectedRowKey !== "" && (
          <div className="icon-wrapper">
            <Tooltip title="View">
              <AiOutlineEye
                className="view-icon"
                onClick={() => handleViewOnClick(selectedRowKey)}
                style={{ marginLeft: 0 }}
              />
            </Tooltip>
          </div>
        )}
        <Table
          columns={columns}
          rowKey="id"
          dataSource={memberList}
          pagination={false}
          showSorterTooltip={{ target: "sorter-icon" }}
          scroll={{ x: "max-content" }}
          rowClassName={(record) => (selectedRowKey === record.id ? "selectedRow" : "")}
        />
        {totalData > Number(defaultPayLoad.limit) && (
          <div className="paging-container">
            <Pagination
              total={totalData}
              defaultCurrent={currentPage}
              defaultPageSize={pageSize}
              callback={handleOnPageChange}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default MemberList;
