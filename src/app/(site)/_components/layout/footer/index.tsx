import Link from "next/link";
import { Fragment } from "react";
import { SOCIAL_ICON, type SiteSettings } from "@/lib/siteSettings";

const LOGO = "/uploads/2024/12/TNSF-logo-white-1-1.png";

/** Footer in the theme's own markup (logo, Quick Links, Contact Us with social icons, copyright). */
export default function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer id="gr-footer" className="gr-footer-section">
      <div className="container">
        <div className="gr-footer-widget-content">
          <div className="row justify-content-around">
            <div className="col-lg-3 col-md-6">
              <div className="gr-footer-widget">
                <div className="logo-widget">
                  <div className="footer-logo">
                    <Link className="groser__logo-item" href="/"><img src={LOGO} alt="TNSF" /></Link>
                  </div>
                  <div className="logo-text" />
                </div>
              </div>
            </div>
            <div className="col-lg-3 col-md-6">
              <div className="gr-footer-widget headline">
                <div className="menu-widget ul-li-block">
                  <div id="nav_menu-1" className="footer-widget widget_nav_menu">
                    {settings.footerLinksTitle && <h2 className="title">{settings.footerLinksTitle}</h2>}
                    <div className="menu-quick-links-container">
                      <ul id="menu-quick-links" className="menu">
                        {settings.footerMenu.map((m) => (
                          <li key={m.label + m.href} className="menu-item"><Link href={m.href}>{m.label}</Link></li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-3 col-md-6">
              <div className="gr-footer-widget headline">
                <div className="address-widget">
                  {settings.contactTitle && <h3 className="gr-widget-title">{settings.contactTitle}</h3>}
                  <div className="gr-footer-address ul-li-block">{settings.address}</div>
                  <div className="footer-social ul-li">
                    <ul>
                      {settings.social.map((s, i) => (
                        <Fragment key={s.network + s.href}>
                          {i > 0 && " "}
                          <li><a href={s.href} aria-label={s.network[0].toUpperCase() + s.network.slice(1)}><i className={SOCIAL_ICON[s.network]} /></a></li>
                        </Fragment>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="gr-footer-copyright">
        <div className="container">
          <div className="gr-footer-copyright-content d-flex justify-content-center align-items-center">
            <div className="copyright-text">
              <div className="copyright-text">
                Copyright © {new Date().getFullYear()}&nbsp; <Link className="site-url" href="/">{settings.copyrightName}</Link>. All Rights Reserved.
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
