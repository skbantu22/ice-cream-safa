"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import CartDrawer from "@/components/CartDrawer";
import Lightbox from "@/components/Lightbox";
import ProductCard from "@/components/ProductCard";
import Reviews from "@/components/Reviews";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { CartIcon, GridIcon, HomeIcon, UserIcon, WhatsAppIcon, ZoomIcon } from "@/components/icons";
import {
  buildOrderMessage,
  DEFAULT_CONTENT,
  fetchContent,
  formatPrice,
  isDirectVideoUrl,
  waLink,
  youtubeEmbedUrl,
  type CartLine,
  type SiteContent,
} from "@/lib/content";
import {
  catLabelFor,
  flavourLabel,
  itemCountText,
  itemNameFor,
  LANG_KEY,
  t,
  type Lang,
} from "@/lib/i18n";

const CART_KEY = "safa-cart-v1";

/* Dynamic product page — Bismillah format, no modal: breadcrumb
 * (Home / Menu / Category), big photo gallery (with the product video),
 * category, name, price, description, flavours, quantity + Add to Cart,
 * direct WhatsApp order, and Related products from the same category.
 * The URL is shareable: /product/<item-id>. */

export default function ProductPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";

  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [lang, setLang] = useState<Lang>("en");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const [toast, setToast] = useState("");

  const shop = content.shop;
  const items = content.items;
  const categories = content.categories;

  /* Load the menu (client-side, same as the homepage), the saved language
   * and the saved cart. */
  useEffect(() => {
    fetchContent().then(setContent);
    try {
      const savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang === "ar" || savedLang === "en") setLang(savedLang);
      const saved = localStorage.getItem(CART_KEY);
      if (saved) setCart(JSON.parse(saved) as Record<string, number>);
    } catch {
      /* storage unavailable — defaults stand */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "ar" ? "ar" : "en";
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

  const item = items.find((i) => i.id === id) ?? null;

  const catLabel = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of categories) m.set(c.id, catLabelFor(lang, c.id, c.label));
    return m;
  }, [categories, lang]);

  const categoryLabel = item ? (catLabel.get(item.category) ?? item.category) : "";
  const photos = item?.photos ?? [];
  const videoEmbed = item?.video ? youtubeEmbedUrl(item.video) : null;
  const videoFile = item?.video && isDirectVideoUrl(item.video) ? item.video : null;
  const safePhotoIdx = photos.length ? Math.min(photoIdx, photos.length - 1) : 0;

  /* Related products — same category, not this item, up to 4. */
  const related = useMemo(() => {
    if (!item) return [];
    return items.filter((i) => i.category === item.category && i.id !== item.id).slice(0, 4);
  }, [items, item]);

  const cartLines: CartLine[] = useMemo(
    () =>
      Object.entries(cart)
        .map(([itemId, q]) => {
          const it = items.find((i) => i.id === itemId);
          return it ? { item: it, qty: q } : null;
        })
        .filter((l): l is CartLine => l !== null),
    [cart, items]
  );
  const cartCount = cartLines.reduce((s, l) => s + l.qty, 0);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2200);
  };

  const addToCart = (qtyToAdd: number) => {
    if (!item) return;
    setCart((c) => ({ ...c, [item.id]: Math.min(20, (c[item.id] ?? 0) + qtyToAdd) }));
    showToast(
      t(lang, "toast.added", {
        name: itemNameFor(lang, item.id, item.name),
        price: formatPrice(item.price * qtyToAdd, content.currency, lang),
      })
    );
  };

  const setQtyFor = (itemId: string, q: number) => {
    setCart((c) => {
      const next = { ...c };
      if (q <= 0) delete next[itemId];
      else next[itemId] = Math.min(20, q);
      return next;
    });
  };

  const directOrder = item
    ? waLink(
        shop.whatsapp,
        buildOrderMessage([{ item, qty }], content.currency, shop.name, lang)
      )
    : "#";

  if (!item) {
    return (
      <div className="flex min-h-screen flex-col bg-white pb-16 font-sans text-forest sm:pb-0">
        <SiteHeader lang={lang} setLang={setLang} cartCount={cartCount} onCartOpen={() => setCartOpen(true)} shop={shop} />
        <main className="mx-auto flex w-[min(1200px,100%-32px)] flex-1 flex-col items-center justify-center py-24 text-center">
          <p className="font-display text-3xl font-extrabold text-forest">{t(lang, "product.notFound")}</p>
          <Link href="/#menu" className="mt-6 bg-gold px-6 py-3 text-sm font-bold text-white transition hover:bg-gold-2 hover:text-forest">
            {t(lang, "product.backToMenu")}
          </Link>
        </main>
        <SiteFooter lang={lang} shop={shop} categories={categories} catLabel={catLabel} flatPrice={content.flatPrice} currency={content.currency} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white pb-16 font-sans text-forest sm:pb-0">
      <SiteHeader lang={lang} setLang={setLang} cartCount={cartCount} onCartOpen={() => setCartOpen(true)} shop={shop} />

      <main className="mx-auto w-[min(1200px,100%-32px)] flex-1 pb-24 sm:pb-16">
        {/* Breadcrumb — Home / Menu / Category / Item */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 py-5 text-[15px] font-semibold text-forest-soft">
          <Link href="/" className="transition hover:text-gold">
            {t(lang, "modal.home")}
          </Link>
          <span aria-hidden="true" className="text-gold">{lang === "ar" ? "‹" : "›"}</span>
          <Link href="/#menu" className="transition hover:text-gold">
            {t(lang, "nav.menu")}
          </Link>
          <span aria-hidden="true" className="text-gold">{lang === "ar" ? "‹" : "›"}</span>
          <Link href={`/?cat=${item.category}`} className="transition hover:text-gold">
            {categoryLabel}
          </Link>
          <span aria-hidden="true" className="text-gold">{lang === "ar" ? "‹" : "›"}</span>
          <span className="text-forest">{itemNameFor(lang, item.id, item.name)}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Gallery — big photo (tap to zoom), thumbnails + video tile */}
          <div>
            <div className="relative overflow-hidden bg-cream-2">
              {showVideo && (videoEmbed || videoFile) ? (
                <div
                  className={`w-full bg-forest-3 ${
                    item.video?.includes("/shorts/")
                      ? "mx-auto aspect-[9/16] max-w-[320px]"
                      : "aspect-square"
                  }`}
                >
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
                    src={photos[safePhotoIdx]}
                    alt={itemNameFor(lang, item.id, item.name)}
                    onClick={() => setLightbox(true)}
                    className="aspect-square w-full cursor-zoom-in object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setLightbox(true)}
                    className="absolute bottom-3 start-3 flex items-center gap-1.5 bg-forest/85 px-3 py-2 text-xs font-bold text-white transition hover:bg-forest"
                  >
                    <ZoomIcon className="h-4 w-4" /> {t(lang, "modal.tapZoom")}
                  </button>
                </>
              )}
              <span className="absolute start-3 top-3 bg-forest px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                {categoryLabel}
              </span>
            </div>
            {(photos.length > 1 || videoEmbed || videoFile) && (
              <div className="mt-3 flex gap-2">
                {photos.map((p, i) => (
                  <button
                    key={p + i}
                    type="button"
                    onClick={() => {
                      setPhotoIdx(i);
                      setShowVideo(false);
                    }}
                    aria-label={t(lang, "modal.viewPhoto", { i: i + 1, name: item.name })}
                    aria-pressed={i === safePhotoIdx && !showVideo}
                    className={`relative h-16 w-16 shrink-0 overflow-hidden transition sm:h-20 sm:w-20 ${
                      i === safePhotoIdx && !showVideo ? "ring-2 ring-gold" : "opacity-70 ring-1 ring-line hover:opacity-100"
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
                    aria-label={t(lang, "modal.video")}
                    aria-pressed={showVideo}
                    className={`relative flex h-16 w-16 shrink-0 items-center justify-center bg-forest-3 text-white transition sm:h-20 sm:w-20 ${
                      showVideo ? "ring-2 ring-gold" : "opacity-80 ring-1 ring-line hover:opacity-100"
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current" aria-hidden="true">
                      <path d="M8 5.5v13l11-6.5z" />
                    </svg>
                    <span className="absolute bottom-1 start-1 text-[9px] font-bold uppercase tracking-wide">
                      {t(lang, "modal.video")}
                    </span>
                  </button>
                )}
              </div>
            )}
            {photos.length > 1 && (
              <p className="mt-2 text-xs font-semibold text-forest-soft">
                {t(lang, "modal.photos", { i: safePhotoIdx + 1, n: photos.length })}
              </p>
            )}
          </div>

          {/* Details — category, name, price, description, flavours, buy */}
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-gold">
              {categoryLabel}
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight text-forest sm:text-4xl">
              {itemNameFor(lang, item.id, item.name)}
            </h1>
            <div className="mt-3 flex flex-wrap items-baseline gap-2">
              <p className="whitespace-nowrap font-display text-3xl font-extrabold leading-none text-gold">
                {formatPrice(item.price, content.currency, lang)}
              </p>
              <p className="text-xs font-bold text-forest-soft">{t(lang, "modal.flatNote")}</p>
            </div>
            <p className="mt-4 text-base leading-relaxed text-forest-soft">{item.description}</p>

            {item.flavours.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-forest-soft">
                  {t(lang, "modal.flavours")}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {item.flavours.map((f) => (
                    <span key={f} className="border border-gold-2 bg-white px-3 py-1.5 text-sm font-bold text-gold">
                      {flavourLabel(lang, f)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-7 flex items-center gap-3 border-t border-line pt-6">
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
                onClick={() => addToCart(qty)}
                className="flex flex-1 items-center justify-center gap-2 bg-gold px-4 py-3 font-display text-sm font-extrabold text-white transition hover:bg-gold-2 hover:text-forest"
              >
                <CartIcon className="h-4 w-4" /> {t(lang, "modal.addToCart", { price: formatPrice(item.price * qty, content.currency, lang) })}
              </button>
            </div>

            <a
              href={directOrder}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center justify-center gap-2 bg-whatsapp px-4 py-3 font-display text-sm font-extrabold text-white transition hover:brightness-110"
            >
              <WhatsAppIcon className="h-4 w-4" /> {t(lang, "modal.orderWhatsapp")}
            </a>
          </div>
        </div>

        {/* Video — the shop's own video, embedded big so it is easy to find
            and play (YouTube Shorts / direct video). */}
        {(videoEmbed || videoFile) && (
          <section className="mt-12 border-t border-line pt-10">
            <h2 className="font-display text-2xl font-extrabold text-forest">
              {t(lang, "modal.video")}
            </h2>
            <div
              className={`mt-4 overflow-hidden bg-forest-3 ${
                item.video?.includes("/shorts/")
                  ? "mx-auto aspect-[9/16] w-full max-w-[240px]"
                  : "aspect-video w-full max-w-2xl"
              }`}
            >
              {videoEmbed ? (
                <iframe
                  src={videoEmbed}
                  title={`${itemNameFor(lang, item.id, item.name)} video`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video src={videoFile!} controls playsInline preload="metadata" className="h-full w-full object-cover" />
              )}
            </div>
          </section>
        )}

        {/* Customer reviews — like a good e-commerce site, under the
            description (average stars, review list, write-a-review form). */}
        <Reviews itemId={item.id} reviews={item.reviews ?? []} lang={lang} />

        {/* Related products — same category, with a short description */}
        {related.length > 0 && (
          <section className="mt-16 border-t border-line pt-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-gold">
              {t(lang, "product.relatedSub")}
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-forest">
              {t(lang, "product.related")}
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {related.map((r) => (
                <ProductCard
                  key={r.id}
                  item={r}
                  lang={lang}
                  currency={content.currency}
                  categoryLabel={catLabel.get(r.category) ?? r.category}
                  whatsapp={shop.whatsapp}
                  shopName={shop.name}
                  showDescription
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter lang={lang} shop={shop} categories={categories} catLabel={catLabel} flatPrice={content.flatPrice} currency={content.currency} />

      {/* Floating WhatsApp button */}
      <a
        href={waLink(shop.whatsapp, t(lang, "wa.helloOrderShort", { shop: shop.name }))}
        target="_blank"
        rel="noreferrer"
        aria-label={t(lang, "float.chat")}
        className="fixed end-5 bottom-5 z-[100] hidden h-14 w-14 items-center justify-center bg-whatsapp text-white shadow-xl transition hover:brightness-110 sm:flex"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>

      {/* Bottom nav on mobile — Home, Menu, Cart, Login */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white shadow-[0_-4px_16px_rgba(30,138,74,0.10)] sm:hidden" aria-label="Bottom navigation">
        <div className="grid grid-cols-4">
          <Link href="/" className="relative flex flex-col items-center gap-0.5 py-2 text-forest">
            <span className="absolute inset-x-6 top-0 h-[3px] bg-gold" />
            <HomeIcon className="h-6 w-6" />
            <span className="text-[11px] font-bold leading-none">{t(lang, "nav.home")}</span>
          </Link>
          <Link href="/#menu" className="flex flex-col items-center gap-0.5 py-2 text-mut">
            <GridIcon className="h-6 w-6" />
            <span className="text-[11px] font-bold leading-none">{t(lang, "nav.menu")}</span>
          </Link>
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
          <Link href="/admin" className="flex flex-col items-center gap-0.5 py-2 text-mut">
            <UserIcon className="h-6 w-6" />
            <span className="text-[11px] font-bold leading-none">{t(lang, "nav.login")}</span>
          </Link>
        </div>
      </nav>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 z-[85] -translate-x-1/2 animate-pop bg-forest px-5 py-2.5 text-sm font-semibold text-white shadow-xl sm:bottom-6">
          {toast}
        </div>
      )}

      {cartOpen && (
        <CartDrawer
          lines={cartLines}
          lang={lang}
          currency={content.currency}
          whatsapp={shop.whatsapp}
          shopName={shop.name}
          onQty={setQtyFor}
          onRemove={(id) => setQtyFor(id, 0)}
          onClear={() => setCart({})}
          onClose={() => setCartOpen(false)}
        />
      )}

      {lightbox && photos[safePhotoIdx] && (
        <Lightbox src={photos[safePhotoIdx]} alt={item.name} lang={lang} onClose={() => setLightbox(false)} />
      )}
    </div>
  );
}
