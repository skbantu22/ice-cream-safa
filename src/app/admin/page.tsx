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
 * no GITHUB_TOKEN the save endpoint says so plainly and saves nothing.
 * Layout: deep-green header + sidebar sections (Bismillah green + gold),
 * menu items as searchable, collapsible rows so 29 items stay tidy. */

type Section = "items" | "categories" | "shop" | "hero";

const SECTIONS: { id: Section; label: string; hint: string }[] = [
  { id: "items", label: "Menu Items", hint: "Dishes, prices & photos" },
  { id: "categories", label: "Categories & Price", hint: "Labels & flat price" },
  { id: "shop", label: "Shop Info", hint: "Name, contact & address" },
  { id: "hero", label: "Hero", hint: "Homepage banner" },
];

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
  const [savedJson, setSavedJson] = useState("");
  const [section, setSection] = useState<Section>("items");
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const [status, setStatus] = useState<{ hasToken: boolean; owner: string; repo: string; branch: string; loggedIn?: boolean } | null>(null);
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const dirty = content ? JSON.stringify(content) !== savedJson : false;

  useEffect(() => {
    // If a session cookie already exists, the server confirms it via the
    // status endpoint and a logged-in admin lands straight in the panel.
    fetchContent().then((c) => {
      setContent(c);
      setSavedJson(JSON.stringify(c));
      setLoading(false);
    });
    fetch("/api/admin/status")
      .then((r) => r.json())
      .then((s) => {
        setStatus(s);
        if (s && s.loggedIn) setLoggedIn(true);
      })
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
        setSavedJson(JSON.stringify(content));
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
    setOpenItemId(id);
    setFilterCat("all");
    setSearch("");
  };

  const removeItem = (id: string) => {
    if (!window.confirm("Remove this menu item?")) return;
    setContent((c) => (c ? { ...c, items: c.items.filter((it) => it.id !== id) } : c));
    setOpenItemId((o) => (o === id ? null : o));
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream">
        <p className="font-display text-lg font-bold text-forest">Loading…</p>
      </main>
    );
  }

  if (!loggedIn) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-forest-3 px-4 py-8">
        <form
          onSubmit={login}
          className="w-full max-w-sm rounded-sm bg-white p-8 text-center shadow-2xl"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/safa-logo.jpg"
            alt="Ice Cream Safa logo"
            className="mx-auto h-20 w-20 rounded-full object-cover ring-2 ring-gold"
          />
          <h1 className="mt-4 font-display text-3xl font-extrabold text-forest">Ice Cream Safa</h1>
          <p className="mt-1 text-xs font-extrabold uppercase tracking-[0.3em] text-gold">
            Login
          </p>
          <span className="mx-auto mt-3 block h-[3px] w-10 bg-gold" />
          <p className="mt-3 text-sm text-mut">
            Sign in to manage the menu, prices and photos.
          </p>
          <label className="mt-6 block text-left text-sm font-bold text-forest">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-sm border-2 border-line px-3 py-2.5 outline-none focus:border-gold"
              placeholder="Password"
              autoFocus
            />
          </label>
          {loginError && <p className="mt-3 rounded-sm bg-red-50 px-3 py-2 text-left text-sm font-bold text-red-700">{loginError}</p>}
          <button
            type="submit"
            className="mt-5 w-full rounded-sm bg-gold py-3 font-display text-base font-extrabold text-white hover:bg-gold-2 hover:text-forest"
          >
            Login
          </button>
          <a href="/" className="mt-3 block text-sm font-bold text-gold">
            ← Back to the website
          </a>
        </form>
      </main>
    );
  }

  if (!content) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream">
        <p className="font-display text-lg font-bold text-forest">Could not load content.</p>
      </main>
    );
  }

  const inputCls =
    "mt-1 w-full rounded-sm border-2 border-line bg-white px-3 py-2 text-sm outline-none focus:border-gold";
  const labelCls = "block text-xs font-extrabold uppercase tracking-wide text-mut";

  const filteredItems = content.items.filter((it) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      it.name.toLowerCase().includes(q) ||
      (it.description || "").toLowerCase().includes(q);
    const matchesCat = filterCat === "all" || it.category === filterCat;
    return matchesSearch && matchesCat;
  });

  const catLabel = (id: string) =>
    content.categories.find((c) => c.id === id)?.label ?? id;

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      {/* Deep-green header with gold rule */}
      <header className="border-b-4 border-gold bg-forest-3 text-cream">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-gold font-display text-2xl font-extrabold text-forest">
              S
            </div>
            <div>
              <p className="font-display text-xl font-extrabold leading-none">Ice Cream Safa</p>
              <p className="mt-1 text-[11px] font-extrabold uppercase tracking-[0.22em] text-gold-2">
                Admin panel
              </p>
            </div>
          </div>
          <div className="ml-auto flex gap-2">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="rounded-sm border-2 border-gold/60 px-4 py-2 text-sm font-bold text-cream hover:border-gold hover:text-gold-2"
            >
              View site ↗
            </a>
            <button
              type="button"
              onClick={logout}
              className="rounded-sm bg-gold px-4 py-2 font-display text-sm font-extrabold text-white hover:bg-gold-2 hover:text-forest"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-5 lg:flex-row">
        {/* Sidebar navigation */}
        <aside className="lg:w-64 lg:shrink-0">
          <nav className="flex gap-2 overflow-x-auto pb-1 lg:sticky lg:top-5 lg:flex-col lg:overflow-visible lg:pb-0">
            {SECTIONS.map((s) => {
              const active = section === s.id;
              const count =
                s.id === "items"
                  ? content.items.length
                  : s.id === "categories"
                    ? content.categories.length
                    : null;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSection(s.id)}
                  className={`flex shrink-0 items-center gap-3 rounded-sm border-l-4 px-4 py-3 text-left shadow-sm transition-colors ${
                    active
                      ? "border-gold bg-forest text-white"
                      : "border-transparent bg-white text-mut hover:text-forest"
                  }`}
                >
                  <span className="min-w-0">
                    <span
                      className={`block truncate font-display text-sm font-extrabold ${
                        active ? "text-white" : "text-forest"
                      }`}
                    >
                      {s.label}
                    </span>
                    <span
                      className={`block truncate text-xs ${active ? "text-cream/70" : "text-mut"}`}
                    >
                      {s.hint}
                    </span>
                  </span>
                  {count !== null && (
                    <span
                      className={`ml-auto rounded-sm px-2 py-0.5 text-xs font-extrabold ${
                        active ? "bg-gold text-forest" : "bg-cream-2 text-forest-2"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* GitHub connection status */}
          <div className="mt-4 hidden rounded-sm border-t-4 border-gold bg-white p-4 shadow-sm lg:block">
            <h3 className="font-display text-sm font-extrabold text-forest">Publishing</h3>
            <p className="mt-1 text-xs leading-relaxed text-mut">
              Changes save to GitHub and go live when Vercel redeploys (usually under a minute).
            </p>
            <p className="mt-2 text-xs font-bold">
              {status &&
                (status.hasToken ? (
                  <span className="text-forest-2">
                    GitHub connected ({status.owner}/{status.repo} · {status.branch}).
                  </span>
                ) : (
                  <span className="text-red-600">
                    GitHub token NOT set — saving is disabled until GITHUB_TOKEN is added in
                    Vercel.
                  </span>
                ))}
            </p>
          </div>
        </aside>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          {!status?.hasToken && (
            <p className="rounded-sm border-l-4 border-gold bg-amber-50 px-4 py-3 text-sm font-bold text-amber-800 shadow-sm">
              Saving is off: add a fine-grained GitHub personal access token (contents: read &amp;
              write, this repository only) as GITHUB_TOKEN in Vercel → Settings → Environment
              Variables, then redeploy. Until then you can edit here, but nothing will be saved.
            </p>
          )}

          {saveMsg && (
            <p
              className={`mt-3 rounded-sm border-l-4 px-4 py-3 text-sm font-bold shadow-sm ${
                saveMsg.ok
                  ? "border-forest-2 bg-cream-2 text-forest-2"
                  : "border-red-500 bg-red-50 text-red-700"
              }`}
            >
              {saveMsg.text}
            </p>
          )}

          {section === "items" && (
            <section>
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-forest">Menu Items</h2>
                  <p className="mt-0.5 text-sm text-mut">
                    {content.items.length} items · {content.categories.length} categories · flat{" "}
                    {content.flatPrice} {content.currency}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addItem}
                  className="ml-auto rounded-sm bg-gold px-4 py-2.5 font-display text-sm font-extrabold text-white shadow-sm hover:bg-gold-2 hover:text-forest"
                >
                  + Add item
                </button>
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search items…"
                  className="flex-1 rounded-sm border-2 border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-gold"
                />
                <select
                  value={filterCat}
                  onChange={(e) => setFilterCat(e.target.value)}
                  className="rounded-sm border-2 border-line bg-white px-3 py-2.5 text-sm font-bold text-forest outline-none focus:border-gold"
                >
                  <option value="all">All categories</option>
                  {content.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 space-y-3">
                {filteredItems.length === 0 && (
                  <p className="rounded-sm bg-white px-4 py-6 text-center text-sm font-bold text-mut shadow-sm">
                    No items match “{search}”{filterCat !== "all" ? ` in ${catLabel(filterCat)}` : ""}.
                  </p>
                )}
                {filteredItems.map((item) => {
                  const open = openItemId === item.id;
                  return (
                    <article
                      key={item.id}
                      className={`overflow-hidden rounded-sm bg-white shadow-sm transition-colors ${
                        open ? "border-t-4 border-gold" : "hover:border-gold"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenItemId(open ? null : item.id)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.photo}
                          alt=""
                          className="h-14 w-14 shrink-0 rounded-sm object-cover"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-display text-base font-extrabold text-forest">
                            {item.name || "Untitled item"}
                          </span>
                          <span className="mt-0.5 block text-xs font-bold text-mut">
                            {catLabel(item.category)}
                          </span>
                        </span>
                        <span className="shrink-0 rounded-sm bg-cream-2 px-2.5 py-1 font-display text-sm font-extrabold text-forest-2">
                          {item.price} {content.currency}
                        </span>
                        <span className="shrink-0 text-sm font-extrabold text-gold">
                          {open ? "▲ Close" : "▼ Edit"}
                        </span>
                      </button>

                      {open && (
                        <div className="border-t border-line px-4 py-4">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                            <label className={`${labelCls} sm:col-span-2`}>
                              Video (YouTube link or direct video URL)
                              <input
                                className={inputCls}
                                type="url"
                                placeholder="https://www.youtube.com/watch?v=... — leave empty for no video"
                                value={item.video || ""}
                                onChange={(e) => updateItem(item.id, { video: e.target.value })}
                              />
                              <span className="mt-1 block text-[11px] font-semibold normal-case tracking-normal text-mut">
                                Paste a YouTube link or a direct .mp4/.webm link. The video plays in the
                                product-details popup. Leave empty to show no video.
                              </span>
                            </label>
                          </div>
                          <div className="mt-4 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setOpenItemId(null)}
                              className="rounded-sm border-2 border-line bg-white px-4 py-2 text-sm font-bold text-forest"
                            >
                              Done
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              className="rounded-sm bg-red-50 px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-100"
                            >
                              Remove item
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {section === "categories" && (
            <section>
              <h2 className="font-display text-2xl font-extrabold text-forest">Categories &amp; Price</h2>
              <p className="mt-0.5 text-sm text-mut">
                Labels shown on the menu tabs, and the flat price for every item.
              </p>

              <div className="mt-4 rounded-sm border-t-4 border-gold bg-white p-5 shadow-sm">
                <h3 className="font-display text-lg font-extrabold text-forest">Categories</h3>
                <p className="mt-1 text-sm text-mut">
                  Label and photo for each category card on the homepage. Pick any shop photo —
                  you can change these any time.
                </p>
                <div className="mt-3 space-y-3">
                  {content.categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex flex-col gap-3 rounded-sm border border-line bg-cream p-3 sm:flex-row sm:items-start"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cat.image || AVAILABLE_PHOTOS[0].path}
                        alt=""
                        className="h-16 w-16 shrink-0 rounded-sm object-cover"
                      />
                      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className={labelCls}>
                          Label ({cat.id})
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
                        <label className={labelCls}>
                          Photo
                          <select
                            className={inputCls}
                            value={cat.image || ""}
                            onChange={(e) =>
                              setContent((c) =>
                                c
                                  ? {
                                      ...c,
                                      categories: c.categories.map((x) =>
                                        x.id === cat.id ? { ...x, image: e.target.value } : x
                                      ),
                                    }
                                  : c
                              )
                            }
                          >
                            {AVAILABLE_PHOTOS.map((p) => (
                              <option key={p.path} value={p.path}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 rounded-sm border-t-4 border-gold bg-white p-5 shadow-sm">
                <h3 className="font-display text-lg font-extrabold text-forest">Flat price</h3>
                <p className="mt-1 text-sm text-mut">
                  Shown on the site; each item also keeps its own price.
                </p>
                <label className={`${labelCls} mt-3 max-w-xs`}>
                  Price ({content.currency})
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
            </section>
          )}

          {section === "shop" && (
            <section>
              <h2 className="font-display text-2xl font-extrabold text-forest">Shop Info</h2>
              <p className="mt-0.5 text-sm text-mut">
                Name, contact details and address shown in the footer and contact section.
              </p>

              <div className="mt-4 rounded-sm border-t-4 border-gold bg-white p-5 shadow-sm">
                <h3 className="font-display text-lg font-extrabold text-forest">Identity</h3>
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
                </div>
              </div>

              <div className="mt-4 rounded-sm border-t-4 border-gold bg-white p-5 shadow-sm">
                <h3 className="font-display text-lg font-extrabold text-forest">Contact</h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                </div>
              </div>

              <div className="mt-4 rounded-sm border-t-4 border-gold bg-white p-5 shadow-sm">
                <h3 className="font-display text-lg font-extrabold text-forest">Address &amp; map</h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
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
              </div>
            </section>
          )}

          {section === "hero" && (
            <section>
              <h2 className="font-display text-2xl font-extrabold text-forest">Hero</h2>
              <p className="mt-0.5 text-sm text-mut">
                The first slide of the homepage banner — the other slides use the shop photos.
              </p>
              <div className="mt-4 rounded-sm border-t-4 border-gold bg-white p-5 shadow-sm">
                <div className="grid grid-cols-1 gap-3">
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
                    className="mt-1 h-56 w-full rounded-sm object-cover"
                  />
                </div>
              </div>
            </section>
          )}

          <p className="mt-6 text-center text-xs text-mut">
            Edits are saved to GitHub only when you press “Save to GitHub”. The live site updates
            after Vercel redeploys (usually under a minute). Raw file: public/content.json in the
            repo. Admin password and GitHub token live in Vercel environment variables — never in
            this panel.
          </p>
        </div>
      </div>

      {/* Sticky save bar */}
      <div className="sticky bottom-0 border-t-2 border-gold bg-white/95 shadow-[0_-4px_16px_rgba(30,138,74,0.12)] backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <p className="text-sm font-bold">
            {dirty ? (
              <span className="text-amber-700">● Unsaved changes</span>
            ) : (
              <span className="text-forest-2">✓ All changes saved</span>
            )}
          </p>
          <button
            type="button"
            onClick={save}
            disabled={saving || !status?.hasToken}
            className="ml-auto rounded-sm bg-forest-2 px-6 py-2.5 font-display text-sm font-extrabold text-white shadow disabled:cursor-not-allowed disabled:opacity-50 hover:bg-forest"
          >
            {saving ? "Saving…" : "Save to GitHub"}
          </button>
        </div>
      </div>
    </div>
  );
}
