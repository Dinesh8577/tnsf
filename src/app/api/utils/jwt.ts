import { SignJWT, jwtVerify } from "jose";

/**
 * Session tokens (the value of the HttpOnly session cookie). HS256 with LOGIN_TOKEN_SECRET, plus issuer and audience
 * so a token minted for another purpose (e.g. a password-reset link) can never be replayed as a session.
 */
const ISSUER = "tnsf";
const AUDIENCE = "tnsf-session";

export type SessionPayload = {
  id: string;
  email: string;
  userRoleId?: string;
  tenantId?: string;
  iat: number;
  exp: number;
};

const secretKey = () => {
  const secret = process.env.LOGIN_TOKEN_SECRET;
  if (!secret) throw new Error("LOGIN_TOKEN_SECRET is not set");
  return new TextEncoder().encode(secret);
};

/** Lifetime string for jose: "1d", "30m", ... or a bare number of seconds. */
const lifetime = (override?: string): string | number => {
  const raw = override ?? process.env.JWT_LIFETIME ?? "1d";
  return /^\d+$/.test(raw) ? Number(raw) : raw;
};

export async function signSessionToken(payload: Record<string, unknown>, expires?: string): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setExpirationTime(lifetime(expires))
    .sign(secretKey());
}

/** Returns the payload, or null for any bad signature, expiry, issuer or audience. */
export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), { issuer: ISSUER, audience: AUDIENCE, algorithms: ["HS256"] });
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/**
 * A display hint for the UI (who is signed in and until when): unsigned, so it authenticates nothing. The real
 * session is only ever the HttpOnly cookie.
 */
export const sessionHint = (id: string, exp: number): string =>
  Buffer.from(JSON.stringify({ id: String(id), exp })).toString("base64url");

/** Website customers get their own audience, so a staff token is never a customer session and vice versa. */
const CUSTOMER_AUDIENCE = "tnsf-customer";
export type CustomerSession = { id: string; wpId: number; iat: number; exp: number };

export async function signCustomerToken(payload: { id: string; wpId: number }, expires = "14d"): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer(ISSUER)
    .setAudience(CUSTOMER_AUDIENCE)
    .setExpirationTime(lifetime(expires))
    .sign(secretKey());
}

export async function verifyCustomerToken(token: string): Promise<CustomerSession | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), { issuer: ISSUER, audience: CUSTOMER_AUDIENCE, algorithms: ["HS256"] });
    return payload as unknown as CustomerSession;
  } catch {
    return null;
  }
}
