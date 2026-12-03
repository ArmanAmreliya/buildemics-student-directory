import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const SESSION_COOKIE = "buildemics_session";
const SECRET =
  process.env.AUTH_SECRET || "buildemics-directory-dev-secret-change-in-production";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHash] = stored.split(":");
  if (!salt || !expectedHash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, "hex");
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

interface SessionPayload {
  userId: string;
  email: string;
  name?: string;
  role: string;
  exp: number;
}

export function createSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [data, sig] = token.split(".");
    if (!data || !sig) return null;
    const expectedSig = crypto
      .createHmac("sha256", SECRET)
      .update(data)
      .digest("base64url");
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
      return null;
    }
    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    ) as SessionPayload;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = verifySessionToken(token);
  if (!payload) return null;

  let user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, name: true, role: true },
  });

  // Fallback by email or auto-provision in serverless /tmp SQLite if Lambda instance changed
  if (!user && payload.email) {
    user = await prisma.user.findUnique({
      where: { email: payload.email },
      select: { id: true, email: true, name: true, role: true },
    });
  }

  if (!user && payload.email) {
    try {
      user = await prisma.user.create({
        data: {
          id: payload.userId,
          email: payload.email,
          name: payload.name || payload.email.split("@")[0],
          passwordHash: hashPassword(crypto.randomBytes(16).toString("hex")),
          role: payload.role || "student",
        },
        select: { id: true, email: true, name: true, role: true },
      });
    } catch {
      return {
        id: payload.userId,
        email: payload.email,
        name: payload.name || payload.email.split("@")[0],
        role: payload.role || "student",
      };
    }
  }

  return user;
}

export function getSessionCookieName() {
  return SESSION_COOKIE;
}
