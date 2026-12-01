import { HERO_SLIDES, type HeroSlide } from "@/utils/data/heroSlides";
import { FOOTER_MENU, MAIN_MENU, type MenuItem } from "@/app/(site)/_components/layout/header/menuData";

/** Header, footer and notice-strip content that the website editor can change. Shared by the server and the editor UI. */
export type TopLink = { label: string; href: string };
export type SocialLink = { network: SocialNetwork; href: string };
export const SOCIAL_NETWORKS = ["facebook", "twitter", "youtube", "instagram", "linkedin", "whatsapp"] as const;
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];
export const SOCIAL_ICON: Record<SocialNetwork, string> = {
  facebook: "fab fa-facebook-f",
  twitter: "fab fa-twitter",
  youtube: "fab fa-youtube",
  instagram: "fab fa-instagram",
  linkedin: "fab fa-linkedin-in",
  whatsapp: "fab fa-whatsapp",
};

/** What the editor can change on a home banner slide; positions, colours and animation stay as designed. */
export type HeroContent = { image: string; label: string; quote: string };

export type SiteSettings = {
  heroSlides: HeroContent[];
  marquee: { enabled: boolean; text: string };
  topLinks: TopLink[];
  mainMenu: MenuItem[];
  footerLinksTitle: string;
  footerMenu: MenuItem[];
  contactTitle: string;
  address: string;
  social: SocialLink[];
  copyrightName: string;
};

export const DEFAULT_HERO: HeroContent[] = HERO_SLIDES.map((s) => ({ image: s.image, label: s.label.text, quote: s.quote.text }));

/** The slides to draw: the design (positions, colours) of slide i mod 5, with the edited picture and words. */
export function heroSlidesFrom(content: HeroContent[]): HeroSlide[] {
  return content.map((c, i) => {
    const base = HERO_SLIDES[i % HERO_SLIDES.length];
    return { ...base, image: c.image, label: { ...base.label, text: c.label }, quote: { ...base.quote, text: c.quote } };
  });
}

export const DEFAULT_SETTINGS: SiteSettings = {
  heroSlides: DEFAULT_HERO,
  marquee: {
    enabled: true,
    text: "தமிழ்நாடு அறிவியல் இயக்கத்தில் உறுப்பினராக இணைந்து அறிவியல் பிரச்சாரத்தில் ஈடுபட விருப்பமெனில் எங்களை தொடர்பு கொள்ளுங்கள். Phone No :​ 044 28113630 Email : tnsfcontact@gmail.com",
  },
  topLinks: [
    { label: "Thulir test 2026", href: "/product/thulir-talent-test-2026/" },
    { label: "CSC Registration", href: "https://portal.tnsf.co.in/" },
    { label: "District Login", href: "https://portal.tnsf.co.in/index.php/login" },
  ],
  mainMenu: MAIN_MENU,
  footerLinksTitle: "Quick Links",
  footerMenu: FOOTER_MENU,
  contactTitle: "Contact Us",
  address: "245, Avvai Shanmugam Salai, Pudupet, Gopalapuram, Chennai, Tamil Nadu 600086",
  social: [
    { network: "facebook", href: "https://www.facebook.com/tamilnaduscienceforum/" },
    { network: "twitter", href: "https://twitter.com/tnsf_tamilnadu?lang=en" },
    { network: "youtube", href: "https://www.youtube.com/@tamilnaduscienceforum2375" },
  ],
  copyrightName: "TNSF",
};

const MAX_MENU_DEPTH = 3;
const MAX_PER_LEVEL = 40;
const MAX_TOTAL = 200;

const text = (v: unknown, max: number): string => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "");

/** Keeps site links, http(s), mail and phone links and "#"; anything else (javascript:, data:) becomes "#". */
export function cleanHref(v: unknown): string {
  const s = text(v, 500);
  if (!s) return "#";
  if (s === "#" || (s.startsWith("/") && !s.startsWith("//")) || /^(https?:\/\/|mailto:|tel:)/i.test(s)) return s;
  return "#";
}

function cleanMenu(input: unknown, depth: number, budget: { n: number }): MenuItem[] {
  if (!Array.isArray(input)) return [];
  const out: MenuItem[] = [];
  for (const raw of input.slice(0, MAX_PER_LEVEL)) {
    if (!raw || typeof raw !== "object" || budget.n >= MAX_TOTAL) continue;
    const label = text((raw as any).label, 80);
    if (!label) continue;
    budget.n += 1;
    const item: MenuItem = { label, href: cleanHref((raw as any).href) };
    if (depth < MAX_MENU_DEPTH) {
      const kids = cleanMenu((raw as any).children, depth + 1, budget);
      if (kids.length) item.children = kids;
    }
    out.push(item);
  }
  return out;
}

/** Turns anything received from the editor into valid settings; missing parts fall back to the defaults. */
export function sanitizeSettings(input: unknown): SiteSettings {
  const i: any = input && typeof input === "object" ? input : {};
  const d = DEFAULT_SETTINGS;
  const has = (k: string) => Object.prototype.hasOwnProperty.call(i, k);
  const topLinks = Array.isArray(i.topLinks)
    ? i.topLinks.slice(0, 8).map((l: any) => ({ label: text(l?.label, 60), href: cleanHref(l?.href) })).filter((l: TopLink) => l.label)
    : d.topLinks;
  const social = Array.isArray(i.social)
    ? i.social
        .slice(0, 10)
        .filter((s: any) => SOCIAL_NETWORKS.includes(s?.network) && cleanHref(s?.href) !== "#")
        .map((s: any) => ({ network: s.network as SocialNetwork, href: cleanHref(s.href) }))
    : d.social;
  let heroSlides = d.heroSlides;
  if (Array.isArray(i.heroSlides)) {
    const cleaned = i.heroSlides
      .slice(0, 8)
      .map((h: any) => ({ image: text(h?.image, 500), label: text(h?.label, 60), quote: text(h?.quote, 300) }))
      .filter((h: HeroContent) => /^(\/(?!\/)|https:\/\/)/.test(h.image));
    if (cleaned.length) heroSlides = cleaned;
  }
  return {
    heroSlides,
    marquee: { enabled: has("marquee") ? i.marquee?.enabled !== false : d.marquee.enabled, text: has("marquee") ? text(i.marquee?.text, 600) : d.marquee.text },
    topLinks,
    mainMenu: has("mainMenu") ? cleanMenu(i.mainMenu, 1, { n: 0 }) : d.mainMenu,
    footerLinksTitle: has("footerLinksTitle") ? text(i.footerLinksTitle, 60) : d.footerLinksTitle,
    footerMenu: has("footerMenu") ? cleanMenu(i.footerMenu, 3, { n: 0 }) : d.footerMenu,
    contactTitle: has("contactTitle") ? text(i.contactTitle, 60) : d.contactTitle,
    address: has("address") ? text(i.address, 400) : d.address,
    social,
    copyrightName: has("copyrightName") ? text(i.copyrightName, 80) || d.copyrightName : d.copyrightName,
  };
}
