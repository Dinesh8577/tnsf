import React from 'react';
import { Input } from 'antd';
import { UserOutlined, EditOutlined } from '@ant-design/icons';

interface ProfileImageUploadProps {
  imageUrl: string | null;
  onImageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  imageType: string
}

const ProfileImageUpload: React.FC<ProfileImageUploadProps> = ({ imageUrl, onImageChange, }) => {
  return (
    <div className="profile-icon-section">
      {imageUrl ? (
        <div className="profile-image-wrapper">
          <img
            src={imageUrl}
            alt="Profile"
            className="profile-image"
          />
          <label htmlFor="image-upload" className="profile-edit-button">
            <EditOutlined className="profile-edit-icon-with-image" />
          </label>
          <Input
            id="image-upload"
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={onImageChange}
          />
        </div>
      ) : (
        <div className="profile-image-default">
          <UserOutlined className="No-img" />
          <label htmlFor="image-upload" className="profile-edit-button">
            <EditOutlined className="profile-edit-icon-no-image" />
          </label>
          <Input
            id="image-upload"
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={onImageChange}
          />
        </div>
      )}
    </div>
  );
};

export default ProfileImageUpload;
