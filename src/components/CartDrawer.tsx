"use client";

import { buildOrderMessage, formatPrice, waLink, type CartLine } from "@/lib/content";
import { itemCountText, itemNameFor, t, type Lang } from "@/lib/i18n";

/* Slide-in cart drawer — Bismillah style: deep green header with a gold
 * underline and item-count pill, clean white item rows with a gold left
 * accent, big thumbnails, a bordered quantity stepper, a bold total and a
 * gold WhatsApp order button. Checkout is WhatsApp only: the order message
 * is built from the cart and opened as a wa.me link. */

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6.5 7l1 13h9l1-13" />
    </svg>
  );
}

export default function CartDrawer({
  lines,
  lang,
  currency,
  whatsapp,
  shopName,
  onQty,
  onRemove,
  onClear,
  onClose,
}: {
  lines: CartLine[];
  lang: Lang;
  currency: string;
  whatsapp: string;
  shopName: string;
  onQty: (itemId: string, qty: number) => void;
  onRemove: (itemId: string) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const total = lines.reduce((s, l) => s + l.item.price * l.qty, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const orderUrl = waLink(whatsapp, buildOrderMessage(lines, currency, shopName, lang));

  return (
    <div className="fixed inset-0 z-[80] animate-fade-in">
      <div className="absolute inset-0 bg-forest-3/60" onClick={onClose} />
      <aside className="absolute end-0 top-0 flex h-full w-full max-w-md flex-col border-s-4 border-gold bg-cream shadow-2xl">
        <div className="border-b-2 border-gold bg-forest px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-extrabold text-white">{t(lang, "cart.title")}</h2>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center bg-white/10 text-lg font-bold text-white transition hover:bg-gold"
              aria-label={t(lang, "cart.close")}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>
          <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-white/80">
            {count > 0 ? (
              <>
                <span className="bg-gold px-2 py-0.5 text-xs font-extrabold text-white">
                  {itemCountText(lang, count)}
                </span>
                <span>{t(lang, "cart.everyItem", { price: formatPrice(10, currency, lang) })}</span>
              </>
            ) : (
              t(lang, "cart.everyItem", { price: formatPrice(10, currency, lang) })
            )}
          </p>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="grid h-24 w-24 place-items-center rounded-full bg-white ring-2 ring-gold">
              <svg viewBox="0 0 48 48" className="h-14 w-14" aria-hidden="true">
                <path d="M24 44 12 22h24L24 44z" fill="#f5c07a" />
                <path d="M14.5 26.5 24 44l9.5-17.5" fill="none" stroke="#d99a4e" strokeWidth="1.6" />
                <path d="M17 25l14-2M15.5 30.5 31 28M18.5 36l11-1.5" stroke="#d99a4e" strokeWidth="1.4" />
                <circle cx="24" cy="14" r="11" fill="#ffd94d" />
                <circle cx="19" cy="11" r="3.2" fill="#fbf6ec" />
                <circle cx="29" cy="16" r="2.4" fill="#f3ead7" />
                <circle cx="24" cy="4.5" r="2.6" fill="#eab308" />
              </svg>
            </span>
            <p className="font-display text-xl font-bold text-forest">{t(lang, "cart.empty")}</p>
            <p className="max-w-xs text-sm leading-relaxed text-forest-soft">
              {t(lang, "cart.emptySub", { price: formatPrice(10, currency, lang) })}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 bg-gold px-7 py-3 font-display font-extrabold text-white shadow-[0_4px_14px_rgba(30,138,74,0.18)] transition hover:bg-gold-2 hover:text-forest"
            >
              {t(lang, "cart.browse")}
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="flex flex-col gap-3">
                {lines.map(({ item, qty }) => (
                  <li
                    key={item.id}
                    className="flex gap-3 border border-line border-s-2 border-s-gold bg-white p-3 shadow-[0_2px_10px_rgba(30,138,74,0.05)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.photo}
                      alt={item.name}
                      className="h-20 w-20 shrink-0 object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="line-clamp-2 font-display text-[17px] font-bold leading-snug text-forest">
                        {itemNameFor(lang, item.id, item.name)}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-gold">
                        {t(lang, "cart.each", { price: formatPrice(item.price, currency, lang) })}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="flex items-center border-2 border-forest">
                          <button
                            type="button"
                            onClick={() => onQty(item.id, qty - 1)}
                            className="flex h-8 w-8 items-center justify-center text-lg font-extrabold text-forest transition hover:bg-cream-2"
                            aria-label={t(lang, "cart.decrease")}
                          >
                            −
                          </button>
                          <span className="w-8 text-center font-display text-base font-extrabold text-forest">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onQty(item.id, qty + 1)}
                            className="flex h-8 w-8 items-center justify-center text-lg font-extrabold text-forest transition hover:bg-cream-2"
                            aria-label={t(lang, "cart.increase")}
                          >
                            +
                          </button>
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemove(item.id)}
                          className="flex items-center gap-1 text-xs font-bold text-forest-soft transition hover:text-gold"
                          aria-label={t(lang, "cart.removeItem", { name: item.name })}
                        >
                          <TrashIcon className="h-4 w-4" /> {t(lang, "cart.remove")}
                        </button>
                      </div>
                    </div>
                    <span className="shrink-0 font-display text-lg font-extrabold text-forest">
                      {formatPrice(item.price * qty, currency, lang)}
                    </span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={onClear}
                className="mt-4 text-xs font-bold text-forest-soft underline transition hover:text-gold"
              >
                {t(lang, "cart.clear")}
              </button>
            </div>

            <div className="border-t-2 border-gold bg-white px-5 py-4">
              <div className="flex items-center justify-between text-sm font-semibold text-forest-soft">
                <span>
                  {t(lang, "cart.flat", { n: itemCountText(lang, count), price: formatPrice(10, currency, lang) })}
                </span>
                <span>{formatPrice(total, currency, lang)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-line pt-3 font-display text-2xl font-extrabold text-forest">
                <span>{t(lang, "cart.total")}</span>
                <span className="text-gold">{formatPrice(total, currency, lang)}</span>
              </div>
              <a
                href={orderUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 flex items-center justify-center gap-2 bg-gold px-4 py-4 font-display text-lg font-extrabold text-white shadow-[0_4px_14px_rgba(30,138,74,0.18)] transition hover:bg-gold-2 hover:text-forest"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-2-1.2 7.6 7.6 0 0 1-1.4-1.7c-.1-.3 0-.4.1-.5l.4-.4c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.9 2.9 4.5 4 .6.3 1.1.4 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z" />
                </svg>
                {t(lang, "cart.orderWhatsapp", { price: formatPrice(total, currency, lang) })}
              </a>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 w-full border-[1.5px] border-forest px-4 py-3 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white"
              >
                {t(lang, "cart.continue")}
              </button>
              <p className="mt-3 text-center text-xs leading-relaxed text-forest-soft">
                {t(lang, "cart.note")}
                <br />
                {t(lang, "cart.pickup")}
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
