"use client";
import { useMutation } from "@tanstack/react-query";
import { App, Button, Form, Input, Modal } from "antd";
import { signOut } from "@/app/admin/_components/signOut";
import { api } from "@/app/admin/_lib/apiClient";

type Values = { currentPassword: string; newPassword: string; confirmPassword: string };

const FORM_ID = "change-password-form";
// Same rule as the server (and the old portal).
const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[-!@#$%^&*()_+|~=`{}[\]:";'<>?,./]).{6,128}$/;

/** Change Password: checks the current password; afterwards every session ends, so the person signs in again. */
export default function ChangePasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { message } = App.useApp();
  const change = useMutation({
    mutationFn: (v: Values) => api("POST", "/api/account/change-password", v),
    onSuccess: () => {
      message.success("Password changed. Sign in again with your new password.");
      void signOut();
    },
    onError: (e) => { message.error(e.message); },
  });

  return (
    <Modal
      title="Change Password" open={open} onCancel={onClose} destroyOnHidden maskClosable={!change.isPending}
      footer={[
        <Button key="cancel" onClick={onClose} disabled={change.isPending}>Cancel</Button>,
        <Button key="save" type="primary" htmlType="submit" form={FORM_ID} loading={change.isPending}>Change password</Button>,
      ]}
    >
      <p>After the change you will be signed out everywhere and sign in again with the new password.</p>
      <PasswordForm onSubmit={(v) => change.mutate(v)} disabled={change.isPending} />
    </Modal>
  );
}

function PasswordForm({ onSubmit, disabled }: { onSubmit: (v: Values) => void; disabled: boolean }) {
  const [form] = Form.useForm<Values>();
  return (
    <Form<Values> id={FORM_ID} form={form} layout="vertical" requiredMark={false} validateTrigger="onBlur" disabled={disabled} onFinish={onSubmit}>
      <Form.Item name="currentPassword" label="Current Password" rules={[{ required: true, message: "Enter your current password." }]}>
        <Input.Password autoComplete="current-password" autoFocus />
      </Form.Item>
      <Form.Item
        name="newPassword" label="New Password"
        rules={[
          { required: true, message: "Enter a new password." },
          { pattern: STRONG_PASSWORD, message: "Use at least 6 characters with an upper-case letter, a lower-case letter, a number and a symbol." },
        ]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        name="confirmPassword" label="Confirm New Password" dependencies={["newPassword"]}
        rules={[
          { required: true, message: "Type the new password again." },
          ({ getFieldValue }) => ({
            validator: (_, value) => (!value || value === getFieldValue("newPassword") ? Promise.resolve() : Promise.reject(new Error("The new passwords do not match. Type the same new password twice."))),
          }),
        ]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
    </Form>
  );
}
