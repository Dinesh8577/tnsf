"use client";
import { useMutation } from "@tanstack/react-query";
import { Alert, Button, Form, Input } from "antd";
import { useState } from "react";
import { api } from "@/app/admin/_lib/apiClient";
import AuthFrame from "./AuthFrame";

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");

  const send = useMutation({
    mutationFn: (email: string) => api("POST", "/api/account/forgot-password", { email: email.trim() }),
    onSuccess: (_d, email) => setSentTo(email.trim()),
    onError: (e) => setError(e.message || "We could not send the email. Please try again."),
  });

  if (sentTo) {
    return (
      <AuthFrame title="Check your email" subtitle={`We have sent a link to set a new password to ${sentTo}.`}>
        <p style={{ color: "#666" }}>The link works for a limited time. If it does not arrive in a few minutes, check your spam folder or send it again.</p>
        <Button block loading={send.isPending} onClick={() => send.mutate(sentTo)} style={{ marginBottom: 12 }}>Send the email again</Button>
        <a href="/admin/">Back to sign in</a>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame title="Forgot your password?" subtitle="Enter the email address of your account and we will send you a link to set a new password.">
      <Form layout="vertical" requiredMark={false} onFinish={(v) => { setError(""); send.mutate(v.email); }}>
        {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
        <Form.Item name="email" label="Email" rules={[{ required: true, message: "Enter your email address" }, { type: "email", message: "Enter a valid email address" }]}>
          <Input autoFocus autoComplete="username" inputMode="email" onChange={() => setError("")} />
        </Form.Item>
        <Button type="primary" htmlType="submit" block size="large" loading={send.isPending}>Send the link</Button>
        <div style={{ marginTop: 16 }}><a href="/admin/">Back to sign in</a></div>
      </Form>
    </AuthFrame>
  );
}
