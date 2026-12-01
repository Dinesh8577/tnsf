import { NextRequest } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { requireSiteEditor } from "../../middleware/siteEditor";
import { SiteService } from "../../services/siteService";
import { CmsService } from "../../services/cmsService";
import { successResponse } from "../../utils/helpers";

/** GET /api/cms/lookups — product categories (for product widgets) and pages (for link pickers). */
export const GET = handleErrors(async (request: NextRequest) => {
  await requireSiteEditor(request);
  const [categories, pages] = await Promise.all([SiteService.getCategories(), CmsService.list({ type: "page", perPage: 200 })]);
  return successResponse({
    categories: categories.map((c) => ({ slug: c.slug, name: c.name })),
    pages: pages.items.map((p) => ({ slug: p.slug, title: p.title, status: p.status })),
  });
});
