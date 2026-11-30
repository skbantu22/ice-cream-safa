"use client";

import { useState } from "react";
import { waLink, type ShopInfo } from "@/lib/content";
import { itemCountText, t, type Lang } from "@/lib/i18n";
import { CartIcon, HamburgerIcon, WhatsAppIcon } from "./icons";

/* Shared site header — sticky, logo left, nav + language toggle + WhatsApp
 * + Login + cart on the right. Used by the homepage and the product page so
 * both stay identical. */

export default function SiteHeader({
  lang,
  setLang,
  cartCount,
  onCartOpen,
  shop,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
  cartCount: number;
  onCartOpen: () => void;
  shop: ShopInfo;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-[min(1200px,100%-32px)] items-center justify-between gap-4 py-2.5">
        <a href="/" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/safa-logo.jpg"
            alt="Ice Cream Safa — Sweet Moments, Happy Hearts"
            className="h-12 w-12 shrink-0 rounded-full object-cover"
          />
        </a>
        <nav className="hidden items-center gap-1 text-[15px] font-medium text-forest md:flex">
          <a href="/" className="px-3 py-2 hover:text-gold">
            {t(lang, "nav.home")}
          </a>
          <a href="/#menu" className="px-3 py-2 hover:text-gold">
            {t(lang, "nav.menu")}
          </a>
          <a href="/#visit" className="px-3 py-2 hover:text-gold">
            {t(lang, "nav.visit")}
          </a>
          <a href={`tel:${shop.phone}`} className="px-3 py-2 hover:text-gold">
            {t(lang, "nav.contact")}
          </a>
        </nav>
        <div className="flex items-center gap-2.5">
          {/* Language toggle — EN | عربي, visible on desktop and mobile. */}
          <div
            className="flex shrink-0 items-center overflow-hidden rounded-full border-[1.5px] border-forest text-xs font-bold"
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
          <a
            href="/admin"
            className="hidden items-center gap-2 px-3 py-2.5 text-sm font-semibold text-forest transition hover:text-gold sm:flex"
          >
            {t(lang, "nav.adminLogin")}
          </a>
          <button
            type="button"
            onClick={onCartOpen}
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
          <a href="/#menu" onClick={() => setMenuOpen(false)} className="block py-2.5 font-display text-lg font-bold text-forest">
            {t(lang, "nav.menu")}
          </a>
          <a href="/#visit" onClick={() => setMenuOpen(false)} className="block border-t border-line py-2.5 font-display text-lg font-bold text-forest">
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
  );
}
