/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import { errorHandlerMiddleware } from "../utils/legacyErrors";
import { requireAppAccess } from "./appAccess";

/** Custom API error carrying an HTTP status. */
export class ApiError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

const isConnectionIssue = (error: any) => {
  const raw = String(error?.message ?? "");
  return (
    /^Mongo(ServerSelection|Network|NotConnected)/.test(String(error?.name)) ||
    /ssl|tls|ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|getaddrinfo|socket hang up|topology/i.test(raw)
  );
};

/**
 * Error handler wrapper for API routes. Every route is exported as `handleErrors(async (request) => ...)`, so a thrown
 * ApiError / Mongoose / JWT error becomes a consistent JSON response:
 *   { success: false, statusCode, errorMessage, error }
 * `errorMessage` is what existing API consumers read, `error` is the same text for newer ones. An error carrying a
 * `payload` (e.g. the rows that failed in a bulk upload) sends it back as `resultObject`.
 */
export function handleErrors(handler: (...args: any[]) => Promise<Response>) {
  return async (...args: any[]): Promise<Response> => {
    const request = args[0] as Request | undefined;
    try {
      if (request) await requireAppAccess(request); // mobile app calls must carry the app token or a sign-in token
      await dbConnect(); // no-op once connected; a failure here is reported as a 503 below
      return await handler(...args);
    } catch (error: any) {
      let body: any = errorHandlerMiddleware(error, { url: request ? new URL(request.url).pathname : "", user: undefined });

      // Database / network failures: show a calm message instead of connection details.
      if (body.statusCode === 500 && isConnectionIssue(error)) {
        body = { success: false, statusCode: 503, errorMessage: "We couldn't reach the service just now. Please try again in a moment." };
      }
      if (error?.payload !== undefined) body.resultObject = error.payload;
      return NextResponse.json({ ...body, error: body.errorMessage }, { status: body.statusCode });
    }
  };
}
