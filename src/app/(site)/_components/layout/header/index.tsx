"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { useCart } from "@/app/(site)/_hooks/useCart";
import { useWishlist } from "@/app/(site)/_hooks/useWishlist";
import type { MenuItem } from "./menuData";
import type { SiteSettings } from "@/lib/siteSettings";
import Marquee from "./Marquee";

const LOGO = "/uploads/2024/12/TNSF-logo-white-1-1.png";
const isExternal = (href: string) => /^https?:\/\//i.test(href);
const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);

/** Same list markup as the theme's wp_nav_menu: `.menu-item`, `.dropdown`, `.dropdown-menu` and the arrow button. */
function NavList({ items, pathname, depth = 0 }: { items: MenuItem[]; pathname: string; depth?: number }) {
  return (
    <ul className={depth === 0 ? "nav navbar-nav clearfix" : "dropdown-menu clearfix"} id={depth === 0 ? undefined : undefined}>
      {items.map((it, idx) => {
        const active = it.href !== "#" && norm(it.href) === norm(pathname);
        const cls = ["menu-item", it.children ? "dropdown" : "", active ? "current-menu-item" : ""].filter(Boolean).join(" ");
        return (
          <Fragment key={it.label + it.href}>
          {idx > 0 && " "}
          <li className={cls}>
            {it.href === "#" ? <a href="#" onClick={(e) => e.preventDefault()}>{it.label}</a> : <Link href={it.href}>{it.label}</Link>}
            {it.children && (
              <>
                <NavList items={it.children} pathname={pathname} depth={depth + 1} />
              </>
            )}
          </li>
          </Fragment>
        );
      })}
    </ul>
  );
}

