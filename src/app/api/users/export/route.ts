import { NextRequest, NextResponse } from "next/server";
import { handleErrors } from "../../middleware/errorHandler";
import { requireStaff } from "../../middleware/staffAccess";
import { UserService } from "../../services/userService";
import CONSTANT from "../../utils/const";

/**
 * GET /api/users/export?format=xlsx|pdf&<list filters> — staff with view access: the users list (same filters and
 * order, at most 5000 rows) as an Excel or PDF download.
 */
export const GET = handleErrors(async (request: NextRequest) => {
  const viewer = await requireStaff(request, CONSTANT.VIEW_ACCESS);
  const { format, ...query } = Object.fromEntries(request.nextUrl.searchParams);
  const file = await UserService.exportFile(viewer, query, format);
  return new NextResponse(new Uint8Array(file.body), {
    headers: { "Content-Type": file.contentType, "Content-Disposition": `attachment; filename="${file.filename}"`, "Cache-Control": "no-store" },
  });
});
