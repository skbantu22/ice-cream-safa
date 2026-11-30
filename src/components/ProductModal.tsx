"use client";

import { useEffect, useState } from "react";
import Lightbox from "./Lightbox";
import { formatPrice, waLink, type MenuItem } from "@/lib/content";

/* Premium product detail: big 16/9 photo (tap to open the zoom + pan
 * lightbox), category tag, flavours, quantity, add to cart and direct
 * WhatsApp order — Bismillah style: deep green + gold + cream, sharp 2px. */

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}

function ZoomIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.5-4.5M11 8v6M8 11h6" />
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

export default function ProductModal({
  item,
  currency,
  whatsapp,
  shopName,
  categoryLabel,
  onAdd,
  onClose,
}: {
  item: MenuItem;
  currency: string;
  whatsapp: string;
  shopName: string;
  categoryLabel: string;
  onAdd: (item: MenuItem, qty: number) => void;
  onClose: () => void;
}) {
  const [qty, setQty] = useState(1);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !lightbox) onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, lightbox]);

  const directOrder = waLink(
    whatsapp,
    `Hello ${shopName}! I would like to order:\n• ${qty} × ${item.name} — ${item.price * qty} ${currency}\nTotal: ${item.price * qty} ${currency}\nThank you!`
  );

  return (
    <>
      <div
        className="fixed inset-0 z-[70] flex items-end justify-center bg-forest-3/85 p-0 animate-fade-in sm:items-center sm:p-6"
        onClick={onClose}
      >
        <div
          className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto bg-white shadow-2xl animate-pop"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-label={item.name}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center bg-white text-forest shadow-lg transition hover:bg-gold hover:text-white"
            aria-label="Close"
          >
            <CloseIcon className="h-5 w-5" />
          </button>

          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.photo}
              alt={item.name}
              onClick={() => setLightbox(true)}
              className="aspect-video w-full cursor-zoom-in object-cover"
            />
            <button
              type="button"
              onClick={() => setLightbox(true)}
              className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-forest/85 px-3 py-2 text-xs font-bold text-white transition hover:bg-forest"
            >
              <ZoomIcon className="h-4 w-4" /> Tap photo to zoom
            </button>
            <span className="absolute right-3 top-3 bg-gold px-3 py-1.5 font-display text-base font-extrabold text-white">
              {formatPrice(item.price, currency)}
            </span>
            <span className="absolute left-3 top-3 bg-forest px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
              {categoryLabel}
            </span>
          </div>

          <div className="p-6 sm:p-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-gold">
              {categoryLabel}
            </p>
            <h3 className="mt-2 font-display text-3xl font-extrabold leading-tight text-forest sm:text-4xl">
              {item.name}
            </h3>
            <p className="mt-3 text-base leading-relaxed text-forest-soft">{item.description}</p>

            {item.flavours.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-forest-soft">
                  Flavours
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {item.flavours.map((f) => (
                    <span
                      key={f}
                      className="border border-gold-2 bg-white px-3 py-1.5 text-sm font-bold text-gold"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center gap-4 border-t border-line pt-5">
              <div>
                <p className="font-display text-3xl font-extrabold leading-none text-forest">
                  {formatPrice(item.price, currency)}
                </p>
                <p className="mt-1 text-xs font-bold text-forest-soft">
                  Flat price — same as everything on the menu
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <div className="flex items-center border-2 border-forest">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-12 w-11 items-center justify-center text-xl font-extrabold text-forest transition hover:bg-cream-2"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-10 text-center font-display text-lg font-extrabold text-forest">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  className="flex h-12 w-11 items-center justify-center text-xl font-extrabold text-forest transition hover:bg-cream-2"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAdd(item, qty);
                  onClose();
                }}
                className="flex flex-1 items-center justify-center gap-2 bg-gold px-4 py-3.5 font-display text-base font-extrabold text-white transition hover:bg-gold-2 hover:text-forest"
              >
                <CartIcon className="h-5 w-5" /> Add to cart • {formatPrice(item.price * qty, currency)}
              </button>
            </div>

            <a
              href={directOrder}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center justify-center gap-2 bg-whatsapp px-4 py-3.5 font-display text-base font-extrabold text-white transition hover:brightness-110"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-2-1.2 7.6 7.6 0 0 1-1.4-1.7c-.1-.3 0-.4.1-.5l.4-.4c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.9 2.9 4.5 4 .6.3 1.1.4 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z" />
              </svg>
              Order this on WhatsApp
            </a>
          </div>
        </div>
      </div>

      {lightbox && <Lightbox src={item.photo} alt={item.name} onClose={() => setLightbox(false)} />}
    </>
  );
}
