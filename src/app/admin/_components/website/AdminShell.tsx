"use client";
import { AppstoreOutlined, ArrowLeftOutlined, FileTextOutlined, HomeOutlined, LogoutOutlined, MenuOutlined, NotificationOutlined, PictureOutlined, ShoppingOutlined, StarOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { Button, Layout, Menu, Result, Spin } from "antd";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ApiFailure, api } from "@/app/admin/_lib/apiClient";
import AdminProviders from "@/app/admin/_components/AdminProviders";
import { signOut } from "@/app/admin/_components/signOut";

const { Sider, Content, Header } = Layout;

/** Frame of the website editor: checks the caller may edit the site, then shows the side menu and the page. */
export default function AdminShell({ children }: { children: ReactNode }) {
  return (
    <AdminProviders>
      <Frame>{children}</Frame>
    </AdminProviders>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "";
  const session = useQuery({ queryKey: ["cms", "session"], queryFn: () => api<{ editor: { name: string } }>("GET", "/api/cms/session"), retry: false, staleTime: 60_000 });

  if (session.isPending) return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}><Spin size="large" /></div>;
  if (session.error) {
    const status = session.error instanceof ApiFailure ? session.error.status : 0;
    if (status === 401) return <Result status="403" title="Please sign in" subTitle="The website editor is for administrators. Sign in to the admin portal, then come back here." extra={<Button type="primary" href="/admin/">Go to sign in</Button>} />;
    if (status === 403 || status === 423) return <Result status="403" title="No access" subTitle="Only a super administrator can edit the website." extra={<Button href="/admin/">Back to admin</Button>} />;
    return <Result status="error" title="Could not open the editor" subTitle={session.error.message} extra={<Button onClick={() => session.refetch()}>Try again</Button>} />;
  }

  const selected = pathname.startsWith("/admin/website/products") ? "products" : pathname.startsWith("/admin/website/categories") ? "categories" : pathname.startsWith("/admin/website/reviews") ? "reviews" : pathname.startsWith("/admin/website/announcements") ? "announcements" : pathname.startsWith("/admin/website/media") ? "media" : pathname.startsWith("/admin/website/settings") ? "settings" : pathname.startsWith("/admin/website/home") ? "home" : "pages";

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider width={220} theme="light" breakpoint="lg" collapsedWidth={0} style={{ borderRight: "1px solid #eee" }}>
        <div style={{ padding: "18px 20px", fontWeight: 700, color: "#003563", fontSize: 16 }}>TNSF Website</div>
        <Menu
          mode="inline"
          selectedKeys={[selected]}
          items={[
            { key: "home", icon: <HomeOutlined />, label: <Link href="/admin/website/home">Home page</Link> },
            { key: "pages", icon: <FileTextOutlined />, label: <Link href="/admin/website/pages">All pages</Link> },
            { key: "settings", icon: <MenuOutlined />, label: <Link href="/admin/website/settings">Menu, footer &amp; notice</Link> },
            { key: "announcements", icon: <NotificationOutlined />, label: <Link href="/admin/website/announcements">Announcements</Link> },
            { key: "products", icon: <ShoppingOutlined />, label: <Link href="/admin/website/products">Products</Link> },
            { key: "categories", icon: <AppstoreOutlined />, label: <Link href="/admin/website/categories">Product categories</Link> },
            { key: "reviews", icon: <StarOutlined />, label: <Link href="/admin/website/reviews">Reviews</Link> },
            { key: "media", icon: <PictureOutlined />, label: <Link href="/admin/website/media">Media library</Link> },
            { type: "divider" },
            { key: "site", icon: <ArrowLeftOutlined />, label: <a href="/" target="_blank" rel="noopener noreferrer">View website</a> },
            { type: "divider" },
            { key: "signout", icon: <LogoutOutlined />, label: "Sign out", onClick: () => void signOut() },
          ]}
        />
      </Sider>
      <Layout>
        <Header style={{ background: "#fff", borderBottom: "1px solid #eee", display: "flex", justifyContent: "flex-end", alignItems: "center", padding: "0 24px", height: 52, lineHeight: "52px" }}>
          <span style={{ color: "#666", fontSize: 13 }}>Signed in as {session.data.editor.name}</span>
        </Header>
        <Content style={{ padding: 20, minWidth: 0 }}>{children}</Content>
      </Layout>
    </Layout>
  );
}
