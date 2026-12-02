/** JSON-safe shapes of public-website data (what Server Components pass to Client Components). */
export type SiteImage = { src: string; alt?: string };
export type SiteVariation = { wpId: number; attributes: Record<string, string>; price: number; sku?: string; inStock: boolean };

export type SiteProductDoc = {
  wpId: number;
  menuOrder?: number;
  slug: string;
  name: string;
  type: "simple" | "variable";
  descriptionHtml: string;
  shortDescriptionHtml: string;
  sku?: string;
  price: number;
  regularPrice: number;
  inStock: boolean;
  images: SiteImage[];
  categories: string[];
  attributes: { name: string; options: { name: string; slug: string; isDefault?: boolean }[] }[];
  variations: SiteVariation[];
  /** Subscriptions only (paise); `price` is then 0. */
  oneYearPrice?: number;
  oneYearRegularPrice?: number;
  tenYearPrice?: number;
  tenYearRegularPrice?: number;
};

export type SiteCategoryDoc = { slug: string; name: string; parentSlug?: string; count: number };
export type ElementorElement = {
  id: string;
  elType: "container" | "section" | "column" | "widget";
  widgetType?: string;
  isInner?: boolean;
  settings: Record<string, unknown>;
  elements?: ElementorElement[];
};
export type SitePageDoc = { slug: string; title: string; subtitle?: string; seo?: { title?: string; description?: string }; html: string; group: string; type: "page" | "post"; modifiedAt?: string; wpId?: number; template?: string; elementor?: ElementorElement[] };
