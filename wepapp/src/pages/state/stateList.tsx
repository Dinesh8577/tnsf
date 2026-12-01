import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Button, Table, TableColumnsType } from "antd";
import { IoTrashOutline } from "react-icons/io5";
import { FaEdit } from "react-icons/fa";
import { Checkbox } from "antd";
import Pagination from '../../components/pagination';
import { useSelector, useDispatch } from 'react-redux';
import { stateAction } from '../../actions/stateAction';
import { createDate } from '../../services/helper';

interface DataType {
    key: React.Key;
    id: number;
    _id: number;
    stateName: string;
    stateCode: string;
    countryName: string;
    status: string;
    createdAt: string;
}
const StateList = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const stateList = useSelector((state: any) => state.listStateReducer);
    const stateDeleteResponse = useSelector((state: any) => state.deleteStateReducer);

    const authData = sessionStorage.getItem('AUTHDATA');
    useEffect(() => {
        if(!authData){
            navigate('/');
        }
    },[authData,navigate]);


    const [stateListData, setListState] = useState<DataType[]>([])
    const [selectedRowKey, setSelectedRowKeys] = useState<string | null>(null);
    const [searchText, setSearchText] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);
    const [stateId, setStateId] = useState<any>('');
    const [userRole, setUserRole] = useState('');

    const handleCheckboxChange = (key: string) => {
        if (selectedRowKey === key) {
            setSelectedRowKeys(null);
        } else {
            setSelectedRowKeys(key);
        }
    };

    const columns: TableColumnsType<DataType> = [
        {
            title: '',
            dataIndex: '_id',
            render: (_id) => {
                const isMatchingState = _id === stateId;
                const showCheckbox = (userRole === 'SUPER_ADMIN') || (userRole === 'STATE_ADMIN' && isMatchingState);
                return (
                    <>
                        {showCheckbox && <Checkbox
                            className='list-page-checkbox'
                            disabled={selectedRowKey !== null && selectedRowKey !== _id}
                            checked={selectedRowKey === _id}
                            onChange={() => handleCheckboxChange(_id)}
                        />}
                    </>
                )
            },
        },
        {
            title: 'State Code',
            dataIndex: 'stateCode',
            sorter: (a, b) => a.stateName.length - b.stateName.length,
            sortDirections: ['descend', 'ascend'],
            render: (_, record) => (
                <span>{record.stateCode}</span>
            ),
        },
        {
            title: 'State Name',
            dataIndex: 'stateName',
            sorter: (a, b) => a.stateName.length - b.stateName.length,
            sortDirections: ['descend', 'ascend'],
            render: (_, record) => (
                <span>{record.stateName}</span>
            ),
        },
        {
            title: 'Country Name',
            dataIndex: 'countryName',
            render: (_, record) => (
                <span>{record.countryName}</span>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            render: (_, record) => (
                <span>{record.status}</span>
            ),
        },
        {
            title: 'Created Date',
            dataIndex: 'createdAt',
            render: (_, record) => (
                <span>{createDate(record.createdAt)}</span>
            ),
        },
    ];

    const searchData = stateListData ? stateListData.filter((state: any) =>
        state.stateName.toLowerCase().includes(searchText.toLowerCase())
    ) : [];
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedData = searchData.slice(startIndex, endIndex);

    const handleOnPageChange = (page: number, size?: number) => {
        setCurrentPage(page);
        if (size) {
            setPageSize(size);
        }
        setSelectedRowKeys(null);
    };
    const handleCreateState = () => {
        navigate("createState");
    };

    const handleEditOnClick = () => {
        navigate("createState", { state: selectedRowKey })
    }

    const handleDeleteOnClick = () => {
        if(selectedRowKey){
            dispatch(stateAction.deleteStateRequest(selectedRowKey));
            setSelectedRowKeys(null);
        }   
    }

    useEffect(() => {
        if (stateList.isSuccess) {
            setListState(stateList.list);
        }
        if(stateDeleteResponse.isSuccess){
            location.reload();
        }
    }, [stateList,stateDeleteResponse]);

    useEffect(() => {
        if(authData)
        dispatch(stateAction.listStateRequest({}));
    }, [authData])

    useEffect(() => {
        if (authData) {
            const parsedData = JSON.parse(authData);
            setStateId(parsedData.stateId);
            setUserRole(parsedData.role)
        }
    }, [authData])

    return (
        <div className='list-page '>
            <div className='top-container'>
                <div className='search-wrapper'>
                    <div>
                        <h2>{searchData ? searchData.length : 0} Total</h2>
                    </div>
                </div>
                <Button className='create-State' onClick={handleCreateState}>Add New State</Button>
            </div>
            <div className='table-wrapper'>
                <div>
                    {selectedRowKey !== null &&  (
                        <div className="icon-wrapper">
                            <FaEdit className='edit-icon' onClick={handleEditOnClick} />
                            <IoTrashOutline className="delete-icon" onClick={handleDeleteOnClick}/>
                        </div>
                    )}
                </div>
                <Table
                    className={selectedRowKey !== null ? 'hide-header' : ''}
                    rowKey="id"
                    columns={columns}
                    pagination={false}
                    dataSource={paginatedData}
                    scroll={{ x: 'max-content' }}
                    rowClassName={(record) => (selectedRowKey === record.key ? 'selectedRow' : '')}
                />
            </div>
            {searchData.length > 10 && (
                <div className='paging-container'>
                      <Pagination
                        total={searchData.length}
                        defaultCurrent={currentPage}
                        defaultPageSize={pageSize}
                        callback={handleOnPageChange}
                    />
                </div>
            )}
        </div>
    );
};

export default StateList;
