/* Content model for Ice Cream Safa.
 * public/content.json is the single source of truth. The public site fetches
 * it at runtime (cache: no-store) and deep-merges over DEFAULT_CONTENT, so
 * the site never breaks if the file is missing or malformed. The admin panel
 * edits the same file and commits it to GitHub (see /api/admin/save). */

export interface Category {
  id: string;
  label: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  photo: string;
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
    photo: "/photos/box-neon-shop.jpg",
  },
  categories: [
    { id: "cone", label: "Cone" },
    { id: "chocolate-cone", label: "Chocolate Cone" },
    { id: "plain-plates", label: "Plain Plates" },
    { id: "chocolate-plates", label: "Chocolate Plates" },
    { id: "cups", label: "Cups" },
    { id: "boxes", label: "Boxes" },
    { id: "mini", label: "Mini" },
    { id: "juice", label: "Juice" },
    { id: "special", label: "Special Menu" },
  ],
  items: [],
};

/** Photos the admin can pick from (files in public/photos). */
export const AVAILABLE_PHOTOS: { path: string; label: string }[] = [
  { path: "/photos/box-neon-shop.jpg", label: "Box — neon shop (hero)" },
  { path: "/photos/cones-chocolate.jpg", label: "Chocolate cones" },
  { path: "/photos/box-colorful.jpg", label: "Box — colourful" },
  { path: "/photos/box-wooden-board.jpg", label: "Box — wooden board" },
  { path: "/photos/cups.jpg", label: "Cups" },
  { path: "/photos/plate-chocolate-waffle.jpg", label: "Chocolate waffle bowl" },
  { path: "/photos/mini-copyright-free.jpg", label: "Mini cups" },
  { path: "/photos/juice-copyright-free.jpg", label: "Fresh juice" },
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
      .map((c) => ({ id: c.id, label: c.label }));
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

export function formatPrice(price: number, currency: string): string {
  return `${price} ${currency}`;
}

export function waLink(whatsapp: string, message: string): string {
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
}

export interface CartLine {
  item: MenuItem;
  qty: number;
}

export function buildOrderMessage(lines: CartLine[], currency: string, shopName: string): string {
  const parts = [`Hello ${shopName}! I would like to order:`];
  let total = 0;
  for (const { item, qty } of lines) {
    total += item.price * qty;
    parts.push(`• ${qty} × ${item.name} — ${item.price * qty} ${currency}`);
  }
  parts.push(`Total: ${total} ${currency}`);
  parts.push("Thank you!");
  return parts.join("\n");
}
