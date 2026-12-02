/* eslint-disable @typescript-eslint/no-explicit-any */
/** Utility functions for API routes. */
import { NextResponse } from "next/server";
import { ApiError } from "../middleware/errorHandler";

/** Success response: `{ success: true, message, data }`. */
export function successResponse(data: any, message?: string, statusCode: number = 200) {
  return NextResponse.json({ success: true, message, data }, { status: statusCode });
}

/** Parse the JSON body, turning a malformed body into a 400 instead of a 500. */
export async function parseRequestBody(request: Request): Promise<any> {
  try {
    return await request.json();
  } catch {
    throw new ApiError("Invalid JSON in request body", 400);
  }
}

/** User text made safe to put inside a `RegExp` / Mongo `$regex` (every special character escaped). */
export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Best-effort client address behind a proxy / load balancer. */
export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0].trim() : request.headers.get("x-real-ip")) || "unknown";
}
