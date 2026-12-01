import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { NextRequest, NextResponse } from "next/server";
import { resolveUpload } from "@/lib/storage";

type Ctx = { params: Promise<{ path: string[] }> };

/**
 * GET /uploads/<year>/<month>/<file>
 * Serves media from the local storage folder. With MEDIA_BASE_URL set (after the files move to a storage account) it
 * redirects there instead, which is the only change needed for the move.
 */
export async function GET(_request: NextRequest, ctx: Ctx) {
  const { path: segments } = await ctx.params;

  const base = process.env.MEDIA_BASE_URL;
  if (base) return NextResponse.redirect(`${base.replace(/\/+$/, "")}/${segments.map(encodeURIComponent).join("/")}`, 308);

  const found = resolveUpload(segments);
  if (!found) return new NextResponse("Not found", { status: 404 });
  let size: number;
  try {
    const s = await stat(found.file);
    if (!s.isFile()) throw new Error("not a file");
    size = s.size;
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(Readable.toWeb(createReadStream(found.file)) as ReadableStream, {
    headers: {
      "Content-Type": found.type,
      "Content-Length": String(size),
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      // An SVG opened directly must not be able to run script.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
