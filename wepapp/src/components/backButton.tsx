import { Button } from "antd";
import { IoArrowBack } from "react-icons/io5";
import { FC} from "react";

interface backButtonProps {
  callback: any;

}
const BackButton: FC<backButtonProps> = ({callback}) => {
  return (
    <div>
      <Button type="primary" icon={<IoArrowBack />} onClick={callback}>
        Back
      </Button>
    </div>
  );
};

export default BackButton;
