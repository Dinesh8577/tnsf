/* eslint-disable @typescript-eslint/no-explicit-any */
/** Shapes the website editor shares with `/api/cms`. */
export type PageSummary = { id: string; wpId?: number; type: "page" | "post"; slug: string; title: string; status: "published" | "draft"; template: string; hasLayout: boolean; isHome: boolean; updatedAt: string };
export type PageFull = PageSummary & { subtitle: string; layoutBlockers: string[]; html: string; seo: { title?: string; description?: string }; elementor: El[] | null; excerpt: string };
export type El = { id: string; elType: "container" | "section" | "column" | "widget"; widgetType?: string; isInner?: boolean; settings: Record<string, any>; elements: El[] };
export type MediaFile = { url: string; name: string; type: "image" | "pdf" };
export type Lookups = { categories: { slug: string; name: string }[]; pages: { slug: string; title: string; status: string }[] };
