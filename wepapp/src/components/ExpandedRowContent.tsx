import React, { useState } from "react";
import { Select, Input, Button } from "antd";
import { EditOutlined } from "@ant-design/icons";
import { useDispatch } from "react-redux";
import { thulirAction } from "../actions/thulirAction";
import { membershipActions } from "../actions/membershipAction";
import { toast } from "react-toastify";
import { convertINDdata } from "../services/helper";
import { access, role } from "../actions/constants/common";
import { hasAccess } from "./permissionRoute";
import { formatPrice, formatDiscount } from "./formatPrice";

const { Option } = Select;
interface ExpandedRowContentProps {
  record: any;
  tableType: "SubscriptionTable" | "SubscriptionDashboardTable" | "MemberShip" | "Thulir" | "Member";
  authValues: any;
}

export const ExpandedRowContent = ({ record ,tableType ,authValues }:ExpandedRowContentProps) => {
  
  const dispatch = useDispatch();  

  const [status, setStatus] = useState(record.isActive ? "Active" : "Inactive");
  const [isEditable, setIsEditable] = useState(false);
  const [referenceId, setReferenceId] = useState(
    record.paymentReferenceId || "",
  );
  const [referenceIdError, setReferenceIdError] = useState(false);

  const handleStatusChange = (value: string) => {
    setStatus(value);
    if (value === "Active" && record.paymentStatus === "Pending") {
      setReferenceIdError(!referenceId);
    } else {
      setReferenceIdError(false);
    }
  };

  const handleReferenceChange = (value: string) => {
    setReferenceId(value);
    const isValid = /^[a-zA-Z0-9_\-\/]{10,30}$/.test(value);
    setReferenceIdError(!isValid);
  };

  const handleSave = () => {
    if (status === "Active" && record.paymentStatus === "Pending") {
      if (!/^[a-zA-Z0-9_\-\/]{10,30}$/.test(referenceId)) {
        setReferenceIdError(true);
        toast.error("Please enter a valid Reference Payment ID");
        return;
      }
    }
    const inputObject = {
      paymentReferenceId: referenceId,
      userId: record?._id,
      isActive: status === "Active" ? true : false,
    };
    if(tableType === "Thulir") {
        dispatch(thulirAction.updateThulirMemberStatus(inputObject));
    }else{
        dispatch(membershipActions.updateMembershipStatusRequest({id: record?._id, data: inputObject}));
    }     
    setIsEditable(false);
  };

  

  if(tableType === "SubscriptionTable" || tableType === "SubscriptionDashboardTable") {
    return(
      <div className="expandable-grid">
        <div className="expandable-grid-item">
          <b>Test Type:</b> {record.testType?.online ? "Online" : "Offline"}
        </div>
        <div className="expandable-grid-item">
          <b>Subscription Status:</b> {record.subscriptionStatus}
        </div>
        <div className="expandable-grid-item">
          <b>Number of Subscription:</b> {record.numberOfSubscription || 1}
        </div>
        <div className="expandable-grid-item">
          <b>Type:</b> {record.numberOfSubscription>1?"Bulk":"Single "}
        </div>

        <div className="expandable-grid-item">
          <b>Price:</b> {formatPrice(record.price)}
        </div>
        <div className="expandable-grid-item">
          <b>Discount Percentage:</b> {formatDiscount(record.discountPercentage) || 0}
        </div>
        <div className="expandable-grid-item">
          <b>Total Price:</b> { formatPrice(record.totalPrice) || formatPrice(record.price)}
        </div>
        <div className="expandable-grid-item">
          <b>Auto Renewal:</b> {record.autoRenewal ? "Yes" : "No"}
        </div>
        <div className="expandable-grid-item">
          <b>District:</b> {record.district}
        </div>
        <div className="expandable-grid-item">
          <b>State:</b> {record.state}
        </div>
        <div className="expandable-grid-item">
          <b>Start Date:</b> {record.startDate}
        </div>
        <div className="expandable-grid-item">
          <b>Expire Date:</b> {record.endDate}
        </div>
        {record.extendedDate ? (
          <div className="expandable-grid-item">
            <b>Extended Date:</b> {record.extendedDate}
          </div>): null}
      </div>
    )
  }
  
  return (  
    <div className="expandable-grid">
      {tableType === "MemberShip" && (
        <div className="expandable-grid-item">
          <b>Age:</b> {record.age}
        </div>
      )}
  
      <div className="expandable-grid-item">
        <b>{tableType === "Thulir" ? "Home Location:" : "Work Location:"}</b>{" "}
        {tableType === "Thulir" ? record.homeLocation : record.workLocation}
      </div>
  
      <div className="expandable-grid-item">
        <b>{tableType === "Thulir" ? "Home Name:" : "Residential Address:"}</b>{" "}
        {tableType === "Thulir" ? record.homeName : record.residentialAddress}
      </div>
  
      {tableType === "Member" && <div className="expandable-grid-item">
        <b>Guardian Name</b>{record.guardianName}
      </div>}
  
      <div className="expandable-grid-item">
        <b>{tableType === "Thulir" ? "Address:" : "Pin Code:"}</b>{" "}
        {tableType === "Thulir" ? record.address : record.pinCode}
      </div>
  
      <div
        className={`expandable-grid-item ${record.paymentStatus === "Pending" ? "payment-pending" : "payment-completed"}`}
      >
        <b>Payment Status:</b> {record.paymentStatus}
      </div>
  
      <div className="expandable-grid-item">
        <b>Razorpay Payment ID:</b> {record.razorpayPaymentId}
      </div>
  
      <div className="expandable-grid-item">
        <b>Razorpay Order ID:</b> {record.razorpayOrderId}
      </div>
  
      {tableType === "Thulir" && (
        <div className="expandable-grid-item">
          <b>Guide Teacher:</b> {record.guideTeacher}
        </div>
      )}
  
      {tableType === "Thulir" && (
        <div className="expandable-grid-item">
          <b>Registration Date:</b> {convertINDdata(record.registrationDate)}
        </div>
      )}
  
      <div className="expandable-grid-item">
        <b>Updated By:</b> {record.updatedBy}
      </div>
  
      <div className="expandable-grid-item">
        <b>Updated At:</b> {convertINDdata(record.updatedAt)}
      </div>
      {record.paymentReferenceId && (
        <div className="expandable-grid-item">
          <b>Reference Payment ID:</b> {record.paymentReferenceId}
        </div>
      )}
      <div className="expandable-grid-item">
        <b>Status:</b>
        {isEditable ? (
          <Select
            value={status}
            onChange={handleStatusChange}
            disabled={!isEditable}
            style={{ width: 120 }}
            autoFocus
          >
            <Option value="Active">Active</Option>
            <Option value="Inactive">Inactive</Option>
          </Select>
        ) : record.isActive ? (
          "Active"
        ) : (
          "inActive"
        )}
        {!isEditable && hasAccess(authValues,[],access.EDIT) ? (
          <EditOutlined
            onClick={() => setIsEditable(true)}
            style={{ color: "gray", cursor: "pointer" }}
            title="Edit"
          />
        ) : null}
      </div>
  
      {isEditable && record.paymentStatus === "Pending" && (
        <div className="expandable-grid-item">
          <b>Reference Payment ID:</b>
          <Input
            value={referenceId}
            onChange={(e) => handleReferenceChange(e.target.value)}
            placeholder="Enter reference payment ID"
            status={referenceIdError ? "error" : ""}
            style={{ width: 300, marginLeft: "1rem" }}
          />
        </div>
      )}
  
      {isEditable && (
        <div className="expandable-grid-item expandable-grid-initial">
          <Button className="reset-button" onClick={() => setIsEditable(false)}>
            Cancel
          </Button>
          <Button type="primary" onClick={handleSave}>
            Submit
          </Button>
        </div>
      )}
    </div>
  );

};
