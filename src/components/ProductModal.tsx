"use client";

import { useEffect, useState } from "react";
import Lightbox from "./Lightbox";
import { formatPrice, waLink, type MenuItem } from "@/lib/content";

/* Beautiful product detail: big photo (tap to open the zoom + pan
 * lightbox), flavours, quantity, add to cart and direct WhatsApp order. */

export default function ProductModal({
  item,
  currency,
  whatsapp,
  shopName,
  onAdd,
  onClose,
}: {
  item: MenuItem;
  currency: string;
  whatsapp: string;
  shopName: string;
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
        className="fixed inset-0 z-[70] flex items-end justify-center bg-cocoa/60 p-0 backdrop-blur-[2px] animate-fade-in sm:items-center sm:p-6"
        onClick={onClose}
      >
        <div
          className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl animate-pop sm:rounded-3xl"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-label={item.name}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-lg font-bold text-cocoa shadow hover:bg-white"
            aria-label="Close"
          >
            ✕
          </button>

          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.photo}
              alt={item.name}
              onClick={() => setLightbox(true)}
              className="h-72 w-full cursor-zoom-in object-cover sm:h-96"
            />
            <button
              type="button"
              onClick={() => setLightbox(true)}
              className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1.5 text-xs font-bold text-white"
            >
              🔍 Tap photo to zoom
            </button>
            <span className="absolute left-3 top-3 rounded-full bg-candy-500 px-3 py-1 text-sm font-extrabold text-white shadow">
              {formatPrice(item.price, currency)}
            </span>
          </div>

          <div className="p-5 sm:p-7">
            <h3 className="font-display text-2xl font-extrabold leading-tight text-cocoa sm:text-3xl">
              {item.name}
            </h3>
            <p className="mt-2 leading-relaxed text-cocoa-soft">{item.description}</p>

            {item.flavours.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-cocoa-soft">
                  Flavours
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {item.flavours.map((f) => (
                    <span
                      key={f}
                      className="rounded-full bg-mint-100 px-3 py-1 text-sm font-bold text-mint-600"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center gap-3">
              <div className="flex items-center rounded-full border-2 border-cream-dark">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-11 w-11 items-center justify-center text-xl font-extrabold text-cocoa"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-8 text-center text-lg font-extrabold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  className="flex h-11 w-11 items-center justify-center text-xl font-extrabold text-cocoa"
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
                className="flex-1 rounded-full bg-candy-500 px-4 py-3 font-display text-base font-extrabold text-white shadow-lg shadow-candy-500/30 transition hover:bg-candy-600"
              >
                Add to cart • {formatPrice(item.price * qty, currency)}
              </button>
            </div>

            <a
              href={directOrder}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center justify-center gap-2 rounded-full bg-mint-500 px-4 py-3 font-display text-base font-extrabold text-white shadow-lg shadow-mint-500/30 transition hover:bg-mint-600"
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
