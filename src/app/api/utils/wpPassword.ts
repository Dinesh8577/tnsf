import crypto from "node:crypto";
import bcrypt from "bcryptjs";

const ITOA64 = "./0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

function encode64(input: Buffer, count: number): string {
  let out = "";
  let i = 0;
  do {
    let value = input[i++];
    out += ITOA64[value & 0x3f];
    if (i < count) value |= input[i] << 8;
    out += ITOA64[(value >> 6) & 0x3f];
    if (i++ >= count) break;
    if (i < count) value |= input[i] << 16;
    out += ITOA64[(value >> 12) & 0x3f];
    if (i++ >= count) break;
    out += ITOA64[(value >> 18) & 0x3f];
  } while (i < count);
  return out;
}

/** WordPress's portable hash ("$P$..."/"$H$..."), the format WordPress used before 6.8. */
function checkPhpass(password: string, stored: string): boolean {
  if (stored.length !== 34 || !/^\$[PH]\$/.test(stored)) return false;
  const log2 = ITOA64.indexOf(stored[3]);
  if (log2 < 7 || log2 > 30) return false;
  const salt = stored.slice(4, 12);
  const pw = Buffer.from(password, "utf8");
  let hash = crypto.createHash("md5").update(salt).update(pw).digest();
  for (let n = 1 << log2; n > 0; n--) hash = crypto.createHash("md5").update(hash).update(pw).digest();
  const computed = stored.slice(0, 12) + encode64(hash, 16);
  const a = Buffer.from(computed), b = Buffer.from(stored);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Checks a password against a hash WordPress produced: the portable phpass hash, or the bcrypt hash of WordPress 6.8+
 * ("$wp$2y$..." = bcrypt over base64(HMAC-SHA384(password))), or a plain "$2y$" bcrypt hash.
 */
export async function verifyWordPressPassword(password: string, stored: string): Promise<boolean> {
  if (!password || !stored || password.length > 4096) return false;
  if (/^\$[PH]\$/.test(stored)) return checkPhpass(password, stored);
  if (stored.startsWith("$wp$")) {
    const pre = crypto.createHmac("sha384", "wp-sha384").update(password).digest("base64");
    return bcrypt.compare(pre, stored.slice(3).replace(/^\$2y\$/, "$2a$"));
  }
  if (/^\$2[ayb]\$/.test(stored)) return bcrypt.compare(password, stored.replace(/^\$2y\$/, "$2a$"));
  return false;
}

/** Test helper / creation of a phpass hash with a fixed salt is intentionally not provided: new passwords use bcrypt. */
