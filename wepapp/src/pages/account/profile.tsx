import React, { useEffect, useRef, useState } from "react";
import { Button, DatePicker, Flex, Form, Input, Select, Skeleton } from "antd";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { userActions } from "../../actions/userAction";
import ProfileImageUpload from "../../components/profileImageUpload";
import { FaEdit } from "react-icons/fa";
import dayjs from "dayjs";
import type { InputRef } from "antd";
import DistrictSelector from '../../components/users/formFields/districtSelector';
import { district } from '../../types';

interface ProfileImage {
  buffer: string;
  mimeType: string;
}

interface User {
  firstName?: string;
  lastName?: string;
  email?: string;
  gender?: string;
  dateOfBirth?: string;
  phoneNumber?: string;
  contactNumber?: string;
  roleName?: string;
  stateName?: string;
  districtName?: string;
  profileImage: ProfileImage;
  districtList: any;
}

const Profile: React.FC = () => {
  const dispatch = useDispatch();
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const AUTHDATA = sessionStorage.getItem("AUTHDATA");
  const authValue = AUTHDATA ? JSON.parse(AUTHDATA) : null;
  const fullName = encodeURIComponent(
    authValue ? `${authValue.firstName} ${authValue.lastName}` : "",
  );
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File>();
  const [user, setUser] = useState<User>();
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    contactNumber: "",
    phoneNumber: "",
  });
  const [isCancelClicked, setIsCancelClicked] = useState(false);
  // useRefs
  const firstNameRef = useRef<InputRef>(null);

  const upload = useSelector((state: any) => state.profileUpload);
  const profile = useSelector((state: any) => state.getProfile);
  const profileUpdate = useSelector((state: any) => state.updateProfile);

  useEffect(() => {
    if (profileUpdate.isSuccess) {
      disableEditMode();
    }
  }, [profileUpdate.isSuccess]);

  useEffect(() => {
    if (upload?.isSuccess && imageFile) {
      const newImageUrl = URL.createObjectURL(imageFile);
      setImageUrl(newImageUrl);
    }
  }, [upload?.isSuccess, imageFile]);

  useEffect(() => {
    if (!AUTHDATA) {
      navigate("/");
    }
  }, [navigate, AUTHDATA]);

  useEffect(() => {
    dispatch(userActions.getProfileRequest());
  }, [dispatch]);

  useEffect(() => {
    if (profile.error) {
      setError(profile.error);
      return;
    }
    if (profile.isSuccess && profile.profileData) {
      try {
        const userData = profile.profileData;

        const userProfile = {
          ...userData,
          dateOfBirth: userData?.dateOfBirth ? dayjs(userData?.dateOfBirth) : "",
        };
        setUser(userData);
        form.setFieldsValue(userProfile);
        if (userData.profileImage?.buffer) {
          const binaryString = atob(userData.profileImage.buffer);
          const buffer = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            buffer[i] = binaryString.charCodeAt(i);
          }
          const blob = new Blob([buffer], { type: userData.profileImage.mimeType });
          const url = URL.createObjectURL(blob);
          setImageUrl(url);
        }
      } catch (err) {
        setError("Error processing profile data");
      }
    }
  }, [profile.isSuccess, profile.profileData, profile.error, form]);

  // Clean up URLs on unmount
  useEffect(() => {
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [imageUrl]);

  useEffect(() => {
    if (profile.isSuccess && profile.profileData) {
      setUser(profile.profileData);
      setEditData({
        firstName: profile.profileData.firstName || "",
        lastName: profile.profileData.lastName || "",
        dateOfBirth: profile.profileData.dateOfBirth || "",
        gender: profile.profileData.gender || "",
        contactNumber: profile.profileData.contactNumber || "",
        phoneNumber: profile.profileData.phoneNumber || "",
      });
    }
  }, [profile.isSuccess, profile.profileData]);

  useEffect(() => {
    if (profileUpdate.isSuccess && profileUpdate.update) {
      setUser((prevUser) => ({
        ...prevUser,
        ...profileUpdate.update,
      }));
    }
  }, [profileUpdate.isSuccess, profileUpdate.update]);

  useEffect(() => {
    if(isEditing && firstNameRef.current) {
      firstNameRef.current.focus();
    }
  },[isEditing])

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen text-red-600">
        Error loading profile: {error}
      </div>
    );
  }

  const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditData({ ...editData, [name]: value });
  };
  
  const handleCancel = () => {
    setIsCancelClicked(true);
    if (user) {
      setEditData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        dateOfBirth: user.dateOfBirth || "",
        gender: user.gender || "",
        contactNumber: user.contactNumber || "",
        phoneNumber: user.phoneNumber || "",
      });
      form.setFieldsValue({
        firstName: user.firstName,
        lastName: user.lastName,
        dateOfBirth: user.dateOfBirth ? dayjs(user.dateOfBirth) : null,
        gender: user.gender,
        contactNumber: user.contactNumber,
        phoneNumber: user.phoneNumber,
      });
    }
    form.setFields([
      { name: 'contactNumber', errors: [] },
      { name: 'gender', errors: [] },
      { name: 'dateOfBirth', errors: [] },
    ]);
    disableEditMode();
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const formData = new FormData();
      formData.append("images", file);
      setImageFile(file);
      dispatch(userActions.profileIconUploadRequest(formData));
    }
  };

  const handleOnPasswordChange = () => {
    navigate("/updatePassword");
  };

  const enableEditMode = () => setIsEditing(true);
  const disableEditMode = () => setIsEditing(false);

  const handleSave = () => {
    dispatch(userActions.profileUpdateRequest(editData));
    if (!profileUpdate.isError) {
      enableEditMode();
    }
  };

  return (
    <div className="profile-page">
      <div className="account-settings">
        <h2 className="profileHeader">Account Settings</h2>
        <a className="change-password-link" onClick={handleOnPasswordChange}>
          Change Password
        </a>
      </div>
      <div className="profile-section">
        <div className="profile-header">
          <div className="profile-icon-container">
            {!profile.isLoading ? (
              <ProfileImageUpload
                imageUrl={
                  imageUrl ||
                  `https://ui-avatars.com/api/?name=${fullName}&size=150&background=f0f0f0&color=000000`
                }
                onImageChange={handleImageChange}
                imageType={user?.profileImage?.mimeType || "image/png"}
              />
            ) : (
              <div className="default-profile-icon">
                <Skeleton.Avatar active={true} size={100} shape="circle" />
              </div>
            )}
          </div>
          <div className="profile-info">
            <h3>
              {user?.firstName} {user?.lastName}
            </h3>
            <p className="role">{user?.roleName}</p>
          </div>
        </div>
        <div className="profile-details">
          <div className="profile-card">
            <h3>Personal Information</h3>
        
            <Form
              className="profile-form"
              form={form}
              requiredMark={false}
              layout="vertical"
              disabled={!isEditing}
              onFinish={handleSave}
            >
              {profile.isLoading ? (
                <div className="form-row">
                  <Skeleton.Input
                    active
                    style={{ width: "100%", marginBottom: 8 }}
                    size="large"
                    block
                  />
                  <Skeleton.Input active style={{ width: "100%" }} size="large" block />
                </div>
              ) : (
                <div className="form-row">
                  <Form.Item
                    label="First Name"
                    name="firstName"
                    rules={[{ required: true, message: "Please enter your first name" }]}
                  >
                    <Input name="firstName" onChange={handleOnChange} ref={firstNameRef}/>
                  </Form.Item>
                  <Form.Item
                    label="Last Name"
                    name="lastName"
                    rules={[{ required: true, message: "Please enter your last name" }]}
                  >
                    <Input
                      name="lastName"
                      placeholder="No Data Available"
                      onChange={handleOnChange}
                    />
                  </Form.Item>
                </div>
              )}
              {profile.isLoading ? (
                <div className="form-row">
                  <Skeleton.Input
                    active
                    style={{ width: "100%", marginBottom: 8 }}
                    size="large"
                    block
                  />
                  <Skeleton.Input active style={{ width: "100%" }} size="large" block />
                </div>
              ) : (
                <div className="form-row">
                  <Form.Item label="User Role" name="roleName">
                    <Input name="roleName" disabled />
                  </Form.Item>
                  <Form.Item label="Email" name="email">
                    <Input name="email" disabled />
                  </Form.Item>
                </div>
              )}
              {profile.isLoading ? (
                <div className="form-row">
                  <Skeleton.Input
                    active
                    style={{ width: "100%", marginBottom: 8 }}
                    size="large"
                    block
                  />
                  <Skeleton.Input active style={{ width: "100%" }} size="large" block />
                </div>
              ) : (
                <div className="form-row">
                  <Form.Item
                    label="Gender"
                    name="gender"
                    className="w-full"
                    rules={[{ required: true, message: "Please select your gender" }]}
                    required
                  >
                    {!isEditing ? (
                      <Input name="gender" placeholder="No Data Available" />
                    ) : (
                      <Select
                        className="w-full"
                        value={editData.gender}
                        onChange={(value) =>
                          setEditData((prev) => ({ ...prev, gender: value }))
                        }
                      >
                        <Select.Option value="Male">Male</Select.Option>
                        <Select.Option value="Female">Female</Select.Option>
                      </Select>
                    )}
                  </Form.Item>
                  <Form.Item
                    label="Date of Birth"
                    name="dateOfBirth"
                    className="w-full"
                    rules={[{ required: true, message: "Please select your date of birth" }]}
                  >
                    <DatePicker
                      className="w-full"
                      name="dateOfBirth"
                      width={100}
                      onChange={(value) =>
                        setEditData((prev) => ({
                          ...prev,
                          dateOfBirth: value ? value.format("YYYY-MM-DD") : "",
                        }))
                      }
                    ></DatePicker>
                  </Form.Item>
                </div>
              )}
              {profile.isLoading ? (
                <div className="form-row">
                  <Skeleton.Input
                    active
                    style={{ width: "100%", marginBottom: 8 }}
                    size="large"
                    block
                  />
                  <Skeleton.Input active style={{ width: "100%" }} size="large" block />
                </div>
              ) : (
                <div className="form-row">
                  <Form.Item
                    label="Phone Number"
                    name="phoneNumber"
                    rules={[
                      {
                        required: true,
                        message: "Phone number is required",
                      },
                      {
                        validator: (_, value) => {
                          if (!value || /^\d{10}$/.test(value)) {
                            return Promise.resolve();
                          }
                          return Promise.reject(
                            new Error("Please enter a valid 10-digit number"),
                          );
                        },
                      },
                    ]}
                  >
                    <Input name="phoneNumber" onChange={handleOnChange} />
                  </Form.Item>
                  <Form.Item
                    label="Contact Number"
                    name="contactNumber"
                    rules={[
                      {
                        required: true,
                        message: "Contact number is required",
                      },
                      {
                        validator: (_, value) => {
                          if (!value || /^\d{10}$/.test(value)) {
                            return Promise.resolve();
                          }
                          return Promise.reject(
                            new Error("Please enter a valid 10-digit number"),
                          );
                        },
                      },
                    ]}
                  >
                    <Input name="contactNumber" onChange={handleOnChange} />
                  </Form.Item>
                </div>
              )}
              {profile.isLoading ? (
            <div className="form-row">
              <Skeleton.Input active style={{ width: "100%", marginBottom: 8 }} size='large' block />
              <Skeleton.Input active style={{ width: "100%" }} size='large' block />
            </div>
          ) :
          (<div className="form-row">
          {user?.stateName && (
            <Form.Item 
              label="User State"
              name="stateName"
            >
              <Input  
                name="stateName" style={{ width: "100%" }}  className={user?.roleName === 'STATE ADMIN' ? 'small-input' : ''}
                placeholder={user.stateName ? user.stateName : 'No State Available'} disabled
              />
            </Form.Item>
          )}
          {
            Array.isArray(user?.districtList) && user?.districtList?.length !== 0 && (
              <DistrictSelector
               disabled={false}
               lockedToDistrict={true}
               districts={user?.districtList ?? []}
               onChange={() => {}}
               value={user?.districtList?.map((i) => i._id)}
               form={form}
              />
            )
          }
           </div>)}
            </Form>
            <div className="profileBtn">
              {isEditing || (profileUpdate.isError && !isCancelClicked) ? (
                <Flex gap="small" style={{ flexDirection: "row-reverse" }}>
                  <Button className="edit-button" type="primary" onClick={() => form.submit()}>
                    Save
                  </Button>
                  <Button className="edit-button" type="default" onClick={handleCancel}>
                    Cancel
                  </Button>
                </Flex>
              ) : (
                <Button className="edit-button" type="primary" onClick={enableEditMode}>
                  <FaEdit />
                  Edit
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