export default function Header({ settings }: { settings: SiteSettings }) {
  const MAIN_MENU = settings.mainMenu;
  const pathname = usePathname() || "/";
  const [sticky, setSticky] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = useCart().reduce((n, l) => n + l.qty, 0);
  const wishlistCount = useWishlist().length;

  // Sticky header after 250px of scroll (the theme's behaviour).
  useEffect(() => {
    const onScroll = () => setSticky(window.scrollY > 250);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The mobile menu locks page scroll through a body class, as the theme does; always cleaned up.
  useEffect(() => {
    document.body.classList.toggle("mobile_menu_overlay_on", menuOpen);
    return () => document.body.classList.remove("mobile_menu_overlay_on");
  }, [menuOpen]);
  useEffect(() => setMenuOpen(false), [pathname]);

  const toggle = () => setMenuOpen((o) => !o);
  const topLinks = (
    <ul>
      {settings.topLinks.map((l, i) => (
        <Fragment key={l.label + l.href}>
          {i > 0 && " "}
          <li>{isExternal(l.href) ? <a href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a> : <Link href={l.href}>{l.label}</Link>}</li>
        </Fragment>
      ))}
    </ul>
  );

  return (
    <>
      {settings.marquee.enabled && <Marquee text={settings.marquee.text} />}
      <header id="gr-header" className={`gr-header-section${sticky ? " sticky-on" : ""}`}>
        <div className="gr-header-search-cart-button-wrap">
          <div className="container">
            <div className="gr-header-search-cart-button-area d-flex align-items-center justify-content-between">
              <div className="gr-logo-wrapper">
                <div className="gr-brand-logo">
                  <Link className="groser__logo-item" href="/">
                    <img src={LOGO} alt="TNSF" />
                  </Link>
                </div>
                <div className="gr-brand-wrapper">
                  <h3 className="gr-brand-name">தமிழ்நாடு அறிவியல் இயக்கம் </h3>
                  <h3 className="gr-brand-name">TAMIL NADU SCIENCE FORUM (TNSF) </h3>
                </div>
              </div>

              <div className="gr-header-cart-wishlist-btn d-flex align-items-center">
                <div className="gr-header-top-list-area ul-li d-flex align-items-center">
                  <div className="gr-header-top-list">{topLinks}</div>
                </div>
                <div className="gr-header-action-btn">
                  <Link href="/my-account/" aria-label="My account"><button type="button"><i className="fas fa-user" /></button></Link>
                </div>
                <div className="gr-header-action-btn position-relative">
                  <Link href="/wishlist/" aria-label={`Wishlist, ${wishlistCount} items`}>
                    <button type="button"><i className="fas fa-heart" /></button>
                    <span className="top-tag position-absolute d-flex justify-content-center align-items-center">{wishlistCount}</span>
                  </Link>
                </div>
                <div className="gr-header-action-btn position-relative">
                  <Link href="/cart/" aria-label={`Cart, ${cartCount} items`}>
                    <button type="button" className="or-canvas-cart-trigger"><i className="fas fa-shopping-basket" /></button>
                    <span className="top-tag position-absolute d-flex justify-content-center align-items-center">{cartCount}</span>
                  </Link>
                </div>
                <div className="mobile_menu_button open_mobile_menu" onClick={toggle} role="button" aria-label="Open menu" aria-expanded={menuOpen} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && toggle()}>
                  <i className="fal fa-bars" />
                </div>
              </div>
            </div>
          </div>

          <div className="mobile_menu position-relative">
            <div className={`mobile_menu_wrap${menuOpen ? " mobile_menu_on" : ""}`}>
              <div className="mobile_menu_overlay open_mobile_menu" onClick={toggle} />
              <div className="mobile_menu_content">
                <div className="mobile_menu_close open_mobile_menu" onClick={toggle} role="button" aria-label="Close menu" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && toggle()}>
                  <i className="fal fa-times" />
                </div>
                <div className="m-brand-logo">
                  <Link className="groser__logo-item" href="/"><img src={LOGO} alt="TNSF" /></Link>
                </div>
                <div className="in-m-search">
                  <div className="gr-header-top-list">{topLinks}</div>
                </div>
                <nav className="mobile-main-navigation clearfix ul-li">
                  <MobileNav items={MAIN_MENU} pathname={pathname} />
                </nav>
              </div>
            </div>
          </div>
        </div>

        <div className="gr-header-menu-cta-area">
          <div className="container">
            <div className="gr-header-category-menu-cta d-flex justify-content-between align-items-center">
              <div className="gr-header-category-menu d-flex align-items-center">
                <div className="gr-header-menu-area">
                  <nav className="gr-main-navigation-area clearfix ul-li">
                    <NavList items={MAIN_MENU} pathname={pathname} />
                  </nav>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
      <div className="clearfix" />
    </>
  );
}

/** Mobile list: a sub-menu opens with its arrow button (the theme slides it open). */
function MobileNav({ items, pathname, depth = 0 }: { items: MenuItem[]; pathname: string; depth?: number }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <ul className={depth === 0 ? "nav navbar-nav clearfix" : "dropdown-menu clearfix"} style={depth > 0 ? { display: "block" } : undefined}>
      {items.map((it) => {
        const key = it.label + it.href;
        const active = it.href !== "#" && norm(it.href) === norm(pathname);
        return (
          <li key={key} className={["menu-item", it.children ? "dropdown" : "", active ? "current-menu-item" : ""].filter(Boolean).join(" ")}>
            {it.href === "#" ? <a href="#" onClick={(e) => e.preventDefault()}>{it.label}</a> : <Link href={it.href}>{it.label}</Link>}
            {it.children && (
              <>
                {open[key] && <MobileNav items={it.children} pathname={pathname} depth={depth + 1} />}
                <div className={`dropdown-btn${open[key] ? " toggle-open" : ""}`} onClick={() => setOpen((o) => ({ ...o, [key]: !o[key] }))} role="button" aria-label={`${it.label} submenu`} aria-expanded={!!open[key]}>
                  <span className="fas fa-arrow-right" />
                </div>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
