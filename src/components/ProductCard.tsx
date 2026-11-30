"use client";

import Link from "next/link";
import { formatPrice, waLink, type MenuItem } from "@/lib/content";
import { itemNameFor, t, type Lang } from "@/lib/i18n";
import { WhatsAppIcon } from "./icons";

/* Product card — square photo, category, name, price, Buy Now (direct
 * WhatsApp) + Details. The photo and the name link to the product's own
 * dynamic page (/product/[id]); there is no modal any more. When
 * showDescription is set (related products) a short description line is
 * shown under the name. */

export default function ProductCard({
  item,
  lang,
  currency,
  categoryLabel,
  whatsapp,
  shopName,
  showDescription = false,
}: {
  item: MenuItem;
  lang: Lang;
  currency: string;
  categoryLabel: string;
  whatsapp: string;
  shopName: string;
  showDescription?: boolean;
}) {
  const name = itemNameFor(lang, item.id, item.name);

  return (
    <article className="group flex flex-col overflow-hidden border border-line bg-white transition duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_10px_30px_rgba(30,138,74,0.10)]">
      <Link href={`/product/${item.id}`} className="relative block aspect-square overflow-hidden bg-cream-2" aria-label={name}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.photo}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-gold">
          {categoryLabel}
        </p>
        <h3 className="mt-1 line-clamp-2 font-display text-lg font-bold leading-snug text-forest sm:text-[22px]">
          <Link href={`/product/${item.id}`} className="hover:text-gold">
            {name}
          </Link>
        </h3>
        {showDescription && item.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-forest-soft">
            {item.description}
          </p>
        )}
        <div className="mt-auto flex items-baseline gap-2 border-t border-line pt-4">
          <span className="font-display text-xl font-bold text-gold">
            {formatPrice(item.price, currency, lang)}
          </span>
          <span className="text-xs font-medium text-mut">{t(lang, "menu.flatPrice")}</span>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <a
            href={waLink(
              whatsapp,
              `${t(lang, "wa.helloOrder", { shop: shopName })}\n• 1 × ${name} — ${formatPrice(item.price, currency, lang)}\n${t(lang, "wa.total", { price: formatPrice(item.price, currency, lang) })}\n${t(lang, "wa.thanks")}`
            )}
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center justify-center gap-2 bg-gold px-4 py-3 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(30,138,74,0.18)] transition hover:bg-gold-2 hover:text-forest sm:w-auto sm:flex-1"
          >
            <WhatsAppIcon className="h-4 w-4" /> {t(lang, "menu.buyNow")}
          </a>
          <Link
            href={`/product/${item.id}`}
            className="w-full border-[1.5px] border-forest px-4 py-[11px] text-center text-sm font-semibold text-forest transition hover:bg-forest hover:text-white sm:w-auto"
          >
            {t(lang, "menu.details")}
          </Link>
        </div>
      </div>
    </article>
  );
}
