import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/constants";

const COOKIE_NAME = "emerald_hr_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

function sessionSecret(): string {
  return process.env.SESSION_SECRET || "emerald-windows-local-demo-secret";
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("hex");
}

type SessionPayload = {
  email: string;
  role: "hr";
  exp: number;
};

function encodeSession(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

function decodeSession(token: string): SessionPayload | null {
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  const expected = sign(encoded);
  const actualBuffer = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expected, "utf8");
  if (actualBuffer.length !== expectedBuffer.length) return null;
  if (!timingSafeEqual(actualBuffer, expectedBuffer)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (payload.role !== "hr" || payload.email !== DEMO_EMAIL) return null;
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function isValidDemoLogin(email: string, password: string): boolean {
  return email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD;
}

export async function createHRSession(): Promise<void> {
  const store = await cookies();
  const token = encodeSession({
    email: DEMO_EMAIL,
    role: "hr",
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  });
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.SESSION_COOKIE_SECURE === "true",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function destroyHRSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function isHRAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return false;
  return decodeSession(token) !== null;
}

/** Redirects to the login page when the HR session is missing or invalid. */
export async function requireHR(nextPath = "/"): Promise<void> {
  if (!(await isHRAuthenticated())) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
}

export const HR_COOKIE_NAME = COOKIE_NAME;
