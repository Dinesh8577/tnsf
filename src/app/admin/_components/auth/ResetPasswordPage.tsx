"use client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Alert, Button, Form, Input, Result, Spin } from "antd";
import { useState } from "react";
import { api } from "@/app/admin/_lib/apiClient";
import AuthFrame from "./AuthFrame";

/** The server's rule: at least 6 characters with a lowercase and an uppercase letter, a number and a special character. */
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[-!@#$%^&*()_+|~=`{}[\]:";'<>?,./]).{6,}$/;

export default function ResetPasswordPage() {
  const token = typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("token") ?? "";
  const [error, setError] = useState("");

  const check = useQuery({
    queryKey: ["admin", "reset-token", token],
    queryFn: () => api("GET", `/api/account/verify-reset-token?token=${encodeURIComponent(token)}`),
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
  });
  const save = useMutation({
    mutationFn: (newPassword: string) => api("POST", "/api/account/reset-password", { token, newPassword }),
    onError: (e) => setError(e.message || "We could not save the password. Please try again."),
  });

  if (!token || check.error) {
    return (
      <AuthFrame title="This link has expired">
        <Result status="warning" subTitle="The link to set a password is not valid any more. Ask for a new one." extra={<Button type="primary" href="/admin/forgotPassword/">Get a new link</Button>} />
      </AuthFrame>
    );
  }
  if (check.isPending) return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}><Spin size="large" /></div>;
  if (save.isSuccess) {
    return (
      <AuthFrame title="Password saved" subtitle="Your password has been set. You can sign in with it now.">
        <Button type="primary" block size="large" href="/admin/">Go to sign in</Button>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame title="Set a new password" subtitle="Your new password must be different from your earlier ones.">
      <Form layout="vertical" requiredMark={false} onFinish={(v) => { setError(""); save.mutate(v.newPassword); }}>
        {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
        <Form.Item name="newPassword" label="New password" extra="At least 6 characters, with a lowercase and an uppercase letter, a number and a special character." rules={[{ required: true, message: "Enter a new password" }, { pattern: PASSWORD_RULE, message: "Use at least 6 characters with lowercase, uppercase, a number and a special character" }]}>
          <Input.Password autoFocus autoComplete="new-password" onChange={() => setError("")} />
        </Form.Item>
        <Form.Item name="confirmPassword" label="Confirm password" dependencies={["newPassword"]} rules={[{ required: true, message: "Enter the password again" }, ({ getFieldValue }) => ({ validator: (_, value) => (!value || getFieldValue("newPassword") === value ? Promise.resolve() : Promise.reject(new Error("The two passwords do not match"))) })]}>
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block size="large" loading={save.isPending}>Save password</Button>
      </Form>
    </AuthFrame>
  );
}
