import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  Dropdown,
  Space,
  Checkbox,
  Table,
  TableColumnsType,
  Button,
  Tooltip,
  Tag,
  TableColumnType,
} from "antd";
import { userActions } from "../../actions/userAction";
import { IoCloseCircleOutline, IoTrashOutline } from "react-icons/io5";
import { FaTrashRestore } from "react-icons/fa";
import { DownOutlined } from "@ant-design/icons";
import Pagination from "../../components/pagination";
import { FaEdit } from "react-icons/fa";
import { AiOutlineEye, AiOutlineSearch } from "react-icons/ai";
import { role, access } from "../../actions/constants/common";
import { BsFiletypeXls } from "react-icons/bs";
import { MdOutlinePictureAsPdf } from "react-icons/md";
import { GenerateOptimizedPdf, GeneratePdf, GenerateXLS, sessionStorageRemove } from "../../services/helper";
import { hasAccess } from "../../components/permissionRoute";
import { Users } from "../../types/userType";
import { getColumnSearchProps } from "../../components/columnSearch";
import { districtAction } from "../../actions/districtAction";

type DataIndex = keyof Users;

const UsersList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const AUTHDATA = sessionStorage.getItem("AUTHDATA");
  const usersList = useSelector((state: any) => state.usersList);
  const userListGenerated = useSelector((state: any) => state.listGenerateUserReducer);
  const districtListResponse = useSelector((state: any) => state.listDistrictReducer);
  const deleteUser = useSelector((state: any) => state.deleteUser);
  const authValues = AUTHDATA ? JSON.parse(AUTHDATA) : "";
  const profile = useSelector((state: any) => state.getProfile);
  const [listUsers, setListUsers] = useState<Users[]>([]);
  const [selectedRowKey, setSelectedRowKey] = useState<string | null>(null);
  const [stateId, setStateId] = useState<any>("");
  const [districtId, setDistrictId] = useState<any>("");
  const [tenantId, setTenantId] = useState<any>("");
  const [userRole, setUserRole] = useState("");
  const [userAccess, setUser] = useState("");
  const [totalData, setTotalData] = useState(0);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isDropdownClicked, setIsDropdownClicked] = useState(false);
  const [userCount, setUserCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUserStatus, setSelectedUserStatus] = useState<any>("");
  const [generateType, setGenerateType] = useState<string>("");
  const [userRequestData, setRequestData] = useState({
    page: 1,
    limit: userListGenerated?.list?.userCount,
    sortField: "",
    sortOrder: "",
  });
  const [selectedUser, setSelectedUser] = useState<Users>();
  const [searchedColumn, setSearchedColumn] = useState<string>("");
  const [searchTerms, setSearchTerms] = useState<Record<string, string | undefined>>({});
  const [districtList, setDistrictList] = useState<any[]>([]);
  const user = {
    page: currentPage,
    limit: "5",
  };

  useEffect(() => {
    if (!AUTHDATA) {
      navigate("/");
    }
  }, [navigate, AUTHDATA]);

  useEffect(() => {
    if (profile && profile.isSuccess) {
      setUser(profile?.profileData?.roleName);
    }
  },[profile]);

  useEffect(() => {
    if (districtListResponse && districtListResponse.isSuccess) {
      setDistrictList(
        districtListResponse?.districtList
          .filter((d: any) => d.status == "Active")
          .map((district: any) => ({
            key: district._id,
            label: district.districtName,
          })),
      );
    }
  }, [districtListResponse]);

  const handleCheckboxChange = (key: string, user: any) => {
    if (selectedRowKey === key) {
      setSelectedRowKey(null);
    } else {
      setSelectedRowKey(key);
      setSelectedUser(user);
    }
  };
  useEffect(() => {
    if (districtId) {
      dispatch(
        userActions.getUsersListRequest({
          districtId,
          page: 1,
          limit: 5,
          ...(Object.keys(searchTerms).length > 0 ? searchTerms : {}),
        }),
      );
      setCurrentPage(1);
    }
  }, [districtId, dispatch, searchTerms]);

  const handleMenuClick = ({ key }: { key: string }) => {
    const selected = districtListResponse.districtList?.find(
      (district: any) => district._id === key,
    );
    setSearchTerms({ ...searchTerms, districtId: key || "" });
    setDistrictId(key);
    setSelectedDistrict(selected?.districtName || null);
    setIsDropdownOpen(false);
    setIsDropdownClicked(true);
  };

  const handleReset = () => {
    if (authValues && authValues.tenantId && authValues.role !== "DISTRICT_ADMIN") {
      setSearchTerms((pre) => ({ ...pre, districtId: "" }));
      delete searchTerms.districtId;
      dispatch(
        userActions.getUsersListRequest({
          ...user,
          ...(Object.keys(searchTerms).length > 0 ? searchTerms : {}),
        }),
      );
      setSelectedDistrict(null);
      setDistrictId(null);
      setIsDropdownOpen(false);
      setIsDropdownClicked(false);
      setCurrentPage(1);
    }
  };
  const handleEditUserClick = (key: string) => {
    if (key) {
      navigate("editUsers", { state: { userId: key, role: selectedUser?.roleName } });
    }
  };
  const handleViewUserClick = (key: string) => {
    if (key) {
      navigate("viewUsers", { state: { userId: key, role: selectedUser?.roleName } });
    }
  };

  const handlePageChange = (page: number, pageSize?: number) => {
    setCurrentPage(page);
    setSelectedRowKey(null);

    const updatedUser = {
      ...user,
      page,
      limit: pageSize ?? user.limit,
      ...(Object.keys(searchTerms).length > 0 ? searchTerms : {}),
    };

    if (authValues.role === role.superAdmin) {
      setStateId(stateId);
      if (searchTerms.districtId) {
        dispatch(
          userActions.getUsersListRequest({
            districtId: searchTerms.districtId,
            ...updatedUser,
          }),
        );
      } else {
        delete searchTerms.districtId;
        dispatch(userActions.getUsersListRequest({ tenantId, ...updatedUser }));
      }
    }

    if (authValues.role === "STATE_ADMIN" || authValues.role === "STATE_MEMBER") {
      setStateId(stateId);
      if (districtId && isDropdownClicked) {
        dispatch(userActions.getUsersListRequest({ districtId, ...updatedUser }));
      } else if (stateId) {
        dispatch(userActions.getUsersListRequest({ stateId, ...updatedUser }));
      }
    }

    if (authValues.role === "DISTRICT_ADMIN" || authValues.role === "DISTRICT_MEMBER") {
      setStateId(districtId);
      dispatch(userActions.getUsersListRequest({ districtId, ...updatedUser }));
    }
  };

  const dropdownMenu = useMemo(() => {
    return {
      items: districtList,
      onClick: handleMenuClick,
      className: "dropdown-menu-scroll",
      selectedKeys: districtId ? [districtId] : [],
    };
  }, [districtList, districtId, handleMenuClick]);

  const handleColumnSearch = (
    selectedKey: string[],
    confirm: () => void,
    dataIndex: React.Key,
  ) => {
    confirm();
    const columnSearchText = selectedKey[0];
    const updatedSearchTerms = { ...searchTerms };

    if (columnSearchText && columnSearchText.trim() !== "") {
      updatedSearchTerms[dataIndex as string] = columnSearchText;
    } else {
      delete updatedSearchTerms[dataIndex as string];
    }

    setSearchTerms(updatedSearchTerms);
    setSearchedColumn(dataIndex as string);
    setCurrentPage(1);

    const searchPayload = {
      page: "1",
      limit: "5",
      ...updatedSearchTerms,
    };
    dispatch(userActions.getUsersListRequest(searchPayload));
  };
  const formRest = (clearFilters: () => void, dataIndex: DataIndex) => {
    clearFilters();
    const updatedSearchTerms = { ...searchTerms };
    delete updatedSearchTerms[dataIndex as string];
    setSearchTerms(updatedSearchTerms);
    setSearchedColumn("");
    setCurrentPage(1);
    const searchPayload = {
      ...user,
      ...updatedSearchTerms,
    };
    dispatch(userActions.getUsersListRequest(searchPayload));
  };

  const columnsSearch = (dataIndex: DataIndex): TableColumnType<Users> => {
    return getColumnSearchProps(
      dataIndex,
      searchedColumn,
      searchTerms,
      handleColumnSearch,
      formRest,
    ) as TableColumnType<Users>;
  };

  const columns: TableColumnsType<Users> = [
    {
      title: "",
      dataIndex: "_id",
      render: (_id, _) => {
        return (
          <>
            {
              <Checkbox
                className="list-page-checkbox"
                disabled={selectedRowKey !== null && selectedRowKey !== _id}
                checked={selectedRowKey === _id}
                onChange={() => handleCheckboxChange(_id, _)}
              />
            }
          </>
        );
      },
    },
    {
      title: "Name",
      dataIndex: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
      ...columnsSearch("name"),
      sortDirections: ["descend", "ascend"],
      render: (_, record) => <span>{record.name}</span>,
    },
    {
      title: "Email",
      dataIndex: "email",
      sorter: (a, b) => a.email.localeCompare(b.email),
      ...columnsSearch("email"),
      sortDirections: ["descend", "ascend"],
      render: (_, record) => <span>{record.email}</span>,
    },
    {
      title: "Role",
      dataIndex: "roleName",
      sorter: (a, b) => a.roleName.localeCompare(b.roleName),
      sortDirections: ["descend", "ascend"],
      render: (_, record) => <span>{record.roleName}</span>,
    },
    {
      title: "Phone Number",
      dataIndex: "phoneNumber",
      sorter: (a, b) => a.phoneNumber.localeCompare(b.phoneNumber),
      ...columnsSearch("phoneNumber"),
      sortDirections: ["descend", "ascend"],
      render: (_, record) => <span>{record.phoneNumber}</span>,
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (_, record) => <span>{record.status}</span>,
    },
    {
      title: "State",
      dataIndex: "stateName",
      render: (_, record) => <span>{record.stateName}</span>,
    },
    {
      title: (
        <div className="district-title">
          {districtList.length > 0 && (
            <div>
              <Dropdown
                menu={dropdownMenu}
                trigger={["click"]}
                open={isDropdownOpen}
                onOpenChange={(visible) => setIsDropdownOpen(visible)}
              >
                <a
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                >
                  <Space>
                    District
                    <DownOutlined />
                  </Space>
                </a>
              </Dropdown>
              {isDropdownClicked && (
                <IoCloseCircleOutline
                  onClick={(e) => {
                    e.stopPropagation();
                    handleReset();
                  }}
                />
              )}
            </div>
          )}
        </div>
      ),
      dataIndex: "districtIds",
      sorter: (a, b) => a.districtName.localeCompare(b.districtName),
      sortDirections: ["descend", "ascend"],
      render: (_, record) => {
        const districts = record.districtIds;

        if (!Array.isArray(districts) || districts.length === 0) {
          return <span>{record.districtName}</span>;
        }

        const first = districts[0];
        const rest = districts.slice(1);

        return (
          <>
            <Tag>{first.districtName}</Tag>
            {rest.length > 0 && (
              <Tooltip title={rest.map((d) => d.districtName).join(", ")}>
                <Tag style={{ marginLeft: "5px" }}>+{rest.length} more</Tag>
              </Tooltip>
            )}
          </>
        );
      },
    },
  ];
  useEffect(() => {
    if (districtListResponse && districtListResponse.isSuccess) {
      
    }
  }, [districtListResponse]);

  useEffect(() => {
    if (AUTHDATA) {
      try {
        const stateId = authValues?.stateId;
        const districtId = authValues?.districtId;
        const tenantId = authValues?.tenantId;
        if (authValues.role === role.superAdmin) {
          setStateId(tenantId);
          if (tenantId) {
            dispatch(userActions.getUsersListRequest({ tenantId, ...user }));
            dispatch(districtAction.listDistrictRequest(tenantId));
          }
        }
        if (authValues.role === "STATE_ADMIN" || authValues.role === "STATE_MEMBER") {
          setStateId(stateId);
          if (stateId) {
            dispatch(userActions.getUsersListRequest({stateId, ...user }));
          }
        }
        if (authValues.role === "DISTRICT_ADMIN" || authValues.role === "DISTRICT_MEMBER") {
          setStateId(districtId);
          dispatch(userActions.getUsersListRequest({ districtId, ...user }));
        }
      } catch (error) {}
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [AUTHDATA, dispatch, deleteUser.isSuccess]);

  useEffect(() => {
    if (usersList && usersList.isSuccess) {
      setTotalData(usersList?.usersList?.userCount);
      const formattedData = usersList?.usersList?.userList?.map((item: any) => ({
        _id: item?._id,
        name: item?.name,
        email: item?.email || "",
        userRoleId: item?.roleName || "",
        phoneNumber: item?.phoneNumber || "",
        status: item?.status ? "Active" : "Inactive",
        stateName: item?.stateName || "No data",
        roleName: item?.roleName || "",
        districtIds: item?.districtIds || [],
        districtName: item?.districtName || "No data",
      }));
      setListUsers(formattedData);
      setUserCount(usersList.usersList.userCount);
    }
  }, [usersList, authValues]);

  useEffect(() => {
    if (AUTHDATA) {
      const parsedData = JSON.parse(AUTHDATA);
      setStateId(parsedData.stateId);
      setDistrictId(parsedData.districtId);
      setTenantId(parsedData.tenantId);
      setUserRole(parsedData.role);
    }
    if (authValues && authValues.role !== role.superAdmin) {
      setDistrictList(
        authValues?.districtList.map((district: any) => ({
          key: district.districtId,
          label: district.districtName,
        })),
      );
    }
  }, [AUTHDATA, authValues]);

  useEffect(() => {
    sessionStorageRemove("USER_EDIT_VIEW_STATE");
    sessionStorageRemove("USER_VIEW_STATE");
  }, []);

  const handleAddUserClick = (e: any) => {
    
    if (e.key === "state") {
      navigate("/addNewStateUsers");
    } else if (e.key === "district") {
      navigate("/addNewDistrictUsers");
    }
  };

  const menuItems = [
    {
      key: "state",
      label: "State",
    },
    {
      key: "district",
      label: "District",
    },
  ];

  const menuItemsDistrict = [
    {
      key: "district",
      label: "District",
    },
  ];

  const handleDeleteUser = (key: any) => {
    dispatch(userActions.deleteUserRequest(key));
  };

  useEffect(() => {
    if (selectedRowKey) {
      const selectedUser = listUsers.find((user) => user._id === selectedRowKey);
      if (selectedUser) {
        setSelectedUserStatus(selectedUser.status);
      }
    }
  }, [selectedRowKey, listUsers]);

  useEffect(() => {
    if (deleteUser.isSuccess) {
      setSelectedRowKey(null);
    }
  }, [deleteUser.isSuccess]);

  const updateRequestData = (newSortOrder?: string) => {
    const updatedSortOrder = newSortOrder ?? userRequestData.sortOrder;

    const newRequestData: any = {
      ...userRequestData,
      limit: userListGenerated?.list?.userCount ?? 10000,
      sortField: userRequestData.sortField,
      sortOrder: updatedSortOrder,
    };
    if (userRole === "SUPER_ADMIN") {
      newRequestData.tenantId = tenantId;
    } else if (userRole === "STATE_ADMIN") {
      newRequestData.stateId = stateId;
    } else if (userRole === "DISTRICT_ADMIN") {
      newRequestData.districtId = districtId;
    }

    if (selectedDistrict) {
      newRequestData.districtName = selectedDistrict;
    }

    if(stateId){
      newRequestData.stateId = stateId;
    }

    setRequestData(newRequestData);
    dispatch(userActions.getGenerateUserRequest(newRequestData));
  };

  const handleGenerateTable = (type: string) => {
    setDownloading(true);
    setGenerateType(type);
    updateRequestData();
  };

  const handleDownload = async (type: string) => {
    if (userListGenerated.isSuccess && userListGenerated.isListLoaded) {
      try {
        let sortedData = [...userListGenerated.list.userList];
        sortedData = sortedData.filter((item) => item.roleName !== "Member");
        if (userRequestData.sortField) {
          sortedData.sort((a, b) => {
            const fieldA = a[userRequestData.sortField] || "";
            const fieldB = b[userRequestData.sortField] || "";

            if (userRequestData.sortOrder === "asc") {
              return fieldA.localeCompare(fieldB);
            } else {
              return fieldB.localeCompare(fieldA);
            }
          });
        }

        const filteredData = sortedData.filter(
          (item: any) => !selectedDistrict || item.districtName === selectedDistrict,
        );

        const transformedData = filteredData.map((item: any) => ({
          "First Name": item.firstName || "N/A",
          "Last Name": item.lastName || "N/A",
          Email: item.email || "N/A",
          Role: item.roleName || "N/A",
          "Phone Number": item.phoneNumber || "N/A",
          Status: item.status ? "Active" : "Inactive",
          State: item.stateName || "N/A",
          District: item?.districtIds?.map((i: any) => i.districtName).join(", ") || "No Data"
        }));

        if (type === "xls" && transformedData.length > 0) {
          GenerateXLS(transformedData, "userList");
        } else if (type === "pdf" && transformedData.length > 0) {
          GenerateOptimizedPdf(transformedData,"userList",{
            customColumnWidths:[50,50,150,80,70,50,50,260],
            autoScaling: true,
          });
        }
      } catch (error) {
      } finally {
        setTimeout(() => {
          setDownloading(false);
        }, 2000);
      }
      userListGenerated.isListLoaded = false;
    }
  };

  const handleTableSortChange = (sorter: any) => {
    let newSortOrder =
      sorter.order === "ascend" ? "asc" : sorter.order === "descend" ? "desc" : "";
    if (!newSortOrder) {
      newSortOrder = userRequestData.sortOrder === "asc" ? "desc" : "asc";
    }
    const updatedRequestData = {
      ...userRequestData,
      sortField: sorter.field,
      sortOrder: newSortOrder,
      limit: userListGenerated?.list?.userCount,
    };
    setRequestData(updatedRequestData);
    dispatch(userActions.getGenerateUserRequest(updatedRequestData));
  };

  useEffect(() => {
    if (generateType && userListGenerated.isSuccess && userListGenerated.isListLoaded) {
      handleDownload(generateType);
      setGenerateType("");
    }
  }, [userListGenerated.isSuccess, userListGenerated.isListLoaded, generateType, handleDownload]);

  return (
    <div className="list-page">
      <div className="top-container" style={{ display: "flex" }}>
        <div className="search-wrapper">
          <div>
            <h2>{totalData ? totalData : 0} Total</h2>
          </div>
        </div>
        <div className="icon-container">
          <Tooltip title="Generate excel">
            <span>
              <BsFiletypeXls
                className="react-icon"
                cursor="pointer"
                size={25}
                onClick={!downloading ? () => handleGenerateTable("xls") : undefined}
              />
            </span>
          </Tooltip>
          <Tooltip title="Generate pdf">
            <span>
              <MdOutlinePictureAsPdf
                className="react-icon"
                size={25}
                cursor="pointer"
                onClick={!downloading ? () => handleGenerateTable("pdf") : undefined}
              />
            </span>
          </Tooltip>
        </div>
        {hasAccess(authValues, [], access.CREATE) && (
          <Dropdown
            menu={{
              items: (userAccess === "DISTRICT ADMIN" || userAccess === "DISTRICT MEMBER") ? menuItemsDistrict : menuItems,
              onClick: handleAddUserClick,
            }}
            trigger={["click"]}
            getPopupContainer={(triggerNode) => triggerNode.parentNode as HTMLElement}
          >
            <Button className="createStateBtn">
              Add New User <DownOutlined />
            </Button>
          </Dropdown>
        )}
      </div>

      <div className="table-wrapper">
        {selectedRowKey !== null && (
          <div className="icon-wrapper">
            <div className="selected-row
            
            ">
              {hasAccess(authValues, [], access.EDIT) && (
                <Tooltip title="Edit">
                  <FaEdit
                    className="edit-icon"
                    onClick={() => handleEditUserClick(selectedRowKey)}
                  />
                </Tooltip>
              )}
              {hasAccess(authValues, [], access.VIEW) && (
                <Tooltip title="View">
                  <AiOutlineEye
                    className="view-icon"
                    onClick={() => handleViewUserClick(selectedRowKey)}
                  />
                </Tooltip>
              )}
            </div>
            {hasAccess(authValues, [], access.DELETE) &&
              (selectedUserStatus === "Active" ? (
                <Tooltip title="Delete">
                  <IoTrashOutline
                    className="icon-delete-icon"
                    onClick={() => handleDeleteUser(selectedRowKey)}
                  />
                </Tooltip>
              ) : (
                <Tooltip title="Restore">
                  <FaTrashRestore
                    className="icon-restore-icon"
                    onClick={() => handleDeleteUser(selectedRowKey)}
                  />
                </Tooltip>
              ))}
          </div>
        )}
        <Table
          className={selectedRowKey !== null ? "hide-header" : ""}
          rowKey="_id"
          columns={columns}
          pagination={false}
          onChange={handleTableSortChange}
          showSorterTooltip={{ target: "sorter-icon" }}
          dataSource={listUsers}
          scroll={{ x: "max-content" }}
          rowClassName={(record) => (selectedRowKey === record.key ? "selectedRow" : "")}
        />
      </div>

      {userCount > Number(user.limit) && (
        <div className="paging-container">
          <Pagination
            total={userCount}
            defaultCurrent={currentPage}
            defaultPageSize={Number(user.limit)}
            callback={handlePageChange}
          />
        </div>
      )}
    </div>
  );
};

export default UsersList;
