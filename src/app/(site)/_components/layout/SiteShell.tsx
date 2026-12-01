import type { ReactNode } from "react";
import Header from "./header";
import Footer from "./footer";
import BackToTop from "./BackToTop";
import { AnnouncementService } from "@/app/api/services/announcementService";
import { SiteSettingsService } from "@/app/api/services/siteSettingsService";
import AnnouncementModal from "./AnnouncementModal";

/** Header, main landmark, footer and the pop-up announcements around every public page, all from the website editor. */
export default async function SiteShell({ children }: { children: ReactNode }) {
  const [settings, announcements] = await Promise.all([SiteSettingsService.get(), AnnouncementService.live()]);
  return (
    <>
      <a href="#main" className="skip-link screen-reader-text">Skip to content</a>
      <Header settings={settings} />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      <BackToTop />
      {announcements.length > 0 && <AnnouncementModal key={announcements.map((a) => a.id + a.updatedAt).join()} announcements={announcements} />}
    </>
  );
}
