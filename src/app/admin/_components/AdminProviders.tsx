"use client";
import "@ant-design/v5-patch-for-react-19";
import { QueryClientProvider } from "@tanstack/react-query";
import { App, ConfigProvider } from "antd";
import { useEffect, useState, type ReactNode } from "react";
import { installHttp } from "@/lib/clientHttp";
import { getQueryClient } from "@/app/admin/_lib/queryClient";

/**
 * Everything a native admin screen needs around it: the CSRF-aware fetch, the query cache and the antd theme / message
 * context. It renders nothing until mounted, because antd builds its styles in the browser (no server/client mismatch).
 */
export default function AdminProviders({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    installHttp();
    setMounted(true);
  }, []);
  if (!mounted) return null;
  return (
    <QueryClientProvider client={getQueryClient()}>
      <ConfigProvider theme={{ token: { colorPrimary: "#003563", borderRadius: 6, fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif" } }}>
        <App>{children}</App>
      </ConfigProvider>
    </QueryClientProvider>
  );
}
