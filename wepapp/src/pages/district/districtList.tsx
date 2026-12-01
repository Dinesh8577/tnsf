import React, { useEffect, useState } from 'react';
import { Button, Input, Table, TableColumnsType, Tooltip } from "antd";
import { IoTrashOutline } from "react-icons/io5";
import { FaTrashRestore } from "react-icons/fa";
import { FaEdit } from "react-icons/fa";
import { Checkbox } from "antd";
import Pagination from '../../components/pagination';
import { useSelector, useDispatch } from 'react-redux';
import { districtAction } from '../../actions/districtAction';
import { useNavigate } from 'react-router-dom';
import { createDate } from '../../services/helper';
import { access, role } from '../../actions/constants/common';
import { hasAccess } from '../../components/permissionRoute';

const DistrictList = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const authData = sessionStorage.getItem('AUTHDATA')
    useEffect(() => {
        if (authData === null) {
            navigate('/');
        }
    }, [authData,navigate]);

    const districtList = useSelector((state: any) => state.listDistrictReducer.districtList);
    const List = useSelector((state: any) => state.listDistrictReducer);
    const deleteDistrictResponse = useSelector((state: any) => state.deleteDistrictReducer);

    const authValues = authData ? JSON.parse(authData) : '';                                                                                                                                        

    const [selectedRowKeys, setSelectedRowKeys] = useState<string | null>(null);
    const [searchText, setSearchText] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [user, setUser] = useState<any>({
        page: "1",
        limit: "5",
    });
    const[pageSize,setPageSize]=useState(user.limit);
    const selectedDistrict = districtList?.find((i: any) => i._id === selectedRowKeys);


    interface DataType {
        key: React.Key;
        id: number;

        stateCode: string;
        countryName: string;
        status: string;
        createdAt: string;

        districtCode: string;
        districtName: string;
        stateName: string;
    }

    const handleCheckboxChange = (key: string) => {
        if (selectedRowKeys === key) {
            setSelectedRowKeys(null);
        } else {
            setSelectedRowKeys(key);
        }  
    };

    const columns: TableColumnsType<DataType> = [
        {
            title: '',
            dataIndex: '_id',
            key:'_id',
            render: (id) => (
                (hasAccess(authValues,[role.superAdmin,role.stateAdmin,role.stateMember],[access.EDIT,access.DELETE])) && <Checkbox
                    className='list-page-checkbox'
                    disabled={selectedRowKeys !== null && selectedRowKeys !== id}
                    checked={selectedRowKeys === id}
                    onChange={() => handleCheckboxChange(id)}
                />
            ),
        },
        {
            title: 'District Code',
            dataIndex: 'districtCode',
            key:'districtCode',
            sorter: (a, b) => a.districtCode.localeCompare(b.districtCode),
            sortDirections: ['descend', 'ascend'],
            render: (_, record) => (
                <span>{record.districtCode}</span>
            ),
        },
        {
            title: 'District Name',
            dataIndex: 'districtName',
            key:'districtName',
            sorter: (a, b) => a.districtName.localeCompare(b.districtName),
            sortDirections: ['descend', 'ascend'],
            render: (_, record) => (
                <span>{record.districtName}</span>
            ),
        },
        {
            title: 'State Name',
            dataIndex: 'stateName',
            key:'stateName',
            render: (_, record) => (
                <span>{record.stateName}</span>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key:'status',
            render: (_, record) => (
                <span>{record.status}</span>
            ),
        },
        {
            title: 'Created Date',
            dataIndex: 'createdDate',
            key:'createdDate',
            render: (_, record) => (
                <span>{createDate(record.createdAt)}</span>
            ),
        },
    ];

    const searchData = districtList ? districtList.filter((district: any) => {
        if (searchText === "") return true;
        
        const searchLower = searchText.toLowerCase();
        return (
            (district.districtCode && district.districtCode.toLowerCase().startsWith(searchLower)) ||
            (district.districtName && district.districtName.toLowerCase().startsWith(searchLower))
        );
    }) : [];
    const startIndex = (currentPage - 1) *pageSize;
    const endIndex = startIndex +pageSize;
    const paginatedData = searchData.slice(startIndex, endIndex);

    const handleOnPageChange = (page: string,size:number) => {
        setCurrentPage(Number(page));
        if(size){
            setPageSize(size);
        }
        setSelectedRowKeys(null);
    };

    const handleAddDistrict = () => {
        navigate('createDistrict')
    }

    const handleEditOnClick = () => {
        navigate("editDistrict", { state: selectedRowKeys })
    }
    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchText(e.target.value);
        setCurrentPage(1); 
    };

    useEffect(() => {
         if (List && List.isSuccess) {
             setCurrentPage(1);
         }
         if(authData){
             dispatch(districtAction.listDistrictRequest(authValues.tenantId))
         } 
    }, [dispatch])

    const handleDelete = () => {
        if(selectedRowKeys){
            setIsDeleting(true);
            dispatch(districtAction.deleteDistrictRequest(selectedRowKeys));
            setSelectedRowKeys(null);
            setIsDeleting(false);
        }
    }

    useEffect(() => {
        if(deleteDistrictResponse && deleteDistrictResponse.isSuccess){
           dispatch(districtAction.listDistrictRequest(authValues.tenantId))  
        }                                                                               

    },[deleteDistrictResponse])

    return (
        <div className='list-page'>
            <div className='top-container'>
                <div className='search-wrapper'>
                    <Input.Search
                        className='search-input'
                        placeholder='Search Here'
                        value={searchText}
                        onChange={handleSearch}
                    />
                    <div>
                        <h3 className='count'>{searchData && searchData.length} Total</h3>
                    </div>
                </div>
                {hasAccess(authValues,[role.stateAdmin,role.stateMember,role.superAdmin],access.CREATE) &&<Button className='create-State' onClick={handleAddDistrict}>Add New District</Button>}
            </div >
            <div className='table-wrapper'>
                <div>
            {selectedRowKeys !== null && selectedDistrict && !isDeleting && (
                <div className="icon-wrapper" style={{ justifyContent: selectedDistrict.status === "Active" && hasAccess(authValues, [role.superAdmin, role.stateAdmin, role.stateMember], access.EDIT) ? "space-between": "flex-end"}}>
                  {hasAccess(authValues, [role.superAdmin, role.stateAdmin, role.stateMember], access.EDIT) &&
                    selectedDistrict.status === "Active" && (
                      <Tooltip title="Edit">
                        <FaEdit className="icon edit-icon" onClick={handleEditOnClick} />
                      </Tooltip>
                  )}
                  {hasAccess(authValues, [role.superAdmin, role.stateAdmin, role.stateMember], access.DELETE) && (
                    selectedDistrict.status === "Active" ? (
                      <Tooltip title="Delete">
                        <IoTrashOutline className="icon delete-icon" onClick={handleDelete} />
                      </Tooltip>
                    ) : (
                      <Tooltip title="Restore">
                        <FaTrashRestore className="icon restore-icon" onClick={handleDelete} />
                      </Tooltip>
                    )
                  )}
                </div>
            )}

                </div>
                <Table
                    className={selectedRowKeys !== null ? 'hide-header' : ''}
                    rowKey="_id"
                    columns={columns}
                    pagination={false}
                    showSorterTooltip={{ target: 'sorter-icon' }}
                    dataSource={paginatedData}
                    scroll={{ x: 'max-content' }}
                    rowClassName={(record) => (selectedRowKeys === record.key ? 'selectedRow' : '')}
                />
            </div>
            {searchData.length > Number(user.limit) && (
                <div className='paging-container'>
                    <Pagination
                        total={searchData.length}
                        defaultCurrent={currentPage}
                        defaultPageSize={Number(user.limit)}
                        callback={handleOnPageChange}
                    />
                </div>
            )}
        </div>
    );
};

export default DistrictList;
