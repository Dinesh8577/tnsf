import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { TableColumnType, InputRef } from "antd";
import Pagination from "../../components/pagination";
import { FilterDropdownProps } from "antd/es/table/interface";
import { thulirAction } from "../../actions/thulirAction";
import { DashboardThulirMemberTable } from "../../components/dashboardTable";
import { getColumnSearchProps } from "../../components/columnSearch";
import { ThulirDataType } from "../../types/thulirTypes";

type DataIndex = keyof ThulirDataType;
const ThulirMembersList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const authData = sessionStorage.getItem("AUTHDATA");
  const ThulirFormMembersListResponse = useSelector(
    (state: any) => state.getThulirFormMembersList,
  );
  const ThulirStatusUpdate = useSelector((state: any) => state.updateThulirMemberStatus);
  const authValues = authData ? JSON.parse(authData) : "";
  const [thulirMembers, setThulirMembers] = useState<ThulirDataType[]>([]);
  const [totalData, setTotalData] = useState(0);
  const [searchedColumn, setSearchedColumn] = useState("");
  const [userCount, setUserCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerms, setSearchTerms] = useState<Record<string, string | undefined>>({});

  const user = {
    page: currentPage,
    limit: "5",
    tenantId: authValues?.tenantId,
  };

  useEffect(() => {
    if (!authData) {
      navigate("/");
    }
  }, [navigate, authData]);

  const handleOnPageChange = (page: number, pageSize?: number) => {
    setCurrentPage(page);

    dispatch(
      thulirAction.getThulirFormMembersList({
        ...user,
        page,
        limit: pageSize ?? pageSize,
        ...searchTerms,
      }),
    );
  };

  useEffect(() => {
    if (authData) {
      dispatch(thulirAction.getThulirFormMembersList(user));
    }
  }, [ThulirStatusUpdate.isSuccess]);

  useEffect(() => {
    if (ThulirFormMembersListResponse.isSuccess) {
      setTotalData(ThulirFormMembersListResponse?.thulirMemberList?.totalCount);
      const formattedData =
        ThulirFormMembersListResponse?.thulirMemberList?.paginatedResults?.map(
          (item: any) => ({
            _id: item?._id,
            email: item?.email,
            state: item?.state,
            district: item?.district,
            city: item?.city,
            schoolName: item?.schoolName,
            schoolType: item?.schoolType,
            homeLocation: item?.homeLocation,
            homeName: item?.homeName,
            registrationNumber: item?.registrationNumber,
            address: item?.address,
            guideTeacher: item?.guideTeacher,
            childCoordinatorName: item?.childCoordinatorName,
            districtCoordinatorName: item?.districtCoordinatorName,
            isActive: item?.isActive,
            paymentStatus: item?.paymentStatus || "Pending",
            razorpayPaymentId: item?.razorpayPaymentId || "No Data",
            razorpayOrderId: item?.razorpayOrderId || "No Data",
            registrationDate: item?.registrationDate,
            updatedAt: item?.updatedAt,
            uniqueId: item?.uniqueId,
            updatedBy: item?.updatedBy,
            paymentReferenceId: item.paymentReferenceId,
          }),
        );
      setThulirMembers(formattedData);
      setUserCount(ThulirFormMembersListResponse.thulirMemberList.totalCount);
    }
  }, [ThulirFormMembersListResponse]);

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

    dispatch(thulirAction.getThulirFormMembersList(searchPayload));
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

    dispatch(thulirAction.getThulirFormMembersList(updatedPayload));
  };

  const columnsSearch = (dataIndex: DataIndex): TableColumnType<ThulirDataType> => {
    return getColumnSearchProps(
      dataIndex,
      searchedColumn,
      searchTerms,
      handleColumnSearch,
      handleReset,
    ) as TableColumnType<ThulirDataType>;
  };

  return (
    <div className="list-page">
      <h2>{totalData ? totalData : 0} Total</h2>
      <>
        <DashboardThulirMemberTable
          tableType={"ThulirMember"}
          dataSource={thulirMembers}
          authValues={authValues}
          options={{
            columnsSearch: (dataIndex: string) =>
              columnsSearch(dataIndex as keyof ThulirDataType),
          }}
        />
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
      </>
    </div>
  );
};

export default ThulirMembersList;
