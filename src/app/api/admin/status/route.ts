import { NextResponse } from "next/server";
import { githubConfig } from "@/lib/admin-auth";

export async function GET() {
  const gh = githubConfig();
  return NextResponse.json({
    hasToken: gh.token.length > 0,
    owner: gh.owner,
    repo: gh.repo,
    branch: gh.branch,
  });
}
