/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { ApiError } from "../middleware/errorHandler";
import logger from "./logger";
import CONSTANT from "./const";

/** An uploaded file, shaped like the in-memory files the services already expect. */
export type UploadedFile = { fieldname: string; originalname: string; mimetype: string; size: number; buffer: Buffer };

/** The request as the domain services see it: parsed body, route params, query string and the signed-in user. */
export type LegacyReq = {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: any;
  params: Record<string, string>;
  query: Record<string, string>;
  files?: UploadedFile[];
  user?: any;
};

export type RouteContext = { params: Promise<Record<string, string | string[]>> };

const SKIP_BODY = new Set(["GET", "HEAD", "OPTIONS", "DELETE"]);

/** Parses a Next request into a LegacyReq (JSON or multipart body, params, query, lower-cased headers). */
export async function legacyRequest(request: NextRequest, ctx?: RouteContext): Promise<LegacyReq> {
  const headers: Record<string, string> = {};
  request.headers.forEach((v, k) => (headers[k.toLowerCase()] = v));

  const params: Record<string, string> = {};
  if (ctx?.params) for (const [k, v] of Object.entries(await ctx.params)) params[k] = Array.isArray(v) ? v[0] : v;

  const url = new URL(request.url);
  const query = Object.fromEntries(url.searchParams.entries());

  let body: any = {};
  let files: UploadedFile[] | undefined;
  const type = headers["content-type"] ?? "";
  const hasBody = !SKIP_BODY.has(request.method) || (request.method === "DELETE" && Number(headers["content-length"] ?? 0) > 0);

  if (hasBody && type.includes("multipart/form-data")) {
    const form = await request.formData();
    files = [];
    for (const [key, value] of form.entries()) {
      if (typeof value === "string") body[key] = value;
      else files.push({ fieldname: key, originalname: value.name, mimetype: value.type, size: value.size, buffer: Buffer.from(await value.arrayBuffer()) });
    }
  } else if (hasBody) {
    const text = await request.text();
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        throw new ApiError("Invalid JSON in request body", 400);
      }
    }
  }

  return { method: request.method, url: url.pathname + url.search, headers, body, params, query, files, user: undefined };
}

/** `{ success, statusCode, message, resultObject }`: the success envelope every API consumer already reads. */
export function legacySuccess(req: LegacyReq, details: any, message: string, statusCode: number) {
  logger.info(`${req.url} ${CONSTANT.SUCCESS} true ${CONSTANT.MESSAGE} ${message} ${req.user?._id ? CONSTANT.USERID + req.user._id : ""}`);
  return NextResponse.json({ success: true, statusCode, message, resultObject: details ? details : {} }, { status: statusCode });
}
