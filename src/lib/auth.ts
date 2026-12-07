import crypto from "node:crypto";

const SESSION_TTL_SECONDS = 12 * 60 * 60;

function credentials() {
  const password = process.env.ADMIN_PASSWORD || "";
  const secret = process.env.ADMIN_SESSION_SECRET || "";
  if (password.length < 12 || secret.length < 32) return null;
  return { password, secret };
}

export function isAdminConfigured() {
  return credentials() !== null;
}

export function verifyAdmin(password: string) {
  const config = credentials();
  if (!config) return false;
  const inputHash = crypto.createHash("sha256").update(password).digest();
  const configuredHash = crypto.createHash("sha256").update(config.password).digest();
  return crypto.timingSafeEqual(inputHash, configuredHash);
}

export function createSessionToken() {
  const config = credentials();
  if (!config) throw new Error("Admin authentication is not configured");
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `${expiresAt}.${crypto.randomBytes(16).toString("hex")}`;
  const signature = crypto.createHmac("sha256", config.secret).update(payload).digest("hex");
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined) {
  const config = credentials();
  if (!config || !token) return false;
  const [expiresAtText, nonce, signature, ...rest] = token.split(".");
  if (!expiresAtText || !nonce || !signature || rest.length) return false;
  const expiresAt = Number(expiresAtText);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now || expiresAt > now + SESSION_TTL_SECONDS + 60) return false;

  const payload = `${expiresAtText}.${nonce}`;
  const expected = crypto.createHmac("sha256", config.secret).update(payload).digest();
  let actual: Buffer;
  try {
    actual = Buffer.from(signature, "hex");
  } catch {
    return false;
  }
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

export const adminSessionTtlSeconds = SESSION_TTL_SECONDS;
