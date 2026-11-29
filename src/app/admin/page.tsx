"use client";

import { useEffect, useState } from "react";
import {
  AVAILABLE_PHOTOS,
  DEFAULT_CONTENT,
  fetchContent,
  mergeContent,
  type MenuItem,
  type SiteContent,
} from "@/lib/content";

/* Admin panel: password login, then edit everything — menu items, shop
 * info, hero, category labels — and save by committing public/content.json
 * to GitHub (the Vercel project redeploys from the repo). If the server has
 * no GITHUB_TOKEN the save endpoint says so plainly and saves nothing. */

type Tab = "menu" | "shop" | "hero";

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
}

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [content, setContent] = useState<SiteContent | null>(null);
  const [tab, setTab] = useState<Tab>("menu");
  const [status, setStatus] = useState<{ hasToken: boolean; owner: string; repo: string; branch: string } | null>(null);
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If a session cookie already exists, /content.json loads fine but we
    // still ask for the password each visit unless the server confirms.
    // Simplest reliable check: try the status endpoint; login is required
    // to save, and the login form is shown until a successful login.
    fetchContent().then((c) => {
      setContent(c);
      setLoading(false);
    });
    fetch("/api/admin/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setLoginError(data.error || "Login failed.");
      return;
    }
    setLoggedIn(true);
    setPassword("");
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setLoggedIn(false);
  };

  const save = async () => {
    if (!content) return;
    setSaving(true);
    setSaveMsg(null);
    try {
      const res = await fetch("/api/admin/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        commitSha?: string;
        commitUrl?: string;
        note?: string;
      };
      if (!res.ok || !data.ok) {
        setSaveMsg({ ok: false, text: data.error || "Save failed." });
      } else {
        setSaveMsg({
          ok: true,
          text: `Saved! Committed to GitHub (${(data.commitSha || "").slice(0, 7)}). ${data.note || ""}`,
        });
      }
    } catch (err) {
      setSaveMsg({ ok: false, text: `Save failed: ${err instanceof Error ? err.message : String(err)}` });
    } finally {
      setSaving(false);
    }
  };

  const updateItem = (id: string, patch: Partial<MenuItem>) => {
    setContent((c) =>
      c ? { ...c, items: c.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) } : c
    );
  };

  const addItem = () => {
    const id = `item-${Date.now()}`;
    const item: MenuItem = {
      id,
      name: "New item",
      category: content?.categories[0]?.id ?? "cone",
      price: content?.flatPrice ?? 10,
      photo: AVAILABLE_PHOTOS[0].path,
      description: "",
      flavours: [],
    };
    setContent((c) => (c ? { ...c, items: [...c.items, item] } : c));
  };

  const removeItem = (id: string) => {
    if (!window.confirm("Remove this menu item?")) return;
    setContent((c) => (c ? { ...c, items: c.items.filter((it) => it.id !== id) } : c));
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream">
        <p className="font-display text-lg font-bold text-cocoa">Loading…</p>
      </main>
    );
  }

  if (!loggedIn) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream px-4">
        <form
          onSubmit={login}
          className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-xl"
        >
          <h1 className="font-display text-2xl font-extrabold text-cocoa">Ice Cream Safa — Admin</h1>
          <p className="mt-1 text-sm text-cocoa-soft">
            Sign in to change the menu, prices, photos and shop info.
          </p>
          <label className="mt-5 block text-sm font-bold text-cocoa">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-cream-dark px-3 py-2.5 outline-none focus:border-candy-400"
              placeholder="Admin password"
              autoFocus
            />
          </label>
          {loginError && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-700">{loginError}</p>}
          <button
            type="submit"
            className="mt-4 w-full rounded-full bg-candy-500 py-3 font-display font-extrabold text-white hover:bg-candy-600"
          >
            Sign in
          </button>
          <p className="mt-4 text-xs leading-relaxed text-cocoa-soft">
            Default password is <strong>admin123</strong> — change it in the Vercel environment
            variables (ADMIN_PASSWORD) on first login.
          </p>
          <a href="/" className="mt-2 block text-center text-sm font-bold text-candy-600">
            ← Back to the website
          </a>
        </form>
      </main>
    );
  }

  if (!content) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream">
        <p className="font-display text-lg font-bold text-cocoa">Could not load content.</p>
      </main>
    );
  }

  const inputCls =
    "mt-1 w-full rounded-xl border-2 border-cream-dark px-3 py-2 text-sm outline-none focus:border-candy-400";
  const labelCls = "block text-xs font-extrabold uppercase tracking-wide text-cocoa-soft";

  return (
    <main className="min-h-screen bg-cream px-4 py-6">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-cocoa">Ice Cream Safa — Admin</h1>
            <p className="text-sm text-cocoa-soft">
              Changes save to GitHub and go live when Vercel redeploys.{" "}
              {status &&
                (status.hasToken ? (
                  <span className="font-bold text-mint-600">
                    GitHub connected ({status.owner}/{status.repo}).
                  </span>
                ) : (
                  <span className="font-bold text-red-600">
                    GitHub token NOT set — saving is disabled until GITHUB_TOKEN is added in Vercel.
                  </span>
                ))}
            </p>
          </div>
          <div className="ml-auto flex gap-2">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border-2 border-cream-dark bg-white px-4 py-2 text-sm font-bold text-cocoa"
            >
              View site ↗
            </a>
            <button
              type="button"
              onClick={logout}
              className="rounded-full border-2 border-cream-dark bg-white px-4 py-2 text-sm font-bold text-cocoa"
            >
              Log out
            </button>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          {(["menu", "shop", "hero"] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-2 font-display text-sm font-extrabold ${
                tab === t ? "bg-candy-500 text-white shadow" : "bg-white text-cocoa-soft"
              }`}
            >
              {t === "menu" ? "Menu items" : t === "shop" ? "Shop info" : "Hero"}
            </button>
          ))}
          <button
            type="button"
            onClick={save}
            disabled={saving || !status?.hasToken}
            className="ml-auto rounded-full bg-mint-500 px-5 py-2 font-display text-sm font-extrabold text-white shadow disabled:cursor-not-allowed disabled:opacity-50 hover:bg-mint-600"
          >
            {saving ? "Saving…" : "Save to GitHub"}
          </button>
        </div>

        {saveMsg && (
          <p
            className={`mt-4 rounded-2xl px-4 py-3 text-sm font-bold ${
              saveMsg.ok ? "bg-mint-100 text-mint-600" : "bg-red-50 text-red-700"
            }`}
          >
            {saveMsg.text}
          </p>
        )}
        {!status?.hasToken && (
          <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-bold text-amber-800">
            Saving is off: add a fine-grained GitHub personal access token (contents: read &amp;
            write, this repository only) as GITHUB_TOKEN in Vercel → Settings → Environment
            Variables, then redeploy. Until then you can edit here, but nothing will be saved.
          </p>
        )}

        {tab === "menu" && (
          <section className="mt-5">
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <h2 className="font-display text-lg font-extrabold text-cocoa">Category labels</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {content.categories.map((cat) => (
                  <label key={cat.id} className={labelCls}>
                    {cat.id}
                    <input
                      className={inputCls}
                      value={cat.label}
                      onChange={(e) =>
                        setContent((c) =>
                          c
                            ? {
                                ...c,
                                categories: c.categories.map((x) =>
                                  x.id === cat.id ? { ...x, label: e.target.value } : x
                                ),
                              }
                            : c
                        )
                      }
                    />
                  </label>
                ))}
              </div>
              <label className={`${labelCls} mt-4`}>
                Flat price ({content.currency}) — shown on the site; each item also has its own price
                <input
                  type="number"
                  min={0}
                  className={inputCls}
                  value={content.flatPrice}
                  onChange={(e) =>
                    setContent((c) =>
                      c ? { ...c, flatPrice: Math.max(0, Number(e.target.value) || 0) } : c
                    )
                  }
                />
              </label>
            </div>

            <div className="mt-4 flex items-center">
              <h2 className="font-display text-lg font-extrabold text-cocoa">
                Menu items ({content.items.length})
              </h2>
              <button
                type="button"
                onClick={addItem}
                className="ml-auto rounded-full bg-candy-500 px-4 py-2 font-display text-sm font-extrabold text-white hover:bg-candy-600"
              >
                + Add item
              </button>
            </div>

            <div className="mt-3 space-y-4">
              {content.items.map((item) => (
                <article key={item.id} className="rounded-3xl bg-white p-5 shadow-sm">
                  <div className="flex items-start gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.photo}
                      alt=""
                      className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                    />
                    <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className={labelCls}>
                        Name
                        <input
                          className={inputCls}
                          value={item.name}
                          onChange={(e) => {
                            updateItem(item.id, { name: e.target.value });
                            if (item.id.startsWith("item-")) {
                              const s = slugify(e.target.value);
                              if (s) updateItem(item.id, { id: `item-${s}` });
                            }
                          }}
                        />
                      </label>
                      <label className={labelCls}>
                        Category
                        <select
                          className={inputCls}
                          value={item.category}
                          onChange={(e) => updateItem(item.id, { category: e.target.value })}
                        >
                          {content.categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className={labelCls}>
                        Price ({content.currency})
                        <input
                          type="number"
                          min={0}
                          step={1}
                          className={inputCls}
                          value={item.price}
                          onChange={(e) =>
                            updateItem(item.id, { price: Math.max(0, Number(e.target.value) || 0) })
                          }
                        />
                      </label>
                      <label className={labelCls}>
                        Photo
                        <select
                          className={inputCls}
                          value={item.photo}
                          onChange={(e) => updateItem(item.id, { photo: e.target.value })}
                        >
                          {AVAILABLE_PHOTOS.map((p) => (
                            <option key={p.path} value={p.path}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className={`${labelCls} sm:col-span-2`}>
                        Description
                        <textarea
                          rows={2}
                          className={inputCls}
                          value={item.description}
                          onChange={(e) => updateItem(item.id, { description: e.target.value })}
                        />
                      </label>
                      <label className={`${labelCls} sm:col-span-2`}>
                        Flavours (comma separated)
                        <input
                          className={inputCls}
                          value={item.flavours.join(", ")}
                          onChange={(e) =>
                            updateItem(item.id, {
                              flavours: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="shrink-0 rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === "shop" && (
          <section className="mt-5 rounded-3xl bg-white p-5 shadow-sm">
            <h2 className="font-display text-lg font-extrabold text-cocoa">Shop info</h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className={labelCls}>
                Shop name
                <input
                  className={inputCls}
                  value={content.shop.name}
                  onChange={(e) =>
                    setContent((c) => (c ? { ...c, shop: { ...c.shop, name: e.target.value } } : c))
                  }
                />
              </label>
              <label className={labelCls}>
                Shop name (Arabic)
                <input
                  className={inputCls}
                  value={content.shop.nameAr}
                  onChange={(e) =>
                    setContent((c) => (c ? { ...c, shop: { ...c.shop, nameAr: e.target.value } } : c))
                  }
                />
              </label>
              <label className={`${labelCls} sm:col-span-2`}>
                Tagline
                <input
                  className={inputCls}
                  value={content.shop.tagline}
                  onChange={(e) =>
                    setContent((c) => (c ? { ...c, shop: { ...c.shop, tagline: e.target.value } } : c))
                  }
                />
              </label>
              <label className={labelCls}>
                Phone (with +)
                <input
                  className={inputCls}
                  value={content.shop.phone}
                  onChange={(e) =>
                    setContent((c) => (c ? { ...c, shop: { ...c.shop, phone: e.target.value } } : c))
                  }
                />
              </label>
              <label className={labelCls}>
                Phone display
                <input
                  className={inputCls}
                  value={content.shop.phoneDisplay}
                  onChange={(e) =>
                    setContent((c) =>
                      c ? { ...c, shop: { ...c.shop, phoneDisplay: e.target.value } } : c
                    )
                  }
                />
              </label>
              <label className={labelCls}>
                WhatsApp number (digits only, country code, no +)
                <input
                  className={inputCls}
                  value={content.shop.whatsapp}
                  onChange={(e) =>
                    setContent((c) => (c ? { ...c, shop: { ...c.shop, whatsapp: e.target.value } } : c))
                  }
                />
              </label>
              <label className={labelCls}>
                Opening hours (leave empty to hide)
                <input
                  className={inputCls}
                  value={content.shop.hours}
                  onChange={(e) =>
                    setContent((c) => (c ? { ...c, shop: { ...c.shop, hours: e.target.value } } : c))
                  }
                />
              </label>
              <label className={`${labelCls} sm:col-span-2`}>
                Address (English)
                <textarea
                  rows={2}
                  className={inputCls}
                  value={content.shop.addressEn}
                  onChange={(e) =>
                    setContent((c) => (c ? { ...c, shop: { ...c.shop, addressEn: e.target.value } } : c))
                  }
                />
              </label>
              <label className={`${labelCls} sm:col-span-2`}>
                Address (Arabic)
                <textarea
                  rows={2}
                  className={inputCls}
                  value={content.shop.addressAr}
                  onChange={(e) =>
                    setContent((c) => (c ? { ...c, shop: { ...c.shop, addressAr: e.target.value } } : c))
                  }
                />
              </label>
              <label className={labelCls}>
                Map latitude
                <input
                  type="number"
                  step="any"
                  className={inputCls}
                  value={content.shop.mapLat}
                  onChange={(e) =>
                    setContent((c) =>
                      c ? { ...c, shop: { ...c.shop, mapLat: Number(e.target.value) || 0 } } : c
                    )
                  }
                />
              </label>
              <label className={labelCls}>
                Map longitude
                <input
                  type="number"
                  step="any"
                  className={inputCls}
                  value={content.shop.mapLon}
                  onChange={(e) =>
                    setContent((c) =>
                      c ? { ...c, shop: { ...c.shop, mapLon: Number(e.target.value) || 0 } } : c
                    )
                  }
                />
              </label>
            </div>
          </section>
        )}

        {tab === "hero" && (
          <section className="mt-5 rounded-3xl bg-white p-5 shadow-sm">
            <h2 className="font-display text-lg font-extrabold text-cocoa">Hero section</h2>
            <div className="mt-3 grid grid-cols-1 gap-3">
              <label className={labelCls}>
                Badge
                <input
                  className={inputCls}
                  value={content.hero.badge}
                  onChange={(e) =>
                    setContent((c) => (c ? { ...c, hero: { ...c.hero, badge: e.target.value } } : c))
                  }
                />
              </label>
              <label className={labelCls}>
                Title
                <input
                  className={inputCls}
                  value={content.hero.title}
                  onChange={(e) =>
                    setContent((c) => (c ? { ...c, hero: { ...c.hero, title: e.target.value } } : c))
                  }
                />
              </label>
              <label className={labelCls}>
                Subtitle
                <textarea
                  rows={2}
                  className={inputCls}
                  value={content.hero.subtitle}
                  onChange={(e) =>
                    setContent((c) => (c ? { ...c, hero: { ...c.hero, subtitle: e.target.value } } : c))
                  }
                />
              </label>
              <label className={labelCls}>
                Hero photo
                <select
                  className={inputCls}
                  value={content.hero.photo}
                  onChange={(e) =>
                    setContent((c) => (c ? { ...c, hero: { ...c.hero, photo: e.target.value } } : c))
                  }
                >
                  {AVAILABLE_PHOTOS.map((p) => (
                    <option key={p.path} value={p.path}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={content.hero.photo}
                alt="Hero preview"
                className="mt-1 h-56 w-full rounded-2xl object-cover"
              />
            </div>
          </section>
        )}

        <p className="mt-6 text-center text-xs text-cocoa-soft">
          Edits are saved to GitHub only when you press “Save to GitHub”. The live site updates
          after Vercel redeploys (usually under a minute). Raw file: public/content.json in the
          repo. Admin password and GitHub token live in Vercel environment variables — never in
          this panel.
        </p>
      </div>
    </main>
  );
}
