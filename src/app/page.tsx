"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_CONTENT,
  fetchContent,
  formatPrice,
  waLink,
  type MenuItem,
  type SiteContent,
} from "@/lib/content";
import ProductModal from "@/components/ProductModal";
import CartDrawer from "@/components/CartDrawer";

const CART_KEY = "safa-cart-v1";
const STRIP = ["Vanilla", "Strawberry", "Mango", "Chocolate", "Blueberry", "Oreo", "Nutella", "Rose"];

function ConeLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M24 44 12 22h24L24 44z" fill="#f5c07a" />
      <path d="M14.5 26.5 24 44l9.5-17.5" fill="none" stroke="#d99a4e" strokeWidth="1.6" />
      <path d="M17 25l14-2M15.5 30.5 31 28M18.5 36l11-1.5" stroke="#d99a4e" strokeWidth="1.4" />
      <circle cx="24" cy="14" r="11" fill="#ff5c9d" />
      <circle cx="19" cy="11" r="3.2" fill="#ffd6e7" />
      <circle cx="29" cy="16" r="2.4" fill="#ffb1d2" />
      <circle cx="24" cy="4.5" r="2.6" fill="#e0226f" />
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-2-1.2 7.6 7.6 0 0 1-1.4-1.7c-.1-.3 0-.4.1-.5l.4-.4c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.9 2.9 4.5 4 .6.3 1.1.4 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z" />
    </svg>
  );
}

function CartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
      <path d="M3 4h2.5l2.2 11.5a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.2L21 8H6" />
      <circle cx="10" cy="20.5" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="17.5" cy="20.5" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
    </svg>
  );
}

function PinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
      <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

/** Highlight "Ice Cream" in the hero title with the pink accent. */
function HeroTitle({ title }: { title: string }) {
  const parts = title.split(/ice cream/i);
  if (parts.length < 2) {
    return <>{title}</>;
  }
  const match = title.match(/ice cream/i)?.[0] ?? "Ice Cream";
  return (
    <>
      {parts[0]}
      <span className="text-candy-500">{match}</span>
      {parts.slice(1).join("Ice Cream")}
    </>
  );
}

