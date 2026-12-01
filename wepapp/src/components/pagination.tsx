import { Pagination } from "antd";
import { FC} from "react";

interface paginationProps {
    total: number;
    callback: any;
    defaultPageSize: any;
    defaultCurrent: number;
}

const Paginations: FC<paginationProps> = ({ total, callback, defaultPageSize, defaultCurrent }) => {   
    return (
        <div className={`pagination`}>
            <Pagination
                align="end"
                total={total}
                defaultPageSize={defaultPageSize}
                current={defaultCurrent}
                showSizeChanger={true}
                onChange={callback}
                pageSizeOptions={[5, 10, 25, 50]}
            />
        </div>
    )
}

export default Paginations;