import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { githubConfig, isAdminCookieValid } from "@/lib/admin-auth";

export async function GET() {
  const gh = githubConfig();
  const cookieStore = await cookies();
  return NextResponse.json({
    hasToken: gh.token.length > 0,
    owner: gh.owner,
    repo: gh.repo,
    branch: gh.branch,
    loggedIn: isAdminCookieValid(cookieStore.get("safa_admin")?.value),
  });
}
