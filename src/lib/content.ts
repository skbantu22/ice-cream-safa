/* Content model for Ice Cream Safa.
 * public/content.json is the single source of truth. The public site fetches
 * it at runtime (cache: no-store) and deep-merges over DEFAULT_CONTENT, so
 * the site never breaks if the file is missing or malformed. The admin panel
 * edits the same file and commits it to GitHub (see /api/admin/save). */

import type { Lang } from "./i18n";
import { itemNameFor, priceText, t } from "./i18n";

export interface Category {
  id: string;
  label: string;
  image: string;
}

/** A customer review for a product (shown under the description, like a
 * good e-commerce site). Stored in content.json per item; customers can
 * also leave one from the product page (saved on their own device). */
export interface Review {
  name: string;
  rating: number; // 1–5 stars
  text: string;
  date: string; // e.g. "2026-11-28"
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  photo: string;
  /** Extra photos shown in the product-details gallery (2–3 angles).
   * Optional — when absent or empty the gallery falls back to [photo]. */
  photos?: string[];
  /** Optional video — a YouTube link (watch / youtu.be / embed / shorts)
   * or a direct video file URL (.mp4/.webm). Shown in the product-details
   * modal. Set from the admin panel; empty means no video. */
  video?: string;
  /** Optional customer reviews, shown under the description. */
  reviews?: Review[];
  description: string;
  flavours: string[];
}

export interface ShopInfo {
  name: string;
  nameAr: string;
  tagline: string;
  phone: string;
  phoneDisplay: string;
  whatsapp: string;
  addressEn: string;
  addressAr: string;
  hours: string;
  mapLat: number;
  mapLon: number;
}

export interface HeroInfo {
  title: string;
  subtitle: string;
  badge: string;
  photo: string;
}

export interface SiteContent {
  version: number;
  updatedAt: string;
  currency: string;
  flatPrice: number;
  shop: ShopInfo;
  hero: HeroInfo;
  categories: Category[];
  items: MenuItem[];
}

export const DEFAULT_CONTENT: SiteContent = {
  version: 1,
  updatedAt: "",
  currency: "SAR",
  flatPrice: 10,
  shop: {
    name: "Ice Cream Safa",
    nameAr: "آيس كريم صفا",
    tagline: "Soft-serve cones, colourful cups, sharing boxes & fresh juice.",
    phone: "+966569041534",
    phoneDisplay: "+966 56 904 1534",
    whatsapp: "966569041534",
    addressEn: "Al Nuzha District, Makkah, Saudi Arabia",
    addressAr: "حي النزهة، مكة، السعودية",
    hours: "",
    mapLat: 21.42363,
    mapLon: 39.78219,
  },
  hero: {
    title: "Life is better with Ice Cream",
    subtitle: "Fresh soft-serve, crunchy cones, colourful cups and sharing boxes — every item just 10 SAR.",
    badge: "Makkah • Al Nuzha",
    photo: "/photos/hd-cones.jpg",
  },
  categories: [
    { id: "cone", label: "Cone", image: "/photos/hd-vanilla-cone.jpg" },
    { id: "chocolate-cone", label: "Chocolate Cone", image: "/photos/hd-choc-cone.jpg" },
    { id: "plain-plates", label: "Plain Plates", image: "/photos/hd-plates.jpg" },
    { id: "chocolate-plates", label: "Chocolate Plates", image: "/photos/hd-choc-sundae.jpg" },
    { id: "cups", label: "Cups", image: "/photos/hd-cups.jpg" },
    { id: "boxes", label: "Boxes", image: "/photos/hd-box.jpg" },
    { id: "mini", label: "Mini", image: "/photos/hd-mini.jpg" },
    { id: "juice", label: "Juice", image: "/photos/hd-juice.jpg" },
    { id: "special", label: "Special Menu", image: "/photos/hd-special.jpg" },
  ],
  items: [],
};

/** Photos the admin can pick from (files in public/photos). HD stock photos
 * first; the shop's own photos stay available below them. */
export const AVAILABLE_PHOTOS: { path: string; label: string }[] = [
  { path: "/photos/hd-cones.jpg", label: "HD — Colourful sprinkles cones" },
  { path: "/photos/hd-choc-cone.jpg", label: "HD — Chocolate & strawberry cone" },
  { path: "/photos/hd-vanilla-cone.jpg", label: "HD — Vanilla soft-serve cone" },
  { path: "/photos/hd-cups.jpg", label: "HD — Sundae cup with sprinkles" },
  { path: "/photos/hd-box.jpg", label: "HD — Four cones, yellow" },
  { path: "/photos/hd-mini.jpg", label: "HD — Mint & raspberry cone" },
  { path: "/photos/hd-special.jpg", label: "HD — Triple-scoop sundae" },
  { path: "/photos/hd-plates.jpg", label: "HD — Waffle bowl plate" },
  { path: "/photos/hd-berry-cup.jpg", label: "HD — Caramel layered cup" },
  { path: "/photos/hd-juice.jpg", label: "HD — Mango juice" },
  { path: "/photos/hd-choc-sundae.jpg", label: "HD — Chocolate sundae & cherry" },
  { path: "/photos/box-neon-shop.jpg", label: "Shop photo — neon shop (hero)" },
  { path: "/photos/cones-chocolate.jpg", label: "Shop photo — chocolate cones" },
  { path: "/photos/box-colorful.jpg", label: "Shop photo — colourful box" },
  { path: "/photos/box-wooden-board.jpg", label: "Shop photo — wooden board box" },
  { path: "/photos/cups.jpg", label: "Shop photo — cups" },
  { path: "/photos/plate-chocolate-waffle.jpg", label: "Shop photo — chocolate waffle bowl" },
  { path: "/photos/mini-copyright-free.jpg", label: "Shop photo — mini cups" },
  { path: "/photos/juice-copyright-free.jpg", label: "Shop photo — fresh juice" },
];

