"use client";

import { formatPrice, type Category, type ShopInfo } from "@/lib/content";
import { t, type Lang } from "@/lib/i18n";

/* Shared site footer — dark green, 4 columns (brand / menu / visit / quick
 * links) + copyright bar. Used by the homepage and the product page. */

export default function SiteFooter({
  lang,
  shop,
  categories,
  catLabel,
  flatPrice,
  currency,
}: {
  lang: Lang;
  shop: ShopInfo;
  categories: Category[];
  catLabel: Map<string, string>;
  flatPrice: number;
  currency: string;
}) {
  return (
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
            {t(lang, "footer.everyItem", { price: formatPrice(flatPrice, currency, lang) })} ·{" "}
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
                <a href="/#menu" className="hover:text-gold-2">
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
              <a href="/#menu" className="hover:text-gold-2">
                {t(lang, "footer.menu")}
              </a>
            </li>
            <li>
              <a href="/#visit" className="hover:text-gold-2">
                {t(lang, "footer.visit")}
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
          price: formatPrice(flatPrice, currency, lang),
        })}
      </div>
    </footer>
  );
}
