import { Checkbox, Table, TableColumnsType, Dropdown, Menu, Button, Space } from "antd";
import Pagination from "./pagination";
import { RiArrowDropDownLine, RiArrowDropUpLine } from "react-icons/ri";
import { ExpandedRowContent } from "./ExpandedRowContent";
import { SubscriptionDataType, SubscriptionTableProps } from "../types/subscriptionTypes";
import { ThulirDataType, ThulirTableProps } from "../types/thulirTypes";
import { useState } from "react";
import { hasAccess } from "./permissionRoute";
import { access, role } from "../actions/constants/common";
import { CiFlag1 } from "react-icons/ci";
import { DownOutlined } from "@ant-design/icons";
import { IoCloseCircleOutline } from "react-icons/io5";



export const DashboardSubscriptionTable:React.FC<SubscriptionTableProps> = ({ 
    tableType,
    subscribeCount,
    chooseSubscriptionStatus,
    currentPage,
    pageSize,
    handleOnPageChange,
    authValues,
    optional,
  }) => {

    const TableTypes = {
        SubscriptionTable: "SubscriptionTable",
        SubscriptionDashboardTable: "SubscriptionDashboardTable"
    }
    const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([]);
    const [complaintFilter, setComplaintFilter] = useState<string>('');
    const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
    const [isDropdownClicked, setIsDropdownClicked] = useState<boolean>(false);
    
    const listComplaint = (key: string) => {
      setComplaintFilter(key);
      setIsDropdownClicked(key !== '');
      setIsDropdownOpen(false);
      if (optional?.listComplaints) {
        optional.listComplaints(key);
      }
    };

    const handleReset = () => {
      setComplaintFilter('');
      setIsDropdownClicked(false);
      if (optional?.listComplaints) {
        optional.listComplaints('');
      }
    };

    const dropdownMenu = {
      onClick: ({ key }: { key: string }) => listComplaint(key),
      items: [
        { key: 'Raised', label: 'Raised' },
        { key: 'Resolved', label: 'Resolved' },
        { key: 'Reset', label: 'Reset' },
      ],
    };

    const color = (key:string)=>{
      switch(key){
        case"":
        return key;
        case "Raised":
          return "red";
        case "Resolved":
          return "green";
      }

    }

    const columns: TableColumnsType<SubscriptionDataType> = [
      ...(tableType === TableTypes.SubscriptionDashboardTable
        ? []
        : [
            {
              title: "",
              dataIndex: "_id",
              render: (_: unknown, record: SubscriptionDataType) => {
                return (
                  <>
                    {
                      <Checkbox
                        className="list-page-checkbox"
                        disabled={
                          !!(
                            (optional?.determineStatus &&
                              record.subscriptionStatus !==
                                optional?.determineStatus) ||
                            (record.subscriptionStatus === "Approved" &&
                              optional?.determineStatus === "Approved" &&
                              optional?.selectedRowKey &&
                              optional?.selectedRowKey?.length === 1 &&
                              optional.selectedRowKey[0] !== record._id)
                          ) ||
                          (!hasAccess(authValues, [], access.APPROVE) &&
                            optional?.selectedRowKey &&
                            optional?.selectedRowKey?.length === 1 &&
                            optional.selectedRowKey[0] !== record._id)
                        }
                        checked={
                          !!(
                            optional?.selectedRowKey?.length &&
                            optional?.selectedRowKey.find(
                              (item) => item === record._id
                            )
                          )
                        }
                        onChange={() =>
                          optional?.handleCheckboxChange &&
                          optional.handleCheckboxChange(record)
                        }
                      />
                    }
                  </>
                );
              },
            },
          ]),
      {
        title: "Subscription UniqueId",
        dataIndex: "subUniqueId",
        ...(tableType == TableTypes.SubscriptionTable
          ? optional?.columnsSearch && optional?.columnsSearch("subUniqueId")
          : {}),
        render: (_, record) => <span>{record.subUniqueId}</span>,
      },
      {
        title: "Subscriber Name",
        dataIndex: "subscriberName",
        sorter:
          tableType == TableTypes.SubscriptionTable
            ? (a, b) => a.subscriberName.length - b.subscriberName.length
            : (a, b) => {
                const getNameParts = (name: any) => {
                  const parts = name.toLowerCase().trim().split(" ");
                  return {
                    firstName: parts[0] || "",
                    lastName: parts.slice(1).join(" ") || "",
                  };
                };

                const aName = getNameParts(a.subscriberName);
                const bName = getNameParts(b.subscriberName);

                const firstNameComparison = aName.firstName.localeCompare(
                  bName.firstName,
                  undefined,
                  { numeric: true, sensitivity: "base" }
                );

                if (firstNameComparison !== 0) {
                  return firstNameComparison;
                }

                const lastNameComparison = aName.lastName.localeCompare(
                  bName.lastName,
                  undefined,
                  { numeric: true, sensitivity: "base" }
                );

                if (lastNameComparison === 0) {
                  return a.subUniqueId.localeCompare(b.subUniqueId);
                }

                return lastNameComparison;
              },
        sortDirections: ["descend", "ascend"],
        ...(tableType == TableTypes.SubscriptionTable
          ? optional?.columnsSearch && optional?.columnsSearch("subscriberName")
          : {}),
        render: (_, record) => <span>{record.subscriberName}</span>,
      },
      {
        title: "Email",
        dataIndex: "email",
        ...(tableType == TableTypes.SubscriptionTable
          ? optional?.columnsSearch && optional?.columnsSearch("email")
          : {}),
        render: (_, record) => <span>{record.email}</span>,
      },
      {
        title: "Subscription",
        dataIndex: "subscription",
        ...(tableType == TableTypes.SubscriptionTable
          ? optional?.columnsSearch && optional?.columnsSearch("subscription")
          : {}),
        render: (_, record) => (
          <span>{record.subscriptionType || record.subscription}</span>
        ),
      },
      {
        title: "Subscription Type",
        dataIndex: "category",
        render: (_, record) => <span>{record.category}</span>,
      },
      {
        title: "Status",
        dataIndex: "status",
        render: (_, record) => <span>{record.status}</span>,
      },
      {
        title: "Subscription Status",
        dataIndex: "subscriptionStatus",
        render: (_, record) => <span>{record.subscriptionStatus}</span>,
      },
      ...tableType == TableTypes.SubscriptionTable ? [{
        title: (
          <div className="action-title">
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
                    Action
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
                  style={{ marginLeft: '8px', cursor: 'pointer' }}
                />
              )}
            </div>
          </div>
        ),
        dataIndex:"action",
        render: (_: any, record: SubscriptionDataType) => {
          // Filter based on complaint status if filter is active
          if (complaintFilter && complaintFilter !== '' && record.complaintStatus !== complaintFilter) {
            return null;
          }
          
          if(!record.complaintStatus) return <span></span>
          return(
            <span
            className="pointer"
            onClick={() => {
              optional?.showModal && optional?.showModal("Complaint",record as SubscriptionDataType);
            }}
            >
            <CiFlag1 fontSize={16} color={color(record.complaintStatus)} />
          </span>
        )
      },
      }]:[]
    ];
      
    const user = {
        page: currentPage,
        limit: 5,
    }
    
    return (
        <div className='table-wrapper memberShipList'>
            <Table
            rowKey={(record) => record._id.toString()}
            columns={columns}
            scroll={{ x: 'max-content' }}
            dataSource={
                tableType==TableTypes.SubscriptionDashboardTable ?chooseSubscriptionStatus.slice(
                (currentPage - 1) * pageSize, 
                currentPage * pageSize
            ):chooseSubscriptionStatus}
            pagination={false}
            showSorterTooltip={tableType==TableTypes.SubscriptionTable?{ target: 'sorter-icon' }:false}
            rowClassName={(record) => expandedRowKeys.includes(record._id) ? 'expanded-row-highlight' : ''}
            expandable={{
                expandedRowKeys: expandedRowKeys,
                onExpandedRowsChange: (keys) => setExpandedRowKeys([...keys]),
                expandedRowRender: (record:SubscriptionDataType) => <ExpandedRowContent record={record as SubscriptionDataType} tableType={tableType} authValues={""} />,
                expandIcon: ({ expanded, onExpand, record }) => (
                <span
                    className={`expand-icon  ${expanded ? 'expanded' : ''}`}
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
            />
            {subscribeCount > user.limit && (
            <div className='paging-container'>
                <Pagination
                total={subscribeCount}
                defaultCurrent={currentPage}
                defaultPageSize={pageSize}
                callback={handleOnPageChange}
                />
            </div>
            )}
        </div>
    )
}
export const DashboardThulirMemberTable: React.FC<ThulirTableProps> = ({
    tableType,
    dataSource,
    options,authValues
}) => {
    const user = {
        page: options?.currentPage,
        limit: 5,
    };
    const columns: TableColumnsType<ThulirDataType> = [
        {
            title: "Id",
            dataIndex: "uniqueId",
            sorter: (a,b) => a?.uniqueId?.localeCompare(b?.uniqueId),
            sortDirections: ["ascend","descend"],
            ...(options?.columnsSearch ? options?.columnsSearch("uniqueId") : {}),
            render: (_,record) => <span>{record.uniqueId}</span>
        },
        {
            title: 'Email',
            dataIndex: 'email',
            sorter: (a, b) => a.email.localeCompare(b.email),
            sortDirections: ['descend', 'ascend'],
            ...(options?.columnsSearch ? options.columnsSearch('email') : {}),
            render: (_, record) => <span>{record.email}</span>,
        },
        {
            title: 'Registration Number',
            dataIndex: 'registrationNumber',
            sorter: (a, b) => a.registrationNumber - b.registrationNumber,
            sortDirections: ['descend', 'ascend'],
            ...(options?.columnsSearch ? options.columnsSearch('registrationNumber') : {}),
            render: (_, record) => <span>{record.registrationNumber}</span>,
        },
        {
            title: 'District',
            dataIndex: 'district',
            sortDirections: ['descend', 'ascend'],
            ...(options?.columnsSearch ? options.columnsSearch('district') : {}),
            render: (_, record) => <span>{record.district}</span>,
        },
        {
            title: 'City',
            dataIndex: 'city',
            sortDirections: ['descend', 'ascend'],
            ...(options?.columnsSearch ? options.columnsSearch('city') : {}),
            render: (_, record) => <span>{record.city}</span>,
        },
        {
            title: 'School Name',
            dataIndex: 'schoolName',
            sortDirections: ['descend', 'ascend'],
            ...(options?.columnsSearch ? options.columnsSearch('schoolName') : {}),
            render: (_, record) => <span>{record.schoolName}</span>,
        },
        {
            title: 'Status',
            dataIndex: 'isActive',
            render: (_, record) => <span>{record.isActive ? 'Active' : 'Inactive'}</span>,
        },
    ];

    const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([]);
    return (
      <>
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
                <ExpandedRowContent
                  record={record}
                  tableType="Thulir"
                  authValues={authValues}
                />
              ),
              expandIcon: ({ expanded, onExpand, record }) => (
                <span
                  className={`expand-icon ${expanded ? "expanded" : ""}`}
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
            dataSource={
              tableType === "ThulirDashboard"
                ? dataSource.slice(
                    ((options?.currentPage || 1) - 1) * (options?.pageSize || 10),
                    (options?.currentPage || 1) * (options?.pageSize || 10),
                  )
                : dataSource
            }
            scroll={{ x: "max-content" }}
          />
        </div>
        {options?.total ||
        (0 > Number(user.limit) && tableType === "ThulirDashboard") ? (
          <div className="paging-container">
            <Pagination
              total={options?.total || 0}
              defaultCurrent={options?.currentPage || 1}
              defaultPageSize={options?.pageSize || 10}
              callback={options?.handleOnPageChange || (() => {})}
            />
          </div>
        ) : null}
      </>
    );
    
};

