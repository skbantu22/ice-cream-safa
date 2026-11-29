import { NextResponse } from "next/server";
import { githubConfig, isAdminCookieValid, ADMIN_COOKIE } from "@/lib/admin-auth";

/* POST { content } — commits public/content.json to the GitHub repo.
 * The Vercel project redeploys from the repo, so the new content goes live
 * with the next deployment. If GITHUB_TOKEN is missing we say so plainly
 * and save NOTHING — a fake "saved" message would lose the owner's edits. */

interface GhContents {
  sha?: string;
}

export async function POST(req: Request) {
  const cookie = req.headers.get("cookie") ?? "";
  const match = cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${ADMIN_COOKIE}=`));
  const value = match ? decodeURIComponent(match.slice(ADMIN_COOKIE.length + 1)) : undefined;
  if (!isAdminCookieValid(value)) {
    return NextResponse.json({ error: "Not signed in. Please log in again." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const content =
    body && typeof body === "object" && "content" in body
      ? (body as Record<string, unknown>).content
      : undefined;
  if (!content || typeof content !== "object" || Array.isArray(content)) {
    return NextResponse.json({ error: "Content is missing or invalid." }, { status: 400 });
  }
  const c = content as Record<string, unknown>;
  if (!Array.isArray(c.items) || !Array.isArray(c.categories)) {
    return NextResponse.json(
      { error: "Content must include menu items and categories." },
      { status: 400 }
    );
  }

  const gh = githubConfig();
  if (!gh.token) {
    return NextResponse.json(
      {
        error:
          "GITHUB_TOKEN is not set on the server. Saving is not possible yet — add a fine-grained GitHub personal access token (contents: read & write on this repository only) as the GITHUB_TOKEN environment variable in Vercel, then redeploy. Nothing was saved.",
        needsToken: true,
      },
      { status: 503 }
    );
  }

  const path = "public/content.json";
  const apiBase = `https://api.github.com/repos/${gh.owner}/${gh.repo}/contents/${path}`;
  const headers = {
    Authorization: `Bearer ${gh.token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };

  // Current file SHA (needed to update rather than create).
  let sha: string | undefined;
  try {
    const getRes = await fetch(`${apiBase}?ref=${encodeURIComponent(gh.branch)}`, { headers });
    if (getRes.ok) {
      const data = (await getRes.json()) as GhContents;
      sha = data.sha;
    } else if (getRes.status !== 404) {
      const text = await getRes.text();
      return NextResponse.json(
        { error: `GitHub read failed (${getRes.status}): ${text.slice(0, 200)}` },
        { status: 502 }
      );
    }
  } catch (e) {
    return NextResponse.json(
      { error: `Could not reach GitHub: ${e instanceof Error ? e.message : String(e)}` },
      { status: 502 }
    );
  }

  const payload = JSON.stringify(
    {
      ...(c as object),
      updatedAt: new Date().toISOString().slice(0, 10),
      version: typeof c.version === "number" ? c.version : 1,
    },
    null,
    2
  );
  const putRes = await fetch(apiBase, {
    method: "PUT",
    headers,
    body: JSON.stringify({
      message: "Update site content via admin panel",
      content: Buffer.from(payload, "utf8").toString("base64"),
      branch: gh.branch,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!putRes.ok) {
    const text = await putRes.text();
    return NextResponse.json(
      { error: `GitHub save failed (${putRes.status}): ${text.slice(0, 300)}` },
      { status: 502 }
    );
  }
  const saved = (await putRes.json()) as { commit?: { sha?: string; html_url?: string } };
  return NextResponse.json({
    ok: true,
    commitSha: saved.commit?.sha ?? "",
    commitUrl: saved.commit?.html_url ?? "",
    note: "Committed to GitHub. Vercel will redeploy and the new content will go live shortly.",
  });
}
