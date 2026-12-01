import React, { useEffect } from 'react';
import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { productAction } from '../../actions/productAction';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import Pagination from '../../components/pagination';
import Loader from '../../components/loader';

interface DataType {
  key: React.Key;
  id: number;
  name: string;
  slug: string;
  parent: number;
  description: string;
  display: string;
  image: string | null;
  menu_order: number;
  count: number;
}

const ProductList: React.FC = () => {
  const dispatch = useDispatch();
  const authData = sessionStorage.getItem('AUTHDATA');


  const productList = useSelector((state: any) => state.getProduct);
  const isLoading = useSelector((state: any) => state.getProduct.isLoading); 
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(5)
  const [productData, setProductData] = React.useState<DataType[]>([]);

  const columns: ColumnsType<DataType> = [
    {
      title: 'Name',
      dataIndex: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      sortDirections: ['descend', 'ascend'],
      render:(text)=>text?text:'No Data'
    },
    {
      title: 'Slug',
      dataIndex: 'slug',
      sorter: (a, b) => a.slug.localeCompare(b.slug),
      sortDirections: ['descend', 'ascend'],
      render:(text)=>text?text:'No Data'
    },
    {
      title: 'Display',
      dataIndex: 'display',
      render:(text)=>text?text:'No Data'
    },
    {
      title: 'Count',
      dataIndex: 'count',
      render:(text)=>text?text:'No Data'
    },
    {
      title: 'Description',
      dataIndex: 'description',
      render:(text)=>text?text:'No Data'
    },
  ];

  useEffect(() => {
    if (productList && productList.isSuccess) {
      setCurrentPage(1);
    }
    if (authData) {
      dispatch(productAction.productGetRequest());
    }
  }, [dispatch, authData]);


  useEffect(() => {
    if(Array.isArray(productList)){
      const paginatedData = productList.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize )
      setProductData(paginatedData);
    }

  }, [currentPage, pageSize]);


  useEffect(() => {
    const totalPageCount = Math.ceil(productList && productList.length / pageSize);
    if (currentPage > totalPageCount) {
      setCurrentPage(totalPageCount);
    }
  }, [productList, currentPage, pageSize]);

  const handleOnPageChange = (page: number,pageSize?:number) => {
    setCurrentPage(Number(page));
    if(pageSize){
      setPageSize(pageSize)
    }
    dispatch(productAction.productGetRequest());
  }



  return (
    <div className='list-page'>
      <div className='top-container'>
        <div className='search-wrapper'></div>
      </div>
      <div>
        <h2 className='count'>{productList && productList.length} Total</h2>
      </div>
      {isLoading ? (
        <Loader /> 
      ) : (
        <>
          <Table rowKey='id' columns={columns} dataSource={productData} pagination={false} />
          <div className="paging-container">
            <Pagination
              total={productList && productList.length}
              defaultCurrent={currentPage}
              defaultPageSize={pageSize}
              callback={handleOnPageChange}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default ProductList;