"use client";
import { AppstoreOutlined, CrownOutlined, DashboardOutlined, ExportOutlined, FileTextOutlined, GlobalOutlined, HomeOutlined, LogoutOutlined, MenuOutlined, NotificationOutlined, PictureOutlined, ShoppingOutlined, StarOutlined, TeamOutlined, UserOutlined } from "@ant-design/icons";
import { useQuery } from "@tanstack/react-query";
import { Avatar, Button, Layout, Menu, Result, Spin, type MenuProps } from "antd";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ApiFailure, api } from "@/app/admin/_lib/apiClient";
import AdminProviders from "@/app/admin/_components/AdminProviders";
import { signOut } from "@/app/admin/_components/signOut";
import { PROFILE_KEY, pictureUrl, type Profile } from "@/app/admin/_components/profile/types";

const { Sider, Content, Header } = Layout;

// `isExternal`: opens in a new tab and is never the current page (View website).
type NavLink = { path: string; label: string; icon?: ReactNode; isExternal?: boolean };
type NavGroup = { key: string; label: string; icon: ReactNode; children: NavLink[] };

// Home page and Dashboard, the website editor in one group, then the old portal's Admin and Subscriptions groups and
// Profile (Sign out is added after it).
const NAV: (NavLink | NavGroup)[] = [
  { path: "/admin/website/home", label: "Home page", icon: <HomeOutlined /> },
  { path: "/admin/website/dashboard", label: "Dashboard", icon: <DashboardOutlined /> },
  {
    key: "website", label: "Website", icon: <GlobalOutlined />,
    children: [
      { path: "/admin/website/pages", label: "All pages", icon: <FileTextOutlined /> },
      { path: "/admin/website/settings", label: "Menu, footer & notice", icon: <MenuOutlined /> },
      { path: "/admin/website/announcements", label: "Announcements", icon: <NotificationOutlined /> },
      { path: "/admin/website/products", label: "Products", icon: <ShoppingOutlined /> },
      { path: "/admin/website/categories", label: "Product categories", icon: <AppstoreOutlined /> },
      { path: "/admin/website/reviews", label: "Reviews", icon: <StarOutlined /> },
      { path: "/admin/website/media", label: "Media library", icon: <PictureOutlined /> },
      { path: "/", label: "View website", icon: <ExportOutlined />, isExternal: true },
    ],
  },
  {
    key: "admin", label: "Admin", icon: <CrownOutlined />,
    children: [
      { path: "/admin/website/districts", label: "District List" },
      { path: "/admin/website/users", label: "Users List" },
    ],
  },
  {
    key: "Services", label: "Services", icon: <TeamOutlined />,
    children: [
      { path: "/admin/website/subscriptions", label: "Subscription List" },
      { path: "/admin/website/memberships", label: "Membership List" },
      { path: "/admin/website/thulir", label: "Thulir Members List" },
    ],
  },
  { path: "/admin/website/profile", label: "Profile", icon: <UserOutlined /> },
];

// Header titles of pages that sit under a menu entry but have a name of their own (as in the old portal).
const SUB_PAGE_TITLES: Record<string, string> = {
  "/admin/website/users/add-state": "Add New State User",
  "/admin/website/users/add-district": "Add New District User",
  "/admin/website/districts/add": "Add New District",
};

const isGroup = (item: NavLink | NavGroup): item is NavGroup => "children" in item;
const ALL_LINKS = NAV.flatMap((item) => (isGroup(item) ? item.children : [item])).filter((link) => !link.isExternal);

/** The menu entry for a path: the longest matching link, so "/admin/website/pages/123" selects "All pages". */
function currentLink(pathname: string): NavLink {
  const matches = ALL_LINKS.filter((link) => pathname === link.path || pathname.startsWith(`${link.path}/`));
  return matches.sort((a, b) => b.path.length - a.path.length)[0] ?? ALL_LINKS.find((link) => link.path === "/admin/website/pages")!;
}

const toItem = (link: NavLink) => ({
  key: link.path,
  icon: link.icon,
  label: link.isExternal ? <a href={link.path} target="_blank" rel="noopener noreferrer">{link.label}</a> : <Link href={link.path}>{link.label}</Link>,
});

const MENU_ITEMS: MenuProps["items"] = [
  ...NAV.map((item) => (isGroup(item) ? { key: item.key, icon: item.icon, label: item.label, children: item.children.map(toItem) } : toItem(item))),
  { key: "signout", icon: <LogoutOutlined />, label: "Sign out", onClick: () => void signOut() },
];

// The old portal's frame: grey side menu with the portal name, a white rounded header with the page title and the
// signed-in name, and the page on a white panel.
const STYLES = `
.admin-frame .ant-layout-sider,.admin-frame .ant-layout-sider .ant-menu{background:#f0f0f0}
.admin-frame .ant-layout-sider .ant-menu-inline{border-inline-end:0}
.admin-frame__brand{padding:18px 16px;text-align:center;font-weight:700;font-size:16px;color:#000}
.admin-frame__header{margin:10px 10px 0;padding:0 20px;background:#fff;border-radius:10px;display:flex;justify-content:space-between;align-items:center;gap:12px;height:auto;min-height:64px;line-height:1.3}
.admin-frame__title{margin:0;font-size:20px;font-weight:600;color:#000}
.admin-frame__user{display:flex;align-items:center;gap:10px;font-size:15px;font-weight:500;color:#000}
.admin-frame__avatar{border-radius:50%;line-height:0}
.admin-frame__avatar:focus-visible{outline:2px solid #1677ff;outline-offset:2px}
.admin-frame__content{margin:10px;padding:20px;background:#fff;border-radius:10px;min-width:0}
@media (max-width:480px){.admin-frame__header{padding:10px 14px}.admin-frame__title{font-size:17px}.admin-frame__welcome{display:none}.admin-frame__content{padding:12px}}
`;

/** Frame of the admin: checks the caller may edit the site, then shows the side menu, the header and the page. */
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
  // Only for the header picture: without it the avatar shows the first letter of the name.
  const profile = useQuery({ queryKey: PROFILE_KEY, queryFn: ({ signal }) => api<Profile>("GET", "/api/account/profile", undefined, signal), retry: false, staleTime: 5 * 60_000, enabled: session.isSuccess });

  if (session.isPending) return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}><Spin size="large" /></div>;
  if (session.error) {
    const status = session.error instanceof ApiFailure ? session.error.status : 0;
    if (status === 401) return <Result status="403" title="Please sign in" subTitle="The website editor is for administrators. Sign in to the admin portal, then come back here." extra={<Button type="primary" href="/admin/">Go to sign in</Button>} />;
    if (status === 403 || status === 423) return <Result status="403" title="No access" subTitle="Only a super administrator can edit the website." extra={<Button href="/admin/">Back to admin</Button>} />;
    return <Result status="error" title="Could not open the editor" subTitle={session.error.message} extra={<Button onClick={() => session.refetch()}>Try again</Button>} />;
  }

  const current = currentLink(pathname);
  const openGroup = NAV.find((item) => isGroup(item) && item.children.includes(current));
  const title = SUB_PAGE_TITLES[pathname.replace(/\/+$/, "")] ?? current.label;
  const name = session.data.editor.name;

  return (
    <Layout className="admin-frame" style={{ minHeight: "100vh", background: "#f0f0f0" }}>
      <style>{STYLES}</style>
      <Sider width={220} theme="light" breakpoint="lg" collapsedWidth={0}>
        <div className="admin-frame__brand">TNSF Admin Portal</div>
        <Menu mode="inline" selectedKeys={[current.path]} defaultOpenKeys={openGroup && isGroup(openGroup) ? [openGroup.key] : []} items={MENU_ITEMS} />
      </Sider>
      <Layout style={{ background: "#f0f0f0" }}>
        <Header className="admin-frame__header">
          <h1 className="admin-frame__title">{title}</h1>
          <div className="admin-frame__user">
            <span className="admin-frame__welcome">Welcome, {name}</span>
            <Link href="/admin/website/profile" aria-label={`Your profile (signed in as ${name})`} className="admin-frame__avatar">
              <Avatar src={profile.data?.pictureVersion ? pictureUrl(profile.data.pictureVersion) : undefined} alt="" style={{ background: "#d9d9d9", color: "#000" }}>{name.charAt(0).toUpperCase()}</Avatar>
            </Link>
          </div>
        </Header>
        <Content className="admin-frame__content">{children}</Content>
      </Layout>
    </Layout>
  );
}
