import { NextRequest, NextResponse } from "next/server";
import { handleErrors } from "../middleware/errorHandler";
import { requireSiteEditor } from "../middleware/siteEditor";
import { OPENAPI } from "../utils/openApi";

/** GET /api/openapi.json — signed-in admin (site editor) only: the OpenAPI 3 description of the whole API. */
export const GET = handleErrors(async (request: NextRequest) => {
  await requireSiteEditor(request);
  return NextResponse.json(OPENAPI, { headers: { "Cache-Control": "no-store" } });
});
