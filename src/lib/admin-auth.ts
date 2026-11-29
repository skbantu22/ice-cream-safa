/* Admin session: a signed cookie, no database.
 * Cookie value = HMAC-SHA256("safa-admin", secret) hex.
 * Secret defaults to ADMIN_SECRET, else ADMIN_PASSWORD, else a fixed
 * fallback (in which case the owner MUST set env vars on Vercel). */

import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "safa_admin";

export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "admin123";
}

function adminSecret(): string {
  return process.env.ADMIN_SECRET || adminPassword();
}

export function signAdminCookie(): string {
  return createHmac("sha256", adminSecret()).update("safa-admin").digest("hex");
}

export function isAdminCookieValid(value: string | undefined): boolean {
  if (!value) return false;
  const expected = signAdminCookie();
  try {
    const a = Buffer.from(value, "utf8");
    const b = Buffer.from(expected, "utf8");
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function githubConfig(): {
  token: string;
  owner: string;
  repo: string;
  branch: string;
} {
  return {
    token: process.env.GITHUB_TOKEN || "",
    owner: process.env.GITHUB_OWNER || "skbantu22",
    repo: process.env.GITHUB_REPO || "ice-cream-safa",
    branch: process.env.GITHUB_BRANCH || "main",
  };
}
