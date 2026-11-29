import crypto from "crypto";

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp: number;
}

function getJwtSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET;
  if (secret && secret.length > 0) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("NEXTAUTH_SECRET environment variable is required in production");
  }
  return "dev-only-jwt-secret-change-in-env";
}

/**
 * Signs a payload using HMAC-SHA256 and NEXTAUTH_SECRET.
 * Defaults to 30-day expiration.
 */
export function signJwt(
  payload: Omit<JwtPayload, "exp" | "iat">,
  expiresInSeconds = 30 * 24 * 60 * 60
): string {
  const secret = getJwtSecret();
  const header = Buffer.from(
    JSON.stringify({ alg: "HS256", typ: "JWT" })
  ).toString("base64url");
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + expiresInSeconds;
  const fullPayload = Buffer.from(
    JSON.stringify({ ...payload, iat, exp })
  ).toString("base64url");

  const signature = crypto
    .createHmac("sha256", secret)
    .update(`${header}.${fullPayload}`)
    .digest("base64url");

  return `${header}.${fullPayload}.${signature}`;
}

function isValidJwtPayload(value: unknown): value is JwtPayload {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.userId === "string" &&
    record.userId.length > 0 &&
    typeof record.email === "string" &&
    typeof record.role === "string" &&
    typeof record.exp === "number" &&
    Number.isFinite(record.exp)
  );
}

/**
 * Verifies a JWT token signature, algorithm header, and expiration date.
 * Returns the decoded payload or null if invalid or expired.
 */
export function verifyJwt(token: string): JwtPayload | null {
  try {
    if (!token || token.length > 4096) return null;

    const secret = getJwtSecret();
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [header, payload, signature] = parts;
    if (!header || !payload || !signature) return null;

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${header}.${payload}`)
      .digest("base64url");

    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSignature);

    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return null;
    }

    const parsedHeader = JSON.parse(
      Buffer.from(header, "base64url").toString("utf-8")
    ) as { alg?: unknown; typ?: unknown };
    if (parsedHeader.alg !== "HS256" || parsedHeader.typ !== "JWT") {
      return null;
    }

    const decoded: unknown = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    );
    if (!isValidJwtPayload(decoded)) {
      return null;
    }

    if (decoded.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}
