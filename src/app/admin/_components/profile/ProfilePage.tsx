"use client";
import { CameraOutlined, EditOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, App, Avatar, Button, Col, DatePicker, Flex, Form, Input, Row, Select, Skeleton, Tag, Tooltip } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { useRef, useState, type ChangeEvent } from "react";
import { api } from "@/app/admin/_lib/apiClient";
import ChangePasswordModal from "./ChangePasswordModal";
import { PROFILE_KEY, pictureUrl, type Profile } from "./types";

type Values = { firstName: string; lastName: string; gender: string; dateOfBirth: Dayjs | null; phoneNumber: string; contactNumber: string };

const FORM_ID = "profile-form";
const GENDERS = ["Male", "Female", "Transgender"];
const PICTURE_MAX = 2 * 1024 * 1024;
const PICTURE_ACCEPT = "image/jpeg,image/png,image/gif,image/webp";
// The youngest allowed birth date: 18 years ago today (the user model's rule).
const latestBirthDate = () => dayjs().subtract(18, "year").endOf("day");

const STYLES = `
.profile-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:20px}
.profile-top h2{margin:0;font-size:20px}
.profile-head{display:flex;align-items:center;gap:20px;flex-wrap:wrap;margin-bottom:24px}
.profile-head h3{margin:0 0 4px;font-size:20px}
.profile-head p{margin:0;color:#555}
.profile-picture{position:relative;width:100px;height:100px}
.profile-picture .ant-btn{position:absolute;right:-4px;bottom:-4px}
.profile-card{border:1px solid #e8e8e8;border-radius:10px;padding:20px;max-width:900px}
.profile-card h3{margin:0 0 16px;font-size:17px}
`;

/** The old portal's Profile page: picture, name and role, personal information (edit / save / cancel) and Change Password. */
export default function ProfilePage() {
  const profile = useQuery({ queryKey: PROFILE_KEY, queryFn: ({ signal }) => api<Profile>("GET", "/api/account/profile", undefined, signal) });
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const save = useMutation({
    mutationFn: (v: Values) => api<Profile>("PATCH", "/api/account/profile", { ...v, dateOfBirth: v.dateOfBirth ? v.dateOfBirth.format("YYYY-MM-DD") : null }),
    onSuccess: (saved) => {
      message.success("Profile updated");
      queryClient.setQueryData(PROFILE_KEY, saved);
      // The header shows the name from the session.
      void queryClient.invalidateQueries({ queryKey: ["cms", "session"] });
      setIsEditing(false);
    },
    onError: (e) => { message.error(e.message); },
  });

  if (profile.isPending) return <Skeleton avatar active paragraph={{ rows: 8 }} />;
  if (profile.error) {
    return <Alert type="error" showIcon message="Could not load your profile." description={profile.error.message} action={<Button size="small" onClick={() => profile.refetch()}>Try again</Button>} />;
  }

  // Editing always starts from freshly fetched details, never a cached copy.
  const startEditing = async () => {
    const fresh = await profile.refetch();
    if (fresh.data) setIsEditing(true);
  };
  const p = profile.data;

  return (
    <div>
      <style>{STYLES}</style>
      <div className="profile-top">
        <h2>Account Settings</h2>
        <Button type="link" onClick={() => setIsPasswordOpen(true)}>Change Password</Button>
      </div>

      <div className="profile-head">
        <ProfilePicture profile={p} />
        <div>
          <h3>{`${p.firstName} ${p.lastName}`.trim()}</h3>
          <p>{p.roleName || "No role"}</p>
        </div>
      </div>

      <div className="profile-card">
        <h3>Personal Information</h3>
        <ProfileForm key={`${isEditing}-${profile.dataUpdatedAt}`} profile={p} isEditing={isEditing} isSaving={save.isPending} onSubmit={(v) => save.mutate(v)} />
        <Flex gap={8} justify="flex-end" wrap>
          {isEditing ? (
            <>
              <Button onClick={() => setIsEditing(false)} disabled={save.isPending}>Cancel</Button>
              <Button type="primary" htmlType="submit" form={FORM_ID} loading={save.isPending}>Save changes</Button>
            </>
          ) : (
            <Button type="primary" icon={<EditOutlined />} loading={profile.isRefetching} onClick={() => void startEditing()}>Edit profile</Button>
          )}
        </Flex>
      </div>

      <ChangePasswordModal open={isPasswordOpen} onClose={() => setIsPasswordOpen(false)} />
    </div>
  );
}

