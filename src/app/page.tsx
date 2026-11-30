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

/** Ice-cream cone mark in Bismillah colours — gold scoop on a warm cone,
 * drawn to sit inside the deep-green logo square. */
function ConeLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M24 44 12 22h24L24 44z" fill="#e8c98a" />
      <path d="M14.5 26.5 24 44l9.5-17.5" fill="none" stroke="#c9972f" strokeWidth="1.6" />
      <path d="M17 25l14-2M15.5 30.5 31 28M18.5 36l11-1.5" stroke="#c9972f" strokeWidth="1.4" />
      <circle cx="24" cy="14" r="11" fill="#e4b855" />
      <circle cx="19" cy="11" r="3.2" fill="#fbf6ec" />
      <circle cx="29" cy="16" r="2.4" fill="#f3ead7" />
      <circle cx="24" cy="4.5" r="2.6" fill="#c9972f" />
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
      {/* Topbar — darkest green, like Bismillah */}
      <div className="bg-forest-3 text-[13px] text-cream-3">
        <div className="mx-auto flex w-[min(1200px,100%-32px)] flex-wrap items-center gap-x-6 gap-y-1 py-2">
          <a href={`tel:${shop.phone}`} className="flex items-center gap-1.5 text-white hover:text-gold-2">
            <PhoneIcon className="h-3.5 w-3.5" /> {shop.phoneDisplay}
          </a>
          <span className="hidden sm:inline">Al Nuzha, Makkah</span>
          <span className="hidden md:inline" dir="rtl">
            {shop.nameAr}
          </span>
          <a
            href={waLink(shop.whatsapp, `Hello ${shop.name}!`)}
            target="_blank"
            rel="noreferrer"
            className="ml-auto flex items-center gap-1.5 text-white hover:text-gold-2"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp ordering
          </a>
        </div>
      </div>

      {/* Header — deep green with the official logo in a white circular badge.
          Sticky, Bismillah structure: logo left, nav centre, actions right. */}
      <header className="sticky top-0 z-40 border-b-2 border-gold bg-forest shadow-[0_6px_24px_rgba(0,0,0,0.18)]">
        <div className="mx-auto flex w-[min(1200px,100%-32px)] items-center justify-between gap-4 py-2.5">
          <a href="#top" className="flex items-center gap-3">
            {/* Official logo — used as-is, in a clean white circular badge. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/safa-logo.jpg"
              alt="Ice Cream Safa — Sweet Moments, Happy Hearts"
              className="h-12 w-12 shrink-0 rounded-full bg-white object-cover p-0.5 ring-2 ring-gold-2"
            />
            <span className="leading-none">
              <span className="block font-display text-[22px] font-bold text-white">
                Ice Cream Safa
              </span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-2">
                Makkah · Al Nuzha
              </span>
            </span>
          </a>
          <nav className="hidden items-center gap-1 text-[15px] font-medium text-white/85 md:flex">
            <a href="#menu" className="px-3 py-2 hover:bg-forest-2 hover:text-white">
              Menu
            </a>
            <a href="#visit" className="px-3 py-2 hover:bg-forest-2 hover:text-white">
              Visit Us
            </a>
            <a href={`tel:${shop.phone}`} className="px-3 py-2 hover:bg-forest-2 hover:text-white">
              Contact
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <a
              href={waLink(shop.whatsapp, `Hello ${shop.name}!`)}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 bg-whatsapp px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 sm:flex"
            >
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex items-center gap-2 bg-gold px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gold-2 hover:text-forest"
              aria-label={`Open cart, ${cartCount} items`}
            >
              <CartIcon className="h-5 w-5" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center bg-forest px-1 text-[11px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero — full-bleed photo, deep-green overlay, gold button (Bismillah style) */}
      <section id="top" className="relative overflow-hidden bg-forest">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={content.hero.photo}
          alt="Ice Cream Safa shop — Life is better with Ice Cream"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-3/95 via-forest/80 to-forest/25" />
        <div className="relative mx-auto w-[min(1200px,100%-32px)] py-20 sm:py-28">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.18em] text-gold-2">
              Ice Cream Safa · Al Nuzha, Makkah
            </span>
            <h1 className="mt-3 font-display text-5xl font-bold leading-[1.08] text-white sm:text-6xl">
              Life is better with Ice Cream
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-cream-3">
              {content.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#menu"
                className="bg-gold px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-forest-3/40 transition hover:bg-gold-2 hover:text-forest"
              >
                Order Now
              </a>
              <a
                href={waLink(shop.whatsapp, `Hello ${shop.name}! I would like to order.`)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 border border-white/70 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-white hover:text-forest"
              >
                <WhatsAppIcon className="h-5 w-5" /> Order on WhatsApp
              </a>
            </div>
            <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-white/85">
              <span>
                <strong className="font-display text-lg text-gold-2">{items.length}</strong> items
              </span>
              <span className="text-gold-2">◆</span>
              <span>
                <strong className="font-display text-lg text-gold-2">{categories.length}</strong> categories
              </span>
              <span className="text-gold-2">◆</span>
              <span>
                Everything{" "}
                <strong className="font-display text-lg text-gold-2">
                  {formatPrice(content.flatPrice, content.currency)}
                </strong>
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Strip — cream, gold left borders (Bismillah style) */}
      <section className="border-b border-line bg-cream-2">
        <div className="mx-auto grid w-[min(1200px,100%-32px)] grid-cols-2 gap-3 py-5 lg:grid-cols-4">
          {[
            ["Fresh soft-serve", "Made fresh every day"],
            ["Everything 10 SAR", "One flat price, no surprises"],
            ["WhatsApp ordering", "Order & collect from the shop"],
            ["Al Nuzha, Makkah", "Find us in the heart of Makkah"],
          ].map(([b, s], i) => (
            <div
              key={b}
              className={`flex flex-col border-l-[3px] py-1 pl-4 text-sm text-mut ${i === 0 ? "border-gold" : "border-gold-2"}`}
            >
              <b className="text-[15px] text-forest">{b}</b>
              <span>{s}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Flavour marquee — gold band */}
      <div className="overflow-hidden bg-gold py-2.5" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-0">
          {[...STRIP, ...STRIP, ...STRIP, ...STRIP].map((f, i) => (
            <span key={i} className="flex items-center font-display text-sm font-bold text-white">
              <span className="px-5">{f}</span>
              <span className="text-forest">◆</span>
            </span>
          ))}
        </div>
      </div>

      {/* Categories — Bismillah "Our Menu Categories" rhythm: a grid of cards
          with a cream icon circle. Clicking one filters the menu below. */}
      <section className="mx-auto w-[min(1200px,100%-32px)] py-16">
        <div className="text-center">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Explore
          </span>
          <h2 className="mt-2 font-display text-4xl font-bold text-forest sm:text-5xl">
            Our Menu Categories
          </h2>
          <span className="mx-auto mt-3 block h-[3px] w-14 bg-gradient-to-r from-gold to-gold-2" />
          <p className="mx-auto mt-4 max-w-xl text-mut">
            From crunchy cones to fresh juice — every category, every item, just{" "}
            {formatPrice(content.flatPrice, content.currency)}.
          </p>
        </div>
        <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setActiveCat(c.id);
                document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="group flex flex-col items-center gap-1 border border-line bg-white px-3 py-7 text-center transition duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_10px_30px_rgba(14,59,46,0.10)]"
            >
              <span className="grid h-16 w-16 place-items-center bg-cream-2 transition duration-300 group-hover:rotate-[-6deg] group-hover:bg-gold-2">
                <ConeLogo className="h-10 w-10" />
              </span>
              <b className="mt-2 font-display text-lg font-bold leading-tight text-forest">
                {c.label}
              </b>
              <small className="text-[13px] text-mut">
                {catCount.get(c.id) ?? 0} items · {formatPrice(content.flatPrice, content.currency)} each
              </small>
            </button>
          ))}
        </div>
      </section>

      {/* Menu */}
      <section id="menu" className="scroll-mt-24 bg-cream py-16">
        <div className="mx-auto w-[min(1200px,100%-32px)]">
        <div className="text-center">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Our menu
          </span>
          <h2 className="mt-2 font-display text-4xl font-bold text-forest sm:text-5xl">
            Pick your favourite
          </h2>
          <span className="mx-auto mt-3 block h-[3px] w-14 bg-gradient-to-r from-gold to-gold-2" />
          <p className="mx-auto mt-4 max-w-xl text-mut">
            Cones, plates, cups, boxes, minis and fresh juice — every item{" "}
            <strong className="text-forest">{formatPrice(content.flatPrice, content.currency)}</strong>.
            Tap any item to see it up close.
          </p>
        </div>

        {/* Category tabs — Bismillah tab style: gold underline on active */}
        <div className="no-scrollbar -mx-4 mt-10 flex gap-1 overflow-x-auto border-b-2 border-line px-4">
          <button
            type="button"
            onClick={() => setActiveCat("all")}
            className={`shrink-0 border-b-[3px] px-4 py-2.5 text-sm font-semibold transition ${
              activeCat === "all"
                ? "-mb-[2px] border-gold text-forest"
                : "border-transparent text-mut hover:text-forest"
            }`}
          >
            All Items{" "}
            <span className="text-gold">({items.length})</span>
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCat(c.id)}
              className={`shrink-0 border-b-[3px] px-4 py-2.5 text-sm font-semibold transition ${
                activeCat === c.id
                  ? "-mb-[2px] border-gold text-forest"
                  : "border-transparent text-mut hover:text-forest"
              }`}
            >
              {c.label}{" "}
              <span className="text-gold">({catCount.get(c.id) ?? 0})</span>
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="py-16 text-center text-mut">
            No items in this category yet — check back soon, or ask us on WhatsApp.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => (
              <article
                key={item.id}
                className="group flex cursor-pointer flex-col overflow-hidden border border-line bg-white transition duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_10px_30px_rgba(14,59,46,0.10)]"
                onClick={() => setSelected(item)}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-cream-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.photo}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 bg-gold px-2.5 py-1 font-display text-sm font-bold text-white">
                    {formatPrice(item.price, content.currency)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-gold">
                    {catLabel.get(item.category) ?? item.category}
                  </p>
                  <h3 className="mt-1 font-display text-[22px] font-bold leading-snug text-forest">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-mut">{item.description}</p>
                  {item.flavours.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.flavours.map((f) => (
                        <span
                          key={f}
                          className="bg-cream-2 px-2.5 py-1 text-xs font-semibold text-forest-2"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 flex items-baseline gap-2 border-t border-line pt-4">
                    <span className="font-display text-xl font-bold text-forest">
                      {formatPrice(item.price, content.currency)}
                    </span>
                    <span className="text-xs font-medium text-mut">Flat price</span>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(item, 1);
                      }}
                      className="flex flex-1 items-center justify-center gap-2 bg-gold px-4 py-3 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(14,59,46,0.18)] transition hover:bg-gold-2 hover:text-forest"
                    >
                      <CartIcon className="h-4 w-4" /> Buy now
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(item);
                      }}
                      className="border-[1.5px] border-forest px-4 py-[11px] text-sm font-semibold text-forest transition hover:bg-forest hover:text-white"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        </div>
      </section>

      {/* Offer band — deep green gradient (Bismillah style) */}
      <section className="bg-gradient-to-br from-forest to-forest-3 text-white">
        <div className="mx-auto flex w-[min(1200px,100%-32px)] flex-col items-start justify-between gap-6 py-12 sm:flex-row sm:items-center">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.18em] text-gold-2">
              One flat price
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              Everything on the menu — just 10 SAR
            </h2>
            <p className="mt-2 max-w-xl text-cream-3/85">
              Cones, plates, cups, boxes, minis and fresh juice. No small print, no surprises —
              pick anything you like.
            </p>
          </div>
          <a
            href="#menu"
            className="shrink-0 bg-gold px-7 py-3.5 text-base font-semibold text-white transition hover:bg-gold-2 hover:text-forest"
          >
            See the menu
          </a>
        </div>
      </section>

      {/* Visit us — cream section, green order panel (Bismillah reserve-card style) */}
      <section id="visit" className="bg-cream py-16">
        <div className="mx-auto w-[min(1200px,100%-32px)]">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                Visit us
              </span>
              <h2 className="mt-2 font-display text-4xl font-bold text-forest sm:text-5xl">
                Find us in Al Nuzha, Makkah
              </h2>
              <span className="mt-3 block h-[3px] w-14 bg-gradient-to-r from-gold to-gold-2" />
              <p className="mt-4 leading-relaxed text-mut">{shop.tagline}</p>
              <div className="mt-6 space-y-4 text-[15px]">
                <p className="flex items-start gap-3">
                  <PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  <span className="text-ink">
                    {shop.addressEn}
                    <span className="mt-1 block text-mut" dir="rtl">
                      {shop.addressAr}
                    </span>
                  </span>
                </p>
                <p className="flex items-center gap-3">
                  <PhoneIcon className="h-5 w-5 shrink-0 text-gold" />
                  <a href={`tel:${shop.phone}`} className="font-semibold text-forest hover:text-gold">
                    {shop.phoneDisplay}
                  </a>
                </p>
                {shop.hours && (
                  <p className="text-mut">
                    <strong className="text-ink">Hours:</strong> {shop.hours}
                  </p>
                )}
              </div>
            </div>
            <div className="bg-gradient-to-br from-forest to-forest-2 p-8 text-white shadow-[0_18px_50px_rgba(14,59,46,0.16)] sm:p-10">
              <h3 className="font-display text-3xl font-bold">Order ahead</h3>
              <p className="mt-3 leading-relaxed text-cream-3/85">
                Pick your items from the menu, send the order on WhatsApp, and collect it fresh
                from the shop. Every item is just {formatPrice(content.flatPrice, content.currency)}.
              </p>
              <div className="mt-7 flex flex-col gap-3">
                <a
                  href={waLink(shop.whatsapp, `Hello ${shop.name}!`)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 bg-whatsapp px-5 py-3.5 font-semibold text-white transition hover:brightness-110"
                >
                  <WhatsAppIcon className="h-5 w-5" /> Chat on WhatsApp
                </a>
                <a
                  href={`https://www.google.com/maps?q=${shop.mapLat},${shop.mapLon}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 border border-white/70 px-5 py-3.5 font-semibold text-white transition hover:bg-white hover:text-forest"
                >
                  <PinIcon className="h-5 w-5" /> Get directions
                </a>
              </div>
              <p className="mt-5 text-sm text-gold-2">
                {shop.nameAr} — {shop.phoneDisplay}
              </p>
            </div>
          </div>
          <div className="mt-10 overflow-hidden border border-line bg-white p-2 shadow-[0_6px_24px_rgba(14,59,46,0.06)]">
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

      {/* Footer — darkest green (Bismillah style) */}
      <footer className="bg-forest-3 text-[#cfc6ad]">
        <div className="mx-auto grid w-[min(1200px,100%-32px)] gap-9 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/safa-logo.jpg"
                alt="Ice Cream Safa"
                className="h-12 w-12 shrink-0 rounded-full bg-white object-cover p-0.5 ring-2 ring-gold-2"
              />
              <span>
                <span className="block font-display text-xl font-bold text-white">Ice Cream Safa</span>
                <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-2">
                  Makkah · Al Nuzha
                </span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed">{shop.tagline}</p>
            <p className="mt-4 text-sm font-semibold text-white">
              Every item {formatPrice(content.flatPrice, content.currency)} ·{" "}
              <a href={`tel:${shop.phone}`} className="text-gold-2 hover:text-white">
                {shop.phoneDisplay}
              </a>
            </p>
          </div>
          <div>
            <h4 className="font-sans text-[13px] font-semibold uppercase tracking-[0.12em] text-white">
              Menu
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              {categories.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <a href="#menu" className="hover:text-gold-2">
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-sans text-[13px] font-semibold uppercase tracking-[0.12em] text-white">
              Visit us
            </h4>
            <p className="mt-3 text-sm leading-relaxed">{shop.addressEn}</p>
            <p className="mt-1 text-sm" dir="rtl">
              {shop.addressAr}
            </p>
          </div>
          <div>
            <h4 className="font-sans text-[13px] font-semibold uppercase tracking-[0.12em] text-white">
              Quick links
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="#menu" className="hover:text-gold-2">
                  Menu
                </a>
              </li>
              <li>
                <a href="#visit" className="hover:text-gold-2">
                  Visit us
                </a>
              </li>
              <li>
                <a
                  href={waLink(shop.whatsapp, `Hello ${shop.name}!`)}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-gold-2"
                >
                  Order on WhatsApp
                </a>
              </li>
              <li>
                <a href="/admin" className="text-[#a79d84] hover:text-gold-2">
                  Admin
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[13px] text-[#a79d84]">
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
          className="fixed inset-x-4 bottom-5 z-40 flex items-center justify-between bg-forest px-5 py-3.5 font-display font-bold text-white shadow-2xl sm:hidden"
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
        <div className="fixed bottom-24 left-1/2 z-[85] -translate-x-1/2 animate-pop bg-forest px-5 py-2.5 text-sm font-semibold text-white shadow-xl sm:bottom-6">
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