export function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Deep-merge a partial content payload over the defaults. Arrays replace. */
export function mergeContent(partial: unknown): SiteContent {
  const base: SiteContent = JSON.parse(JSON.stringify(DEFAULT_CONTENT));
  if (!isPlainObject(partial)) return base;
  if (typeof partial.currency === "string" && partial.currency) base.currency = partial.currency;
  if (typeof partial.flatPrice === "number") base.flatPrice = partial.flatPrice;
  if (typeof partial.updatedAt === "string") base.updatedAt = partial.updatedAt;
  if (isPlainObject(partial.shop)) {
    for (const [k, v] of Object.entries(partial.shop)) {
      if (k in base.shop && (typeof v === "string" || typeof v === "number")) {
        (base.shop as unknown as Record<string, string | number>)[k] = v;
      }
    }
  }
  if (isPlainObject(partial.hero)) {
    for (const [k, v] of Object.entries(partial.hero)) {
      if (k in base.hero && typeof v === "string") {
        (base.hero as unknown as Record<string, string>)[k] = v;
      }
    }
  }
  if (Array.isArray(partial.categories)) {
    const cats = (partial.categories as unknown[])
      .filter((c): c is Category => isPlainObject(c) && typeof c.id === "string" && typeof c.label === "string")
      .map((c) => ({
        id: c.id,
        label: c.label,
        image: typeof c.image === "string" ? c.image : "",
      }));
    if (cats.length > 0) base.categories = cats;
  }
  if (Array.isArray(partial.items)) {
    const items = (partial.items as unknown[])
      .filter((it): it is MenuItem => {
        if (!isPlainObject(it)) return false;
        return (
          typeof it.id === "string" &&
          typeof it.name === "string" &&
          typeof it.category === "string" &&
          typeof it.photo === "string"
        );
      })
      .map((it) => ({
        id: it.id,
        name: it.name,
        category: it.category,
        price: typeof it.price === "number" && it.price >= 0 ? it.price : base.flatPrice,
        photo: it.photo,
        ...(Array.isArray(it.photos)
          ? {
              photos: it.photos.filter((p): p is string => typeof p === "string"),
            }
          : {}),
        ...(typeof it.video === "string" && it.video.trim()
          ? { video: it.video.trim() }
          : {}),
        ...(Array.isArray(it.reviews)
          ? {
              reviews: it.reviews
                .filter(
                  (r): r is Review =>
                    !!r &&
                    typeof r.name === "string" &&
                    typeof r.text === "string" &&
                    typeof r.rating === "number"
                )
                .map((r) => ({
                  name: r.name,
                  rating: Math.max(1, Math.min(5, Math.round(r.rating))),
                  text: r.text,
                  date: typeof r.date === "string" ? r.date : "",
                })),
            }
          : {}),
        description: typeof it.description === "string" ? it.description : "",
        flavours: Array.isArray(it.flavours)
          ? it.flavours.filter((f): f is string => typeof f === "string")
          : [],
      }));
    base.items = items;
  }
  return base;
}

/** Client-side fetch of /content.json with graceful fallback to defaults. */
export async function fetchContent(): Promise<SiteContent> {
  try {
    const res = await fetch("/content.json", { cache: "no-store" });
    if (!res.ok) return JSON.parse(JSON.stringify(DEFAULT_CONTENT));
    const data: unknown = await res.json();
    return mergeContent(data);
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_CONTENT));
  }
}

/** YouTube embed URL from a pasted link (watch?v=, youtu.be, /embed/,
 * /shorts/, /live/). Returns null when the URL is not a YouTube link. */
export function youtubeEmbedUrl(url: string): string | null {
  const m =
    url.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/) ||
    url.match(/youtube\.com\/watch\?.*[?&]v=([A-Za-z0-9_-]{11})/);
  if (!m) return null;
  return `https://www.youtube.com/embed/${m[1]}`;
}

/** True when the URL points to a direct video file (.mp4/.webm/.mov). */
export function isDirectVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov)(\?|#|$)/i.test(url.trim());
}

export function formatPrice(price: number, currency: string, lang: Lang = "en"): string {
  if (lang === "ar") return priceText("ar", price);
  return `${price} ${currency}`;
}

export function waLink(whatsapp: string, message: string): string {
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
}

export interface CartLine {
  item: MenuItem;
  qty: number;
}

export function buildOrderMessage(
  lines: CartLine[],
  currency: string,
  shopName: string,
  lang: Lang = "en"
): string {
  const parts = [t(lang, "wa.helloOrder", { shop: shopName })];
  let total = 0;
  for (const { item, qty } of lines) {
    total += item.price * qty;
    parts.push(`• ${qty} × ${itemNameFor(lang, item.id, item.name)} — ${formatPrice(item.price * qty, currency, lang)}`);
  }
  parts.push(t(lang, "wa.total", { price: formatPrice(total, currency, lang) }));
  parts.push(t(lang, "wa.thanks"));
  return parts.join("\n");
}