function ProfilePicture({ profile }: { profile: Profile }) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const upload = useMutation({
    mutationFn: (file: File) => {
      const body = new FormData();
      body.append("file", file);
      return api<{ pictureVersion: string }>("PUT", "/api/account/profile/picture", body);
    },
    onSuccess: () => {
      message.success("Profile picture updated");
      void queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
    },
    onError: (e) => { message.error(e.message); },
  });

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > PICTURE_MAX) {
      message.error("Pictures can be up to 2 MB. Choose a smaller picture.");
      return;
    }
    upload.mutate(file);
  };
  const initial = (profile.firstName || profile.email).charAt(0).toUpperCase();

  return (
    <div className="profile-picture">
      <Avatar size={100} src={profile.pictureVersion ? pictureUrl(profile.pictureVersion) : undefined} alt="Your profile picture" style={{ background: "#d9d9d9", color: "#000", fontSize: 40 }}>
        {initial}
      </Avatar>
      <Tooltip title="Change picture">
        <Button shape="circle" icon={<CameraOutlined />} aria-label="Change profile picture" loading={upload.isPending} onClick={() => input.current?.click()} />
      </Tooltip>
      <input ref={input} type="file" accept={PICTURE_ACCEPT} hidden onChange={onChange} />
    </div>
  );
}

type FormProps = { profile: Profile; isEditing: boolean; isSaving: boolean; onSubmit: (v: Values) => void };

function ProfileForm({ profile, isEditing, isSaving, onSubmit }: FormProps) {
  const [form] = Form.useForm<Values>();

  const empty = isEditing ? undefined : "No data available";
  const tenDigits = { pattern: /^\d{10}$/, message: "Enter a 10-digit number." };

  return (
    <Form<Values>
      id={FORM_ID} form={form} layout="vertical" requiredMark={false} validateTrigger="onBlur" disabled={!isEditing || isSaving}
      onFinish={onSubmit}
      initialValues={{
        firstName: profile.firstName, lastName: profile.lastName, gender: profile.gender || undefined,
        dateOfBirth: profile.dateOfBirth ? dayjs(profile.dateOfBirth) : null, phoneNumber: profile.phoneNumber, contactNumber: profile.contactNumber,
      }}
    >
      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Form.Item name="firstName" label="First Name" rules={[{ required: true, whitespace: true, message: "Enter your first name." }, { max: 50, message: "Use at most 50 characters." }]}>
            <Input autoComplete="given-name" autoFocus={isEditing} placeholder={empty} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="lastName" label="Last Name" rules={[{ required: true, whitespace: true, message: "Enter your last name." }, { max: 50, message: "Use at most 50 characters." }]}>
            <Input autoComplete="family-name" placeholder={empty} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="User Role">
            <Input value={profile.roleName} disabled placeholder="No data available" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="Email" extra={isEditing ? "Your e-mail address is your sign-in name and can't be changed here." : undefined}>
            <Input value={profile.email} disabled />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="gender" label="Gender" rules={[{ required: true, message: "Choose your gender." }]}>
            <Select placeholder={empty} options={GENDERS.map((g) => ({ value: g, label: g }))} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="dateOfBirth" label="Date of Birth" rules={[{ required: true, message: "Choose your date of birth." }]} extra={isEditing ? "You must be at least 18 years old." : undefined}>
            <DatePicker
              format="DD/MM/YYYY" style={{ width: "100%" }} placeholder={empty ?? "DD/MM/YYYY"}
              disabledDate={(d) => d.isAfter(latestBirthDate()) || d.year() < 1900} defaultPickerValue={latestBirthDate()}
            />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="phoneNumber" label="Phone Number" rules={[{ required: true, message: "Enter your phone number." }, tenDigits]}>
            <Input inputMode="numeric" maxLength={10} autoComplete="tel" placeholder={empty} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="contactNumber" label="Contact Number" rules={[{ pattern: /^\d{8,12}$/, message: "Enter 8 to 12 digits, or leave it empty." }]}>
            <Input inputMode="numeric" maxLength={12} placeholder={empty ?? "Optional"} />
          </Form.Item>
        </Col>
        {profile.stateName && (
          <Col xs={24} md={12}>
            <Form.Item label="User State">
              <Input value={profile.stateName} disabled />
            </Form.Item>
          </Col>
        )}
        {profile.districts.length > 0 && (
          <Col xs={24}>
            <Form.Item label="Assigned Districts">
              <Flex gap={4} wrap>{profile.districts.map((d) => <Tag key={d.id}>{d.name}</Tag>)}</Flex>
            </Form.Item>
          </Col>
        )}
      </Row>
    </Form>
  );
}
