"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_CONTENT,
  fetchContent,
  formatPrice,
  waLink,
  type MenuItem,
  type SiteContent,
} from "@/lib/content";
import {
  HERO_AR,
  LANG_KEY,
  catLabelFor,
  flavourLabel,
  itemCountText,
  t,
  type Lang,
} from "@/lib/i18n";
import ProductModal from "@/components/ProductModal";
import CartDrawer from "@/components/CartDrawer";

const CART_KEY = "safa-cart-v1";
const STRIP = ["Vanilla", "Strawberry", "Mango", "Chocolate", "Blueberry", "Oreo", "Nutella", "Rose"];

/** Hero slider — Bismillah Hotel pattern: full-bleed photo slides, deep-green
 * gradient overlay, gold eyebrow, big Playfair headline, gold Order Now button,
 * dots at the bottom. Slide 1 uses the admin-editable hero (content.json);
 * slides 2–5 are fixed house copy with HD photos.
 * `pos` frames each photo's subject on desktop, where the wide banner crops
 * the portrait photos to a horizontal band. On mobile the photo shows as a
 * left portrait panel, so almost the whole photo is visible — nothing
 * important gets cut. */
type HeroSlide = { photo: string; alt: string; eyebrow: string; title: string; text: string; pos: string };
const HERO_SLIDES: HeroSlide[] = [
  { photo: "", alt: "Colourful ice cream cones with sprinkles", eyebrow: "Ice Cream Safa · Al Nuzha, Makkah", title: "", text: "", pos: "object-center" },
  {
    photo: "/photos/hd-choc-cone.jpg",
    alt: "Chocolate and strawberry scoops in a waffle cone",
    eyebrow: "Ice Cream Safa · Al Nuzha, Makkah",
    title: "Crunchy cones, fresh soft-serve",
    text: "Vanilla, strawberry, mango and chocolate swirled high in a golden wafer cone — dipped, nutty or loaded with Oreo.",
    pos: "object-[center_30%]",
  },
  {
    photo: "/photos/hd-box.jpg",
    alt: "Four colourful ice cream cones",
    eyebrow: "Ice Cream Safa · Al Nuzha, Makkah",
    title: "Sharing boxes for the family",
    text: "Big colourful boxes of mixed soft-serve with sauces and sprinkles — made for the whole family to dig into.",
    pos: "object-center",
  },
  {
    photo: "/photos/hd-cups.jpg",
    alt: "Ice cream sundae cup with sprinkles and nuts",
    eyebrow: "Ice Cream Safa · Al Nuzha, Makkah",
    title: "Cups, sundaes & fresh juice",
    text: "Layered cups, sundae bowls and freshly blended juice — every cup, every flavour, just 10 SAR.",
    pos: "object-[center_55%]",
  },
  {
    photo: "/photos/hd-choc-sundae.jpg",
    alt: "Chocolate sundae with cherry and whipped cream",
    eyebrow: "Ice Cream Safa · Al Nuzha, Makkah",
    title: "Chocolate sundaes, made fresh",
    text: "Rich chocolate sundaes with whipped cream, a cherry and chocolate sauce — every spoonful just 10 SAR.",
    pos: "object-center",
  },
];
const SLIDE_MS = 5000;

/** Ice-cream cone mark in Bismillah colours — gold scoop on a warm cone,
 * drawn to sit inside the deep-green logo square. */
function ConeLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M24 44 12 22h24L24 44z" fill="#e8c98a" />
      <path d="M14.5 26.5 24 44l9.5-17.5" fill="none" stroke="#eab308" strokeWidth="1.6" />
      <path d="M17 25l14-2M15.5 30.5 31 28M18.5 36l11-1.5" stroke="#eab308" strokeWidth="1.4" />
      <circle cx="24" cy="14" r="11" fill="#ffd94d" />
      <circle cx="19" cy="11" r="3.2" fill="#fbf6ec" />
      <circle cx="29" cy="16" r="2.4" fill="#f3ead7" />
      <circle cx="24" cy="4.5" r="2.6" fill="#eab308" />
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

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5.5 10.5V20h13v-9.5" />
    </svg>
  );
}

function GridIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
      <rect x="4" y="4" width="7" height="7" />
      <rect x="13" y="4" width="7" height="7" />
      <rect x="4" y="13" width="7" height="7" />
      <rect x="13" y="13" width="7" height="7" />
    </svg>
  );
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 20c1.2-3.2 3.8-4.8 7-4.8s5.8 1.6 7 4.8" />
    </svg>
  );
}

function HamburgerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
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
  const [menuOpen, setMenuOpen] = useState(false);
  /* Language — English default, Arabic (Saudi) on toggle. Persisted in
   * localStorage; Arabic switches the whole page to RTL + Arabic font. */
  const [lang, setLang] = useState<Lang>("en");

  /* Hero slider state — auto-rotates every 5s, pauses on hover, swipe on mobile. */
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [timerTick, setTimerTick] = useState(0);
  const touchX = useRef<number | null>(null);
  const goSlide = (i: number) => {
    setSlide(((i % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length);
    setTimerTick((t) => t + 1);
  };
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setSlide((s) => (s + 1) % HERO_SLIDES.length);
    }, SLIDE_MS);
    return () => window.clearInterval(id);
  }, [paused, timerTick]);

  useEffect(() => {
    fetchContent().then(setContent);
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) setCart(JSON.parse(saved) as Record<string, number>);
      const savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang === "ar" || savedLang === "en") setLang(savedLang);
    } catch {
      /* ignore */
    }
  }, []);

  /* Apply the language to the document: <html lang/dir> + persist. */
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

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
    for (const c of categories) m.set(c.id, catLabelFor(lang, c.id, c.label));
    return m;
  }, [categories, lang]);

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

  /* Slide 1 follows the admin-editable hero from content.json; in Arabic
   * mode the slide titles come from HERO_AR (the photos stay the same). */
  const slides = useMemo(
    () =>
      HERO_SLIDES.map((s, i) => {
        const base =
          i === 0
            ? { ...s, photo: content.hero.photo, title: content.hero.title, text: content.hero.subtitle }
            : s;
        if (lang === "ar") {
          return { ...base, eyebrow: HERO_AR[i].eyebrow, title: HERO_AR[i].title };
        }
        return base;
      }),
    [content.hero, lang]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2200);
  };

  const addToCart = (item: MenuItem, qty: number) => {
    setCart((c) => ({ ...c, [item.id]: Math.min(20, (c[item.id] ?? 0) + qty) }));
    showToast(t(lang, "toast.added", { name: item.name, price: formatPrice(item.price * qty, content.currency, lang) }));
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
    <div className="min-h-screen pb-16 sm:pb-0">
      {/* Header — clean white, like the Bismillah Hotel reference: official
          logo on the left, cart circle + hamburger on the right. Sticky. */}
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-[min(1200px,100%-32px)] items-center justify-between gap-4 py-2.5">
          <a href="#top" className="flex items-center gap-2.5">
            {/* Official logo — circular, used as-is. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/safa-logo.jpg"
              alt="Ice Cream Safa — Sweet Moments, Happy Hearts"
              className="h-12 w-12 shrink-0 rounded-full object-cover"
            />
            <span className="leading-none">
              <span className="block font-display text-[20px] font-bold text-forest">
                Ice Cream Safa
              </span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                Makkah · Al Nuzha
              </span>
            </span>
          </a>
          <nav className="hidden items-center gap-1 text-[15px] font-medium text-forest md:flex">
            <a href="#menu" className="px-3 py-2 hover:text-gold">
              {t(lang, "nav.menu")}
            </a>
            <a href="#visit" className="px-3 py-2 hover:text-gold">
              {t(lang, "nav.visit")}
            </a>
            <a href={`tel:${shop.phone}`} className="px-3 py-2 hover:text-gold">
              {t(lang, "nav.contact")}
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            {/* Language toggle — EN | عربي, visible on desktop and mobile. */}
            <div
              className="flex shrink-0 items-center overflow-hidden border-[1.5px] border-forest text-xs font-bold"
              role="group"
              aria-label="Language / اللغة"
            >
              <button
                type="button"
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
                className={`px-2.5 py-2 transition ${
                  lang === "en" ? "bg-forest text-white" : "text-forest hover:bg-cream-2"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("ar")}
                aria-pressed={lang === "ar"}
                className={`px-2.5 py-2 transition ${
                  lang === "ar" ? "bg-forest text-white" : "text-forest hover:bg-cream-2"
                }`}
              >
                عربي
              </button>
            </div>
            <a
              href={waLink(shop.whatsapp, t(lang, "wa.helloShort", { shop: shop.name }))}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-2 bg-whatsapp px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 sm:flex"
            >
              <WhatsAppIcon className="h-4 w-4" /> {t(lang, "nav.whatsapp")}
            </a>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative grid h-11 w-11 place-items-center rounded-full bg-cream-2 text-forest transition hover:bg-gold-2 hover:text-white"
              aria-label={t(lang, "cart.open", { n: itemCountText(lang, cartCount) })}
            >
              <CartIcon className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="grid h-11 w-11 place-items-center text-forest transition hover:text-gold md:hidden"
              aria-label={menuOpen ? t(lang, "nav.closeMenu") : t(lang, "nav.openMenu")}
              aria-expanded={menuOpen}
            >
              <HamburgerIcon className="h-6 w-6" />
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="border-t border-line bg-white px-4 py-2 md:hidden">
            <a href="#menu" onClick={() => setMenuOpen(false)} className="block py-2.5 font-display text-lg font-bold text-forest">
              {t(lang, "nav.menu")}
            </a>
            <a href="#visit" onClick={() => setMenuOpen(false)} className="block border-t border-line py-2.5 font-display text-lg font-bold text-forest">
              {t(lang, "nav.visit")}
            </a>
            <a href={`tel:${shop.phone}`} onClick={() => setMenuOpen(false)} className="block border-t border-line py-2.5 font-display text-lg font-bold text-forest">
              {t(lang, "nav.contact")} · {shop.phoneDisplay}
            </a>
            <a href="/admin" onClick={() => setMenuOpen(false)} className="block border-t border-line py-2.5 font-display text-lg font-bold text-forest">
              {t(lang, "nav.adminLogin")}
            </a>
            <a
              href={waLink(shop.whatsapp, t(lang, "wa.helloShort", { shop: shop.name }))}
              target="_blank"
              rel="noreferrer"
              className="mt-1 flex items-center justify-center gap-2 bg-whatsapp px-4 py-3 text-sm font-semibold text-white"
            >
              <WhatsAppIcon className="h-4 w-4" /> {t(lang, "nav.orderWhatsapp")}
            </a>
          </nav>
        )}
      </header>

      {/* Hero slider — Bismillah Hotel reference style: full-width photo
          fills the hero, serif heading + short subtitle + gold pill
          "Order Now" sit on the photo's lower-left over a soft dark shade,
          small dots at the bottom (active = gold pill). Compact banner
          (240px mobile / 340px tablet / 380px desktop). The HD photos are
          landscape now, so full-bleed works on mobile too. 0.9s fade,
          rise-in text, auto-rotates every 5s, pauses on hover, swipes. */}
      <section
        id="top"
        aria-roledescription="carousel"
        aria-label="Ice Cream Safa highlights"
        className="relative h-[240px] touch-pan-y overflow-hidden bg-forest sm:h-[340px] lg:h-[380px]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 50) goSlide(slide + (dx < 0 ? 1 : -1));
        }}
      >
        {slides.map((s, i) => (
          <div
            key={s.photo + i}
            aria-hidden={i !== slide}
            className={`absolute inset-0 transition-opacity duration-[900ms] ease-out ${
              i === slide ? "z-[1] opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.photo}
              alt={s.alt}
              className={`absolute inset-0 h-full w-full object-cover ${s.pos}`}
            />
            {/* Soft dark shade behind the lower-left text */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent sm:from-black/60 sm:via-black/20" />
            <div className="absolute inset-x-0 bottom-0">
              <div className="mx-auto w-[min(1200px,100%-32px)] pb-8 sm:pb-10">
                {i === slide && (
                  <div key={`slide-${slide}`} className="max-w-[560px] animate-rise">
                    <h1 className="font-display text-[1.5rem] font-bold leading-[1.1] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] sm:text-[clamp(2rem,5vw,3.2rem)]">
                      {s.title}
                    </h1>
                    <div className="mt-3 sm:mt-4">
                      <a
                        href="#menu"
                        className="inline-block rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-gold-2 hover:text-forest sm:px-7 sm:py-3 sm:text-base"
                      >
                        {t(lang, "hero.orderNow")}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Dots — small circles, active one a gold pill */}
        <div className="absolute bottom-[10px] left-0 right-0 z-[5] flex justify-center gap-[8px]">
          {slides.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goSlide(i)}
              aria-label={t(lang, "hero.goToSlide", { n: i + 1, title: s.title })}
              aria-current={i === slide}
              className={`h-[8px] cursor-pointer border-0 p-0 transition-all duration-300 ${
                i === slide ? "w-[22px] rounded-full bg-gold-2" : "w-[8px] rounded-full bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      </section>

      {/* Flavour marquee — gold band */}
      <div className="overflow-hidden bg-gold py-2.5" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-0">
          {[...STRIP, ...STRIP, ...STRIP, ...STRIP].map((f, i) => (
            <span key={i} className="flex items-center font-display text-sm font-bold text-white">
              <span className="px-5">{flavourLabel(lang, f)}</span>
              <span className="text-forest">◆</span>
            </span>
          ))}
        </div>
      </div>

      {/* Categories — Bismillah Hotel reference style: centred dark-green
          serif heading + short gold underline + grey subtitle, then a
          2-column grid of airy cream cards with TIGHT gaps (no slider).
          Each card has a CIRCULAR photo with the category name overlaid on
          it — nothing else, no subtitle, no count. The active card gets a
          gold border and a gold ring. Clicking one filters the menu below. */}
      <section className="mx-auto w-[min(1200px,100%-32px)] py-14 sm:py-16">
        <div className="text-center">
          <h2 className="font-display text-3xl font-bold text-forest sm:text-4xl">
            {t(lang, "cat.heading")}
          </h2>
          <span className="mx-auto mt-3 block h-[3px] w-12 bg-gold" />
        </div>
        <div className="mt-9 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
          {categories.map((c) => {
            const isActive = activeCat === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setActiveCat(c.id);
                  document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
                }}
                aria-pressed={isActive}
                className={`group flex flex-col items-center rounded-none bg-cream px-3 py-5 text-center transition duration-300 ${
                  isActive
                    ? "border-2 border-gold shadow-[0_8px_24px_rgba(30,138,74,0.08)]"
                    : "border border-line hover:border-gold"
                }`}
              >
                {c.image ? (
                  <span
                    className={`relative block h-28 w-28 shrink-0 overflow-hidden rounded-full sm:h-28 sm:w-28 ${
                      isActive ? "ring-2 ring-gold" : "ring-1 ring-line"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.image}
                      alt={c.label}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 to-transparent" />
                    <span className="absolute inset-x-2 bottom-3 text-center font-display text-[11px] font-bold leading-[1.15] text-white drop-shadow line-clamp-2 sm:bottom-3.5 sm:text-xs">
                      {c.label}
                    </span>
                  </span>
                ) : (
                  <span className="relative grid h-28 w-28 shrink-0 place-items-center rounded-full bg-forest ring-1 ring-line sm:h-28 sm:w-28">
                    <ConeLogo className="h-12 w-12" />
                    <span className="absolute inset-x-2 bottom-3 text-center font-display text-[11px] font-bold leading-[1.15] text-white line-clamp-2 sm:bottom-3.5 sm:text-xs">
                      {c.label}
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Menu */}
      <section id="menu" className="scroll-mt-24 bg-cream py-16">
        <div className="mx-auto w-[min(1200px,100%-32px)]">
        <div className="text-center">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            {t(lang, "menu.eyebrow")}
          </span>
          <h2 className="mt-2 font-display text-4xl font-bold text-forest sm:text-5xl">
            {t(lang, "menu.heading")}
          </h2>
          <span className="mx-auto mt-3 block h-[3px] w-14 bg-gradient-to-r from-gold to-gold-2" />
        </div>

        {/* Category tabs — Bismillah tab style: gold underline on active */}
        <div className="no-scrollbar -mx-4 mt-6 flex gap-1 overflow-x-auto border-b-2 border-line px-4">
          <button
            type="button"
            onClick={() => setActiveCat("all")}
            className={`shrink-0 border-b-[3px] px-4 py-2.5 text-sm font-semibold transition ${
              activeCat === "all"
                ? "-mb-[2px] border-gold text-forest"
                : "border-transparent text-mut hover:text-forest"
            }`}
          >
            {t(lang, "menu.all")}{" "}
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
              {catLabel.get(c.id) ?? c.label}{" "}
              <span className="text-gold">({catCount.get(c.id) ?? 0})</span>
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="py-16 text-center text-mut">
            {t(lang, "menu.empty")}
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {visible.map((item) => (
              <article
                key={item.id}
                className="group flex cursor-pointer flex-col overflow-hidden border border-line bg-white transition duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_10px_30px_rgba(30,138,74,0.10)]"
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
                </div>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-gold">
                    {catLabel.get(item.category) ?? item.category}
                  </p>
                  <h3 className="mt-1 truncate font-display text-lg font-bold leading-snug text-forest sm:text-[22px]">
                    {item.name}
                  </h3>
                  <div className="mt-auto flex items-baseline gap-2 border-t border-line pt-4">
                    <span className="font-display text-xl font-bold text-forest">
                      {formatPrice(item.price, content.currency, lang)}
                    </span>
                    <span className="text-xs font-medium text-mut">{t(lang, "menu.flatPrice")}</span>
                  </div>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <a
                      href={waLink(
                        shop.whatsapp,
                        `${t(lang, "wa.helloOrder", { shop: shop.name })}\n• 1 × ${item.name} — ${formatPrice(item.price, content.currency, lang)}\n${t(lang, "wa.total", { price: formatPrice(item.price, content.currency, lang) })}\n${t(lang, "wa.thanks")}`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex w-full items-center justify-center gap-2 bg-gold px-4 py-3 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(30,138,74,0.18)] transition hover:bg-gold-2 hover:text-forest sm:w-auto sm:flex-1"
                    >
                      <WhatsAppIcon className="h-4 w-4" /> {t(lang, "menu.buyNow")}
                    </a>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(item);
                      }}
                      className="w-full border-[1.5px] border-forest px-4 py-[11px] text-sm font-semibold text-forest transition hover:bg-forest hover:text-white sm:w-auto"
                    >
                      {t(lang, "menu.details")}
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
              {t(lang, "offer.eyebrow")}
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              {t(lang, "offer.heading")}
            </h2>
          </div>
          <a
            href="#menu"
            className="shrink-0 bg-gold px-7 py-3.5 text-base font-semibold text-white transition hover:bg-gold-2 hover:text-forest"
          >
            {t(lang, "offer.cta")}
          </a>
        </div>
      </section>

      {/* Visit us — cream section, green order panel (Bismillah reserve-card style) */}
      <section id="visit" className="bg-cream py-16">
        <div className="mx-auto w-[min(1200px,100%-32px)]">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                {t(lang, "visit.eyebrow")}
              </span>
              <h2 className="mt-2 font-display text-4xl font-bold text-forest sm:text-5xl">
                {t(lang, "visit.heading")}
              </h2>
              <span className="mt-3 block h-[3px] w-14 bg-gradient-to-r from-gold to-gold-2" />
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
                    <strong className="text-ink">{t(lang, "visit.hours")}</strong> {shop.hours}
                  </p>
                )}
              </div>
            </div>
            <div className="bg-gradient-to-br from-forest to-forest-2 p-8 text-white shadow-[0_18px_50px_rgba(30,138,74,0.16)] sm:p-10">
              <h3 className="font-display text-3xl font-bold">{t(lang, "visit.orderAhead")}</h3>
              <div className="mt-7 flex flex-col gap-3">
                <a
                  href={waLink(shop.whatsapp, t(lang, "wa.helloShort", { shop: shop.name }))}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 bg-whatsapp px-5 py-3.5 font-semibold text-white transition hover:brightness-110"
                >
                  <WhatsAppIcon className="h-5 w-5" /> {t(lang, "visit.chatWhatsapp")}
                </a>
                <a
                  href={`https://www.google.com/maps?q=${shop.mapLat},${shop.mapLon}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 border border-white/70 px-5 py-3.5 font-semibold text-white transition hover:bg-white hover:text-forest"
                >
                  <PinIcon className="h-5 w-5" /> {t(lang, "visit.directions")}
                </a>
              </div>
              <p className="mt-5 text-sm text-gold-2">
                {shop.nameAr} — {shop.phoneDisplay}
              </p>
            </div>
          </div>
          <div className="mt-10 overflow-hidden border border-line bg-white p-2 shadow-[0_6px_24px_rgba(30,138,74,0.06)]">
            <iframe
              title={t(lang, "visit.mapTitle")}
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
            <p className="mt-4 max-w-sm text-sm leading-relaxed">
              {lang === "ar" ? t(lang, "footer.tagline") : shop.tagline}
            </p>
            <p className="mt-4 text-sm font-semibold text-white">
              {t(lang, "footer.everyItem", { price: formatPrice(content.flatPrice, content.currency, lang) })} ·{" "}
              <a href={`tel:${shop.phone}`} className="text-gold-2 hover:text-white">
                {shop.phoneDisplay}
              </a>
            </p>
          </div>
          <div>
            <h4 className="font-sans text-[13px] font-semibold uppercase tracking-[0.12em] text-white">
              {t(lang, "footer.menu")}
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              {categories.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <a href="#menu" className="hover:text-gold-2">
                    {catLabel.get(c.id) ?? c.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-sans text-[13px] font-semibold uppercase tracking-[0.12em] text-white">
              {t(lang, "footer.visit")}
            </h4>
            <p className="mt-3 text-sm leading-relaxed">{shop.addressEn}</p>
            <p className="mt-1 text-sm" dir="rtl">
              {shop.addressAr}
            </p>
          </div>
          <div>
            <h4 className="font-sans text-[13px] font-semibold uppercase tracking-[0.12em] text-white">
              {t(lang, "footer.quick")}
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="#menu" className="hover:text-gold-2">
                  {t(lang, "footer.menu")}
                </a>
              </li>
              <li>
                <a href="#visit" className="hover:text-gold-2">
                  {t(lang, "footer.visit")}
                </a>
              </li>
              <li>
                <a
                  href={waLink(shop.whatsapp, t(lang, "wa.helloShort", { shop: shop.name }))}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-gold-2"
                >
                  {t(lang, "nav.orderWhatsapp")}
                </a>
              </li>
              <li>
                <a href="/admin" className="text-[#a79d84] hover:text-gold-2">
                  {t(lang, "footer.admin")}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[13px] text-[#a79d84]">
          {t(lang, "footer.copy", {
            year: new Date().getFullYear(),
            price: formatPrice(content.flatPrice, content.currency, lang),
          })}
        </div>
      </footer>

      {/* Floating WhatsApp button — above everything (z-100: over the
          header, the product modal and the cart drawer). Shifts up on
          mobile while the floating cart bar is visible so they never
          overlap. */}
      <a
        href={waLink(shop.whatsapp, t(lang, "wa.helloOrderShort", { shop: shop.name }))}
        target="_blank"
        rel="noreferrer"
        aria-label={t(lang, "float.chat")}
        className="fixed end-5 bottom-20 z-[100] flex h-14 w-14 items-center justify-center bg-whatsapp text-white shadow-xl transition hover:brightness-110 sm:bottom-5"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>

      {/* Bottom nav on mobile — Ghorer Bazar style, 4 items: Home, Menu,
          Cart (with count badge), Login. Replaces the old floating cart bar. */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white shadow-[0_-4px_16px_rgba(30,138,74,0.10)] sm:hidden" aria-label="Bottom navigation">
        <div className="grid grid-cols-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="relative flex flex-col items-center gap-0.5 py-2 text-forest"
          >
            <span className="absolute inset-x-6 top-0 h-[3px] bg-gold" />
            <HomeIcon className="h-6 w-6" />
            <span className="text-[11px] font-bold leading-none">{t(lang, "nav.home")}</span>
          </button>
          <button
            type="button"
            onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })}
            className="flex flex-col items-center gap-0.5 py-2 text-mut"
          >
            <GridIcon className="h-6 w-6" />
            <span className="text-[11px] font-bold leading-none">{t(lang, "nav.menu")}</span>
          </button>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex flex-col items-center gap-0.5 py-2 text-mut"
            aria-label={t(lang, "nav.cart")}
          >
            <span className="relative">
              <CartIcon className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -end-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-extrabold text-white">
                  {cartCount}
                </span>
              )}
            </span>
            <span className="text-[11px] font-bold leading-none">{t(lang, "nav.cart")}</span>
          </button>
          <a href="/admin" className="flex flex-col items-center gap-0.5 py-2 text-mut">
            <UserIcon className="h-6 w-6" />
            <span className="text-[11px] font-bold leading-none">{t(lang, "nav.login")}</span>
          </a>
        </div>
      </nav>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 z-[85] -translate-x-1/2 animate-pop bg-forest px-5 py-2.5 text-sm font-semibold text-white shadow-xl sm:bottom-6">
          {toast}
        </div>
      )}

      {selected && (
        <ProductModal
          item={selected}
          lang={lang}
          currency={content.currency}
          whatsapp={shop.whatsapp}
          shopName={shop.name}
          categoryId={selected.category}
          categoryLabel={catLabel.get(selected.category) ?? selected.category}
          onAdd={addToCart}
          onClose={() => setSelected(null)}
          onBackToCategory={(cat) => {
            setSelected(null);
            setActiveCat(cat);
            window.setTimeout(() => {
              document.getElementById("menu")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 60);
          }}
          onGoHome={() => {
            setSelected(null);
            window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 60);
          }}
        />
      )}

      {cartOpen && (
        <CartDrawer
          lines={cartLines}
          lang={lang}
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
