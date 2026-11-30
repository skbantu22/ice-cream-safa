"use client";

import { buildOrderMessage, formatPrice, waLink, type CartLine } from "@/lib/content";

/* Slide-in cart drawer. Checkout is WhatsApp only: the order message is
 * built from the cart and opened as a wa.me link. */

export default function CartDrawer({
  lines,
  currency,
  whatsapp,
  shopName,
  onQty,
  onRemove,
  onClear,
  onClose,
}: {
  lines: CartLine[];
  currency: string;
  whatsapp: string;
  shopName: string;
  onQty: (itemId: string, qty: number) => void;
  onRemove: (itemId: string) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const total = lines.reduce((s, l) => s + l.item.price * l.qty, 0);
  const orderUrl = waLink(whatsapp, buildOrderMessage(lines, currency, shopName));

  return (
    <div className="fixed inset-0 z-[80] animate-fade-in">
      <div className="absolute inset-0 bg-forest-3/60" onClick={onClose} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l-4 border-gold bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-forest px-5 py-4">
          <h2 className="font-display text-xl font-extrabold text-white">Your order</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center bg-white/10 text-lg font-bold text-white hover:bg-gold"
            aria-label="Close cart"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <svg viewBox="0 0 48 48" className="h-14 w-14" aria-hidden="true">
              <path d="M24 44 12 22h24L24 44z" fill="#f5c07a" />
              <path d="M14.5 26.5 24 44l9.5-17.5" fill="none" stroke="#d99a4e" strokeWidth="1.6" />
              <path d="M17 25l14-2M15.5 30.5 31 28M18.5 36l11-1.5" stroke="#d99a4e" strokeWidth="1.4" />
              <circle cx="24" cy="14" r="11" fill="#e4b855" />
              <circle cx="19" cy="11" r="3.2" fill="#fbf6ec" />
              <circle cx="29" cy="16" r="2.4" fill="#f3ead7" />
              <circle cx="24" cy="4.5" r="2.6" fill="#c9972f" />
            </svg>
            <p className="font-display text-lg font-bold text-forest">Your cart is empty</p>
            <p className="text-sm text-forest-soft">
              Pick something sweet from the menu — every item is just {formatPrice(10, currency)}.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 bg-gold px-5 py-2.5 font-display font-extrabold text-white hover:bg-gold-2 hover:text-forest"
            >
              Browse the menu
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="flex flex-col gap-4">
                {lines.map(({ item, qty }) => (
                  <li key={item.id} className="flex gap-3 border border-line bg-cream p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.photo}
                      alt={item.name}
                      className="h-16 w-16 shrink-0 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display font-bold text-forest">{item.name}</p>
                      <p className="text-sm font-bold text-gold">
                        {formatPrice(item.price, currency)} each
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onQty(item.id, qty - 1)}
                          className="flex h-7 w-7 items-center justify-center bg-white font-extrabold text-forest shadow-sm hover:bg-cream-2"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-6 text-center font-extrabold">{qty}</span>
                        <button
                          type="button"
                          onClick={() => onQty(item.id, qty + 1)}
                          className="flex h-7 w-7 items-center justify-center bg-white font-extrabold text-forest shadow-sm hover:bg-cream-2"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemove(item.id)}
                          className="ml-auto text-xs font-bold text-forest-soft underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <span className="font-display font-extrabold text-forest">
                      {formatPrice(item.price * qty, currency)}
                    </span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={onClear}
                className="mt-4 text-xs font-bold text-forest-soft underline"
              >
                Clear cart
              </button>
            </div>

            <div className="border-t border-line px-5 py-4">
              <div className="flex items-center justify-between font-display text-lg font-extrabold text-forest">
                <span>Total</span>
                <span>{formatPrice(total, currency)}</span>
              </div>
              <a
                href={orderUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex items-center justify-center gap-2 bg-whatsapp px-4 py-3.5 font-display text-base font-extrabold text-white transition hover:brightness-110"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-2-1.2 7.6 7.6 0 0 1-1.4-1.7c-.1-.3 0-.4.1-.5l.4-.4c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.9 2.9 4.5 4 .6.3 1.1.4 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z" />
                </svg>
                Order on WhatsApp
              </a>
              <p className="mt-2 text-center text-xs text-forest-soft">
                Your order opens in WhatsApp — no payment here, pay at the shop.
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