export default function HomePage() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [activeCat, setActiveCat] = useState<string>("all");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const [toast, setToast] = useState<string>("");

  useEffect(() => {
    fetchContent().then(setContent);
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) setCart(JSON.parse(saved) as Record<string, number>);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  const shop = content.shop;
  const items = content.items;
  const categories = content.categories;

  const catLabel = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of categories) m.set(c.id, c.label);
    return m;
  }, [categories]);

  const catCount = useMemo(() => {
    const m = new Map<string, number>();
    for (const i of items) m.set(i.category, (m.get(i.category) ?? 0) + 1);
    return m;
  }, [items]);

  const visible = useMemo(
    () => (activeCat === "all" ? items : items.filter((i) => i.category === activeCat)),
    [items, activeCat]
  );

  const cartLines = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => {
          const item = items.find((i) => i.id === id);
          return item ? { item, qty } : null;
        })
        .filter((l): l is { item: MenuItem; qty: number } => l !== null && l.qty > 0),
    [cart, items]
  );
  const cartCount = cartLines.reduce((s, l) => s + l.qty, 0);
  const cartTotal = cartLines.reduce((s, l) => s + l.item.price * l.qty, 0);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2200);
  };

  const addToCart = (item: MenuItem, qty: number) => {
    setCart((c) => ({ ...c, [item.id]: Math.min(20, (c[item.id] ?? 0) + qty) }));
    showToast(`${item.name} added — ${formatPrice(item.price * qty, content.currency)}`);
  };

  const setQty = (itemId: string, qty: number) => {
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[itemId];
      else next[itemId] = Math.min(20, qty);
      return next;
    });
  };

  return (
    <div className="min-h-screen">
      {/* Header — cocoa bar, pink bottom border */}
      <header className="sticky top-0 z-40 border-b-4 border-candy-500 bg-cocoa">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-candy-500">
              <ConeLogo className="h-9 w-9" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-xl font-extrabold text-white">
                Ice Cream Safa
              </span>
              <span className="mt-1 block text-xs font-bold text-candy-200" dir="rtl">
                {shop.nameAr} · Al Nuzha, Makkah
              </span>
            </span>
          </a>
          <nav className="ml-auto hidden items-center gap-6 text-sm font-bold text-white/80 md:flex">
            <a href="#menu" className="hover:text-white">
              Menu
            </a>
            <a href="#visit" className="hover:text-white">
              Visit Us
            </a>
            <a href={`tel:${shop.phone}`} className="flex items-center gap-1.5 hover:text-white">
              <PhoneIcon className="h-4 w-4" /> Call
            </a>
          </nav>
          <a
            href={waLink(shop.whatsapp, `Hello ${shop.name}!`)}
            target="_blank"
            rel="noreferrer"
            className="ml-auto hidden items-center gap-2 bg-whatsapp px-4 py-2.5 text-sm font-extrabold text-white transition hover:brightness-110 md:ml-0 md:flex"
          >
            <WhatsAppIcon className="h-4 w-4" /> <span className="hidden lg:inline">WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex shrink-0 items-center gap-2 bg-candy-500 px-4 py-2.5 font-display text-sm font-extrabold text-white transition hover:bg-candy-600"
            aria-label={`Open cart, ${cartCount} items`}
          >
            <CartIcon className="h-5 w-5" />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="bg-cocoa px-2 py-0.5 text-xs font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Hero — split: copy left, photo right */}
      <section id="top" className="bg-cream">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:py-14 lg:grid-cols-2 lg:items-center lg:py-16">
          <div className="order-2 lg:order-1">
            <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-candy-600">
              Soft-serve · Al Nuzha, Makkah
            </p>
            <h1 className="mt-4 font-display text-5xl font-extrabold leading-[0.95] text-cocoa sm:text-6xl">
              <HeroTitle title={content.hero.title} />
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-cocoa-soft">
              {content.hero.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-6">
              <div>
                <p className="font-display text-3xl font-extrabold text-cocoa">{items.length}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-cocoa-soft">Items</p>
              </div>
              <div className="h-10 w-px bg-cocoa/15" />
              <div>
                <p className="font-display text-3xl font-extrabold text-cocoa">{categories.length}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-cocoa-soft">Categories</p>
              </div>
              <div className="h-10 w-px bg-cocoa/15" />
              <div>
                <p className="font-display text-3xl font-extrabold text-candy-600">
                  {formatPrice(content.flatPrice, content.currency)}
                </p>
                <p className="text-xs font-bold uppercase tracking-wider text-cocoa-soft">Every item</p>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#menu"
                className="bg-candy-500 px-7 py-3.5 font-display text-base font-extrabold text-white transition hover:bg-candy-600"
              >
                See the menu
              </a>
              <a
                href={waLink(shop.whatsapp, `Hello ${shop.name}! I would like to order.`)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 border-2 border-cocoa bg-white px-6 py-3 font-display text-base font-extrabold text-cocoa transition hover:border-candy-500 hover:text-candy-600"
              >
                <WhatsAppIcon className="h-5 w-5 text-whatsapp" /> Order on WhatsApp
              </a>
            </div>
            <p className="mt-5 font-display text-base font-extrabold text-cocoa" dir="rtl">
              {shop.nameAr}
            </p>
          </div>
          <div className="relative order-1 lg:order-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={content.hero.photo}
              alt="Ice Cream Safa shop — Life is better with Ice Cream"
              className="aspect-[4/3] w-full object-cover sm:aspect-[16/10]"
            />
            <div className="absolute bottom-4 left-4 bg-gold px-4 py-3 leading-none">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-cocoa">Flat price</p>
              <p className="mt-1 font-display text-xl font-extrabold text-cocoa">
                Everything {formatPrice(content.flatPrice, content.currency)}
              </p>
            </div>
            <span className="absolute right-4 top-4 bg-white/95 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-candy-700">
              {content.hero.badge}
            </span>
          </div>
        </div>
      </section>

      {/* Flavour marquee */}
      <div className="overflow-hidden bg-candy-500 py-3" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-0">
          {[...STRIP, ...STRIP, ...STRIP, ...STRIP].map((f, i) => (
            <span key={i} className="flex items-center font-display text-sm font-extrabold text-white">
              <span className="px-5">{f}</span>
              <span className="text-gold">◆</span>
            </span>
          ))}
        </div>
      </div>

      {/* Menu */}
      <section id="menu" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:py-16">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-candy-600">
            Our menu
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold text-cocoa sm:text-5xl">
            Pick your favourite
          </h2>
          <p className="mt-3 max-w-xl text-cocoa-soft">
            Cones, plates, cups, boxes, minis and fresh juice — every item{" "}
            <strong className="text-cocoa">{formatPrice(content.flatPrice, content.currency)}</strong>.
            Tap any item to see it up close.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCat("all")}
            className={`px-4 py-2.5 font-display text-sm font-extrabold transition ${
              activeCat === "all"
                ? "bg-cocoa text-white"
                : "border border-cocoa/20 bg-white text-cocoa hover:border-cocoa"
            }`}
          >
            All Items <span className={activeCat === "all" ? "text-candy-300" : "text-candy-600"}>{items.length}</span>
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCat(c.id)}
              className={`px-4 py-2.5 font-display text-sm font-extrabold transition ${
                activeCat === c.id
                  ? "bg-candy-500 text-white"
                  : "border border-cocoa/20 bg-white text-cocoa hover:border-candy-500 hover:text-candy-600"
              }`}
            >
              {c.label}{" "}
              <span className={activeCat === c.id ? "text-white/80" : "text-candy-600"}>
                {catCount.get(c.id) ?? 0}
              </span>
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="py-16 text-center text-cocoa-soft">
            No items in this category yet — check back soon, or ask us on WhatsApp.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => (
              <article
                key={item.id}
                className="group cursor-pointer border border-cocoa/10 bg-white transition hover:-translate-y-1 hover:border-candy-300 hover:shadow-xl hover:shadow-candy-500/10"
                onClick={() => setSelected(item)}
              >
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.photo}
                    alt={item.name}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute right-3 top-3 bg-candy-500 px-3 py-1.5 font-display text-sm font-extrabold text-white">
                    {formatPrice(item.price, content.currency)}
                  </span>
                  <span className="absolute bottom-3 left-3 bg-cocoa px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                    {catLabel.get(item.category) ?? item.category}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-xl font-extrabold leading-snug text-cocoa">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-cocoa-soft">{item.description}</p>
                  {item.flavours.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.flavours.map((f) => (
                        <span
                          key={f}
                          className="border border-candy-300 bg-white px-2.5 py-1 text-xs font-bold text-candy-600"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(item, 1);
                      }}
                      className="flex flex-1 items-center justify-center gap-2 bg-candy-500 px-4 py-3 font-display text-sm font-extrabold text-white transition hover:bg-candy-600"
                    >
                      <CartIcon className="h-4 w-4" /> Add to cart
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(item);
                      }}
                      className="border-2 border-cocoa px-4 py-2.5 font-display text-sm font-extrabold text-cocoa transition hover:border-candy-500 hover:text-candy-600"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Visit us — cocoa section */}
      <section id="visit" className="border-t-[6px] border-candy-500 bg-cocoa text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-candy-300">
                Visit us
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">
                Find us in Al Nuzha, Makkah
              </h2>
              <p className="mt-4 leading-relaxed text-white/75">{shop.tagline}</p>
              <div className="mt-6 space-y-4 text-[15px]">
                <p className="flex items-start gap-3">
                  <PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-candy-400" />
                  <span>
                    {shop.addressEn}
                    <span className="mt-1 block text-white/60" dir="rtl">
                      {shop.addressAr}
                    </span>
                  </span>
                </p>
                <p className="flex items-center gap-3">
                  <PhoneIcon className="h-5 w-5 shrink-0 text-candy-400" />
                  <a href={`tel:${shop.phone}`} className="font-bold text-white hover:text-candy-200">
                    {shop.phoneDisplay}
                  </a>
                </p>
                {shop.hours && (
                  <p>
                    <strong>Hours:</strong> {shop.hours}
                  </p>
                )}
              </div>
            </div>
            <div className="bg-cream p-6 text-cocoa sm:p-8">
              <p className="font-display text-2xl font-extrabold">Order ahead</p>
              <p className="mt-2 text-sm leading-relaxed text-cocoa-soft">
                Pick your items from the menu, send the order on WhatsApp, and collect it fresh
                from the shop. Every item is just {formatPrice(content.flatPrice, content.currency)}.
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <a
                  href={waLink(shop.whatsapp, `Hello ${shop.name}!`)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 bg-whatsapp px-5 py-3.5 font-display font-extrabold text-white transition hover:brightness-110"
                >
                  <WhatsAppIcon className="h-5 w-5" /> Chat on WhatsApp
                </a>
                <a
                  href={`https://www.google.com/maps?q=${shop.mapLat},${shop.mapLon}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 border-2 border-cocoa px-5 py-3 font-display font-extrabold text-cocoa transition hover:border-candy-500 hover:text-candy-600"
                >
                  <PinIcon className="h-5 w-5" /> Get directions
                </a>
              </div>
            </div>
          </div>
          <div className="mt-10">
            <iframe
              title="Ice Cream Safa location — Al Nuzha, Makkah"
              src={`https://www.google.com/maps?q=${shop.mapLat},${shop.mapLon}&z=15&output=embed`}
              className="h-80 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-cocoa-3 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center bg-candy-500">
                <ConeLogo className="h-9 w-9" />
              </span>
              <span>
                <span className="block font-display text-xl font-extrabold">Ice Cream Safa</span>
                <span className="mt-1 block text-sm font-bold text-candy-200" dir="rtl">
                  {shop.nameAr}
                </span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">{shop.tagline}</p>
            <p className="mt-4 text-sm font-bold text-white/80">
              Every item {formatPrice(content.flatPrice, content.currency)} · Order:{" "}
              <a href={`tel:${shop.phone}`} className="text-white hover:text-candy-200">
                {shop.phoneDisplay}
              </a>
            </p>
          </div>
          <div className="text-sm text-white/70">
            <p className="font-display font-extrabold text-white">Visit us</p>
            <p className="mt-2 max-w-xs leading-relaxed">{shop.addressEn}</p>
            <p className="mt-1 text-white/50" dir="rtl">
              {shop.addressAr}
            </p>
          </div>
          <div className="text-sm">
            <p className="font-display font-extrabold">Quick links</p>
            <ul className="mt-2 space-y-2 text-white/70">
              <li>
                <a href="#menu" className="hover:text-white">
                  Menu
                </a>
              </li>
              <li>
                <a href="#visit" className="hover:text-white">
                  Visit us
                </a>
              </li>
              <li>
                <a
                  href={waLink(shop.whatsapp, `Hello ${shop.name}!`)}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  Order on WhatsApp
                </a>
              </li>
              <li>
                <a href="/admin" className="text-white/40 hover:text-white">
                  Admin
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-white/40">
          © {new Date().getFullYear()} Ice Cream Safa, Makkah — Everything {formatPrice(content.flatPrice, content.currency)}
        </div>
      </footer>

      {/* Floating WhatsApp button */}
      <a
        href={waLink(shop.whatsapp, `Hello ${shop.name}! I would like to order.`)}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center bg-whatsapp text-white shadow-xl transition hover:brightness-110"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>

      {/* Floating cart bar on mobile when items exist */}
      {cartCount > 0 && !cartOpen && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="fixed inset-x-4 bottom-5 z-40 flex items-center justify-between bg-cocoa px-5 py-3.5 font-display font-extrabold text-white shadow-2xl sm:hidden"
        >
          <span className="flex items-center gap-2">
            <CartIcon className="h-5 w-5" /> {cartCount} item{cartCount > 1 ? "s" : ""}
          </span>
          <span>
            View order • {formatPrice(cartTotal, content.currency)}
          </span>
        </button>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 z-[85] -translate-x-1/2 animate-pop bg-cocoa px-5 py-2.5 text-sm font-bold text-white shadow-xl sm:bottom-6">
          {toast}
        </div>
      )}

      {selected && (
        <ProductModal
          item={selected}
          currency={content.currency}
          whatsapp={shop.whatsapp}
          shopName={shop.name}
          categoryLabel={catLabel.get(selected.category) ?? selected.category}
          onAdd={addToCart}
          onClose={() => setSelected(null)}
        />
      )}

      {cartOpen && (
        <CartDrawer
          lines={cartLines}
          currency={content.currency}
          whatsapp={shop.whatsapp}
          shopName={shop.name}
          onQty={setQty}
          onRemove={(id) => setQty(id, 0)}
          onClear={() => setCart({})}
          onClose={() => setCartOpen(false)}
        />
      )}
    </div>
  );
}
