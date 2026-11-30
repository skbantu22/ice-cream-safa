"use client";

import { useEffect, useState } from "react";
import Lightbox from "./Lightbox";
import { buildOrderMessage, formatPrice, isDirectVideoUrl, waLink, youtubeEmbedUrl, type MenuItem } from "@/lib/content";
import { flavourLabel, itemNameFor, t, type Lang } from "@/lib/i18n";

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
  lang,
  currency,
  whatsapp,
  shopName,
  categoryId,
  categoryLabel,
  onAdd,
  onClose,
  onBackToCategory,
  onGoHome,
}: {
  item: MenuItem;
  lang: Lang;
  currency: string;
  whatsapp: string;
  shopName: string;
  categoryId: string;
  categoryLabel: string;
  onAdd: (item: MenuItem, qty: number) => void;
  onClose: () => void;
  onBackToCategory: (categoryId: string) => void;
  onGoHome: () => void;
}) {
  const [qty, setQty] = useState(1);
  const [lightbox, setLightbox] = useState(false);
  /* Video in the gallery — when true the main 16/9 area shows the video
   * player instead of a photo (the video is the 4th gallery item). */
  const [showVideo, setShowVideo] = useState(false);

  /* Gallery — every item has 2–3 angle photos (item.photos); when absent
   * the single main photo is used. Reset the selected photo + quantity
   * whenever a different item is opened. */
  const photos = item.photos && item.photos.length > 0 ? item.photos : [item.photo];
  const [photoIdx, setPhotoIdx] = useState(0);
  useEffect(() => {
    setPhotoIdx(0);
    setQty(1);
    setShowVideo(false);
  }, [item.id]);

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
    buildOrderMessage([{ item, qty }], currency, shopName, lang)
  );

  /* Optional product video — a YouTube link (embed) or a direct .mp4/.webm
   * file. Set from the admin panel; nothing renders when absent/invalid. */
  const videoEmbed = item.video ? youtubeEmbedUrl(item.video) : null;
  const videoFile = item.video && !videoEmbed && isDirectVideoUrl(item.video) ? item.video : null;

  return (
    <>
      {/* The overlay starts below the main header (68px + 1px border) so
          the navbar — logo, cart, hamburger — stays visible and usable
          while the details are open; only the page below it is covered. */}
      <div
        className="fixed inset-x-0 bottom-0 top-[69px] z-[70] flex items-end justify-center bg-forest-3/85 p-0 animate-fade-in sm:items-center sm:p-6"
        onClick={onClose}
      >
        <div
          className="relative max-h-full w-full max-w-2xl overflow-y-auto bg-white shadow-2xl animate-pop"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-label={item.name}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute end-3 top-3 z-10 flex h-10 w-10 items-center justify-center bg-white text-forest shadow-lg transition hover:bg-gold hover:text-white"
            aria-label={t(lang, "modal.close")}
          >
            <CloseIcon className="h-5 w-5" />
          </button>

          <div className="relative">
            {showVideo && (videoEmbed || videoFile) ? (
              <div className="aspect-video w-full bg-forest-3">
                {videoEmbed ? (
                  <iframe
                    src={videoEmbed}
                    title={`${item.name} video`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video src={videoFile!} controls autoPlay playsInline preload="metadata" className="h-full w-full object-cover" />
                )}
              </div>
            ) : (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photos[photoIdx]}
                  alt={item.name}
                  onClick={() => setLightbox(true)}
                  className="aspect-video w-full cursor-zoom-in object-cover"
                />
                <button
                  type="button"
                  onClick={() => setLightbox(true)}
                  className="absolute bottom-3 end-3 flex items-center gap-1.5 bg-forest/85 px-3 py-2 text-xs font-bold text-white transition hover:bg-forest"
                >
                  <ZoomIcon className="h-4 w-4" /> {t(lang, "modal.tapZoom")}
                </button>
              </>
            )}
            <span className="absolute start-3 top-3 bg-forest px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
              {categoryLabel}
            </span>
          </div>

          {/* Gallery thumbnails — tap one to see the product from another
              angle; the active photo gets a gold ring. When the item has a
              video it appears here too (play tile) and plays in the main
              area above. */}
          {(photos.length > 1 || videoEmbed || videoFile) && (
            <div className="flex gap-2 bg-white px-4 pt-3 sm:px-6">
              {photos.map((p, i) => (
                <button
                  key={p + i}
                  type="button"
                  onClick={() => {
                    setPhotoIdx(i);
                    setShowVideo(false);
                  }}
                  aria-label={`View photo ${i + 1} of ${item.name}`}
                  aria-pressed={i === photoIdx && !showVideo}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden transition sm:h-20 sm:w-20 ${
                    i === photoIdx && !showVideo ? "ring-2 ring-gold" : "opacity-70 ring-1 ring-line hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
              {(videoEmbed || videoFile) && (
                <button
                  key="video"
                  type="button"
                  onClick={() => setShowVideo(true)}
                  aria-label={`Play video of ${item.name}`}
                  aria-pressed={showVideo}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden transition sm:h-20 sm:w-20 ${
                    showVideo ? "ring-2 ring-gold" : "opacity-80 ring-1 ring-line hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photos[0]} alt="" className="h-full w-full object-cover" />
                  <span className="absolute inset-0 flex items-center justify-center bg-forest/55">
                    <svg viewBox="0 0 24 24" className="h-7 w-7 text-white" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.5v13l11-6.5z" />
                    </svg>
                  </span>
                </button>
              )}
              <span className="ms-1 self-center text-xs font-bold text-mut">
                {showVideo
                  ? t(lang, "modal.video")
                  : t(lang, "modal.photos", { i: photoIdx + 1, n: photos.length })}
              </span>
            </div>
          )}

          <div className="p-6 sm:p-8">
            {/* Breadcrumb + Back — like a normal e-commerce site: Home ›
                Category › Item. Back returns to the item's category (menu
                filtered to it), not to the top of the home page. Sticky so it
                stays at the top while scrolling the details. */}
            <div className="sticky top-0 z-10 -mx-6 -mt-6 mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line bg-white px-6 py-3 sm:-mx-8 sm:-mt-8 sm:px-8">
              <button
                type="button"
                onClick={() => onBackToCategory(categoryId)}
                className="flex items-center gap-1.5 text-sm font-bold text-forest transition hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
                {t(lang, "modal.backTo", { cat: categoryLabel })}
              </button>
              <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-forest-soft">
                <button type="button" onClick={onGoHome} className="transition hover:text-gold">
                  {t(lang, "modal.home")}
                </button>
                <span aria-hidden="true" className="text-gold">{lang === "ar" ? "‹" : "›"}</span>
                <button
                  type="button"
                  onClick={() => onBackToCategory(categoryId)}
                  className="transition hover:text-gold"
                >
                  {categoryLabel}
                </button>
                <span aria-hidden="true" className="text-gold">{lang === "ar" ? "‹" : "›"}</span>
                <span className="text-forest">{itemNameFor(lang, item.id, item.name)}</span>
              </nav>
            </div>
            <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-gold">
              {categoryLabel}
            </p>
            <h3 className="mt-2 font-display text-3xl font-extrabold leading-tight text-forest sm:text-4xl">
              {itemNameFor(lang, item.id, item.name)}
            </h3>
            <p className="mt-3 text-base leading-relaxed text-forest-soft">{item.description}</p>

            {item.flavours.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-forest-soft">
                  {t(lang, "modal.flavours")}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {item.flavours.map((f) => (
                    <span
                      key={f}
                      className="border border-gold-2 bg-white px-3 py-1.5 text-sm font-bold text-gold"
                    >
                      {flavourLabel(lang, f)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center gap-4 border-t border-line pt-5">
              <div>
                <p className="font-display text-3xl font-extrabold leading-none text-gold">
                  {formatPrice(item.price, currency, lang)}
                </p>
                <p className="mt-1 text-xs font-bold text-forest-soft">
                  {t(lang, "modal.flatNote")}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <div className="flex items-center border-2 border-forest">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-11 w-10 items-center justify-center text-xl font-extrabold text-forest transition hover:bg-cream-2"
                  aria-label={t(lang, "modal.decrease")}
                >
                  −
                </button>
                <span className="w-9 text-center font-display text-base font-extrabold text-forest">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  className="flex h-11 w-10 items-center justify-center text-xl font-extrabold text-forest transition hover:bg-cream-2"
                  aria-label={t(lang, "modal.increase")}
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
                className="flex flex-1 items-center justify-center gap-2 bg-gold px-4 py-3 font-display text-sm font-extrabold text-white transition hover:bg-gold-2 hover:text-forest"
              >
                <CartIcon className="h-4 w-4" /> {t(lang, "modal.addToCart", { price: formatPrice(item.price * qty, currency, lang) })}
              </button>
            </div>

            <a
              href={directOrder}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center justify-center gap-2 bg-whatsapp px-4 py-3 font-display text-sm font-extrabold text-white transition hover:brightness-110"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-2-1.2 7.6 7.6 0 0 1-1.4-1.7c-.1-.3 0-.4.1-.5l.4-.4c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.9 2.9 4.5 4 .6.3 1.1.4 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z" />
              </svg>
              {t(lang, "modal.orderWhatsapp")}
            </a>
          </div>
        </div>
      </div>

      {lightbox && <Lightbox src={photos[photoIdx]} alt={item.name} lang={lang} onClose={() => setLightbox(false)} />}
    </>
  );
}
