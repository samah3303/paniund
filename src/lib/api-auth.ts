import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { verifyJwt } from "@/lib/jwt";

export interface AuthenticatedUser {
  id: string;
  email?: string | null;
  name?: string | null;
  role?: string;
}

/**
 * Standard CORS headers for mobile and external API consumers.
 */
export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function extractBearerToken(request?: Request): string | null {
  if (!request) return null;
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.slice(7).trim();
  if (token.length < 16 || token.length > 2048 || /\s/.test(token)) {
    return null;
  }
  return token;
}

/**
 * Resolves the authenticated user's ID across Bearer JWT (mobile),
 * API token (extension/integrations), and NextAuth cookie sessions (web).
 */
export async function getAuthenticatedUserId(
  request?: Request
): Promise<string | null> {
  const token = extractBearerToken(request);
  if (token) {
    const jwtPayload = verifyJwt(token);
    if (jwtPayload?.userId) {
      return jwtPayload.userId;
    }

    const user = await prisma.user.findUnique({
      where: { apiToken: token },
      select: { id: true },
    });
    if (user) {
      return user.id;
    }
  }

  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.id) {
      return session.user.id;
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Resolves the full AuthenticatedUser record across Bearer JWT,
 * API token, and NextAuth cookie sessions.
 */
export async function getAuthenticatedUser(
  request?: Request
): Promise<AuthenticatedUser | null> {
  const token = extractBearerToken(request);
  if (token) {
    const jwtPayload = verifyJwt(token);
    if (jwtPayload?.userId) {
      return {
        id: jwtPayload.userId,
        email: jwtPayload.email,
        role: jwtPayload.role,
      };
    }

    const user = await prisma.user.findUnique({
      where: { apiToken: token },
      select: { id: true, email: true, name: true, role: true },
    });
    if (user) {
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      };
    }
  }

  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.id) {
      return {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        role: session.user.role || "user",
      };
    }
  } catch {
    return null;
  }

  return null;
}
