"use client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Alert, Button, Form, Input } from "antd";
import { useEffect, useState } from "react";
import { api } from "@/app/admin/_lib/apiClient";
import AuthFrame from "./AuthFrame";

/** Where a signed-in editor lands. */
const HOME = "/admin/website/pages";

export default function LoginPage() {
  const [error, setError] = useState("");

  // Someone who is already signed in goes straight to the website editor.
  const existing = useQuery({ queryKey: ["cms", "session"], queryFn: () => api("GET", "/api/cms/session"), retry: false, staleTime: 0 });
  useEffect(() => {
    if (existing.isSuccess) window.location.replace(HOME);
  }, [existing.isSuccess]);

  const login = useMutation({
    mutationFn: (v: { email: string; password: string }) => api("POST", "/api/account/login", { email: v.email.trim(), password: v.password }),
    onSuccess: () => {
      window.location.assign(HOME);
    },
    onError: (e) => setError(e.message || "We could not sign you in. Please try again."),
  });

  return (
    <AuthFrame title="Sign in" subtitle="Enter your email and password to edit the website.">
      <Form layout="vertical" requiredMark={false} onFinish={(v) => { setError(""); login.mutate(v); }} autoComplete="on">
        {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
        <Form.Item name="email" label="Email" rules={[{ required: true, message: "Enter your email address" }, { type: "email", message: "Enter a valid email address" }]}>
          <Input autoComplete="username" autoFocus inputMode="email" onChange={() => setError("")} />
        </Form.Item>
        <Form.Item name="password" label="Password" rules={[{ required: true, message: "Enter your password" }]}>
          <Input.Password autoComplete="current-password" onChange={() => setError("")} />
        </Form.Item>
        <div style={{ textAlign: "right", margin: "-8px 0 16px" }}><a href="/admin/forgotPassword/">Forgot password?</a></div>
        <Button type="primary" htmlType="submit" block size="large" loading={login.isPending || login.isSuccess}>Sign in</Button>
      </Form>
    </AuthFrame>
  );
}
