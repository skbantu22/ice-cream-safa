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
const STRIP = ["Vanilla", "Strawberry", "Mango", "Chocolate", "Blueberry", "Oreo", "Nutella", "Rainbow"];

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
    window.setTimeout(() => setToast(""), 1800);
  };

  const addToCart = (item: MenuItem, qty: number) => {
    setCart((c) => ({ ...c, [item.id]: Math.min(20, (c[item.id] ?? 0) + qty) }));
    showToast(`${item.name} added to your order`);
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
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-candy-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <a href="#top" className="flex items-center gap-2">
            <ConeLogo className="h-10 w-10 animate-wiggle" />
            <span className="leading-none">
              <span className="block font-display text-xl font-extrabold text-cocoa">
                Ice Cream Safa
              </span>
              <span className="block text-sm font-bold text-candy-600" dir="rtl">
                {shop.nameAr}
              </span>
            </span>
          </a>
          <nav className="ml-auto hidden items-center gap-5 text-sm font-bold text-cocoa-soft sm:flex">
            <a href="#menu" className="hover:text-candy-600">
              Menu
            </a>
            <a href="#visit" className="hover:text-candy-600">
              Visit us
            </a>
          </nav>
          <a
            href={waLink(shop.whatsapp, `Hello ${shop.name}!`)}
            target="_blank"
            rel="noreferrer"
            className="ml-auto hidden items-center gap-1.5 rounded-full bg-mint-500 px-3.5 py-2 text-sm font-extrabold text-white hover:bg-mint-600 sm:ml-0 sm:flex"
          >
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-2 rounded-full bg-candy-500 px-4 py-2 font-display text-sm font-extrabold text-white shadow-md shadow-candy-500/30 hover:bg-candy-600"
            aria-label={`Open cart, ${cartCount} items`}
          >
            <span aria-hidden="true">🧺</span> Cart
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-cocoa px-1 text-xs font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={content.hero.photo}
          alt="Ice Cream Safa shop — Life is better with Ice Cream"
          className="h-[62vh] min-h-[420px] w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cocoa/85 via-cocoa/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-4 pb-10">
          <span className="inline-block rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-candy-700">
            {content.hero.badge}
          </span>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-extrabold leading-[1.05] text-white drop-shadow sm:text-6xl">
            {content.hero.title}
          </h1>
          <p className="mt-3 max-w-xl text-base font-semibold text-white/90 sm:text-lg">
            {content.hero.subtitle}
          </p>
          <p className="mt-2 font-display text-lg font-extrabold text-white" dir="rtl">
            {shop.nameAr}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href="#menu"
              className="rounded-full bg-candy-500 px-6 py-3 font-display text-base font-extrabold text-white shadow-lg shadow-candy-500/40 transition hover:bg-candy-600"
            >
              See the menu
            </a>
            <a
              href={waLink(shop.whatsapp, `Hello ${shop.name}! I would like to order.`)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-full bg-white px-6 py-3 font-display text-base font-extrabold text-cocoa shadow-lg transition hover:bg-mint-50"
            >
              <WhatsAppIcon className="h-5 w-5 text-mint-600" /> Order on WhatsApp
            </a>
            <span className="rounded-full bg-mint-400/90 px-4 py-2 font-display text-base font-extrabold text-cocoa">
              Everything {formatPrice(content.flatPrice, content.currency)}
            </span>
          </div>
        </div>
      </section>

      {/* Flavour marquee */}
      <div className="overflow-hidden bg-candy-500 py-2.5" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-0">
          {[...STRIP, ...STRIP, ...STRIP, ...STRIP].map((f, i) => (
            <span key={i} className="flex items-center font-display text-sm font-extrabold text-white">
              <span className="px-4">{f}</span>
              <ConeLogo className="h-5 w-5" />
            </span>
          ))}
        </div>
      </div>

      {/* Menu */}
      <section id="menu" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12">
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-candy-600">
            Our menu
          </p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-cocoa sm:text-4xl">
            Pick your favourite
          </h2>
          <p className="mx-auto mt-2 max-w-md text-cocoa-soft">
            Cones, plates, cups, boxes, minis and fresh juice — every item{" "}
            <strong className="text-cocoa">{formatPrice(content.flatPrice, content.currency)}</strong>.
            Tap any item to see it up close.
          </p>
        </div>

        <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1">
          <button
            type="button"
            onClick={() => setActiveCat("all")}
            className={`shrink-0 rounded-full px-4 py-2 font-display text-sm font-extrabold transition ${
              activeCat === "all"
                ? "bg-cocoa text-white shadow"
                : "bg-white text-cocoa-soft hover:bg-candy-100"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCat(c.id)}
              className={`shrink-0 rounded-full px-4 py-2 font-display text-sm font-extrabold transition ${
                activeCat === c.id
                  ? "bg-candy-500 text-white shadow shadow-candy-500/30"
                  : "bg-white text-cocoa-soft hover:bg-candy-100"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="py-16 text-center text-cocoa-soft">
            No items in this category yet — check back soon, or ask us on WhatsApp.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => (
              <article
                key={item.id}
                className="group cursor-pointer overflow-hidden rounded-3xl bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl"
                onClick={() => setSelected(item)}
              >
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.photo}
                    alt={item.name}
                    loading="lazy"
                    className="h-52 w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-candy-500 px-3 py-1 font-display text-sm font-extrabold text-white shadow">
                    {formatPrice(item.price, content.currency)}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-display text-lg font-extrabold leading-snug text-cocoa">
                    {item.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-cocoa-soft">{item.description}</p>
                  {item.flavours.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {item.flavours.slice(0, 3).map((f) => (
                        <span
                          key={f}
                          className="rounded-full bg-mint-100 px-2 py-0.5 text-xs font-bold text-mint-600"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(item, 1);
                      }}
                      className="flex-1 rounded-full bg-candy-500 py-2.5 font-display text-sm font-extrabold text-white transition hover:bg-candy-600"
                    >
                      + Add to cart
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(item);
                      }}
                      className="rounded-full border-2 border-cream-dark px-4 py-2 font-display text-sm font-extrabold text-cocoa transition hover:border-candy-300"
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

      {/* Visit us */}
      <section id="visit" className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-candy-600">
              Visit us
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-cocoa">
              Find us in Al Nuzha, Makkah
            </h2>
            <p className="mt-3 leading-relaxed text-cocoa-soft">{shop.tagline}</p>
            <div className="mt-5 space-y-3 text-[15px]">
              <p>
                <strong className="text-cocoa">Address:</strong>
                <br />
                {shop.addressEn}
              </p>
              <p dir="rtl" className="text-right text-cocoa-soft">
                {shop.addressAr}
              </p>
              <p>
                <strong className="text-cocoa">Phone / WhatsApp:</strong>{" "}
                <a href={`tel:${shop.phone}`} className="font-bold text-candy-600">
                  {shop.phoneDisplay}
                </a>
              </p>
              {shop.hours && (
                <p>
                  <strong className="text-cocoa">Hours:</strong> {shop.hours}
                </p>
              )}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={waLink(shop.whatsapp, `Hello ${shop.name}!`)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full bg-mint-500 px-5 py-3 font-display font-extrabold text-white hover:bg-mint-600"
              >
                <WhatsAppIcon className="h-5 w-5" /> Chat on WhatsApp
              </a>
              <a
                href={`https://www.google.com/maps?q=${shop.mapLat},${shop.mapLon}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border-2 border-cream-dark px-5 py-3 font-display font-extrabold text-cocoa hover:border-candy-300"
              >
                Open in Maps
              </a>
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl shadow-lg">
            <iframe
              title="Ice Cream Safa location — Al Nuzha, Makkah"
              src={`https://www.google.com/maps?q=${shop.mapLat},${shop.mapLon}&z=15&output=embed`}
              className="h-80 w-full border-0 lg:h-full lg:min-h-[360px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-cocoa text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ConeLogo className="h-10 w-10" />
              <span>
                <span className="block font-display text-xl font-extrabold">Ice Cream Safa</span>
                <span className="block text-sm font-bold text-candy-200" dir="rtl">
                  {shop.nameAr}
                </span>
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm text-white/70">{shop.tagline}</p>
          </div>
          <div className="text-sm text-white/80">
            <p className="font-display font-extrabold text-white">Visit us</p>
            <p className="mt-2 max-w-xs">{shop.addressEn}</p>
            <p className="mt-1" dir="rtl">
              {shop.addressAr}
            </p>
            <p className="mt-2">
              <a href={`tel:${shop.phone}`} className="font-bold text-white hover:text-candy-200">
                {shop.phoneDisplay}
              </a>
            </p>
          </div>
          <div className="text-sm">
            <p className="font-display font-extrabold">Quick links</p>
            <ul className="mt-2 space-y-1 text-white/80">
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
        <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
          © {new Date().getFullYear()} Ice Cream Safa, Makkah — Everything {formatPrice(content.flatPrice, content.currency)}
        </div>
      </footer>

      {/* Floating WhatsApp button */}
      <a
        href={waLink(shop.whatsapp, `Hello ${shop.name}! I would like to order.`)}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-xl transition hover:scale-105"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>

      {/* Floating cart bar on mobile when items exist */}
      {cartCount > 0 && !cartOpen && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="fixed inset-x-4 bottom-5 z-40 flex items-center justify-between rounded-full bg-cocoa px-5 py-3.5 font-display font-extrabold text-white shadow-2xl sm:hidden"
        >
          <span>
            🧺 {cartCount} item{cartCount > 1 ? "s" : ""}
          </span>
          <span>
            View order • {formatPrice(cartTotal, content.currency)}
          </span>
        </button>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 z-[85] -translate-x-1/2 rounded-full bg-cocoa px-5 py-2.5 text-sm font-bold text-white shadow-xl animate-pop sm:bottom-6">
          {toast}
        </div>
      )}

      {selected && (
        <ProductModal
          item={selected}
          currency={content.currency}
          whatsapp={shop.whatsapp}
          shopName={shop.name}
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
