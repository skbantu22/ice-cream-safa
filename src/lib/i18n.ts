/* Two-language system for the public site: English + Saudi Arabic.
 * The admin panel stays English-only.
 * - `lang` lives in the home page state, persists in localStorage
 *   ("safa-lang"), defaults to English.
 * - Arabic mode sets <html dir="rtl" lang="ar"> (see page.tsx effect) and
 *   the Arabic font (Noto Kufi Arabic, see layout.tsx + globals.css).
 * - Product names + descriptions stay in English (menu proper nouns);
 *   every UI string, category label and flavour chip is translated.
 * - Prices render as "10 SAR" in English and "10 ريال" in Arabic. */

export type Lang = "en" | "ar";

export const LANG_KEY = "safa-lang";

/** Arabic label for each category id (content.json labels are English). */
export const CATEGORY_AR: Record<string, string> = {
  cone: "كون",
  "chocolate-cone": "كون الشوكولاتة",
  "plain-plates": "أطباق سادة",
  "chocolate-plates": "أطباق الشوكولاتة",
  cups: "أكواب",
  boxes: "علب",
  mini: "ميني",
  juice: "عصير",
  special: "القائمة الخاصة",
};

/** Arabic name for each product (by item id). */
export const ITEM_AR: Record<string, string> = {
  "cone-vanilla": "كون الفانيليا الكلاسيكي",
  "cone-rainbow": "كون قوس قزح",
  "cone-mango": "كون المانجو السحري",
  "choc-dip": "كون الشوكولاتة المغموسة",
  "choc-nutty": "كون الشوكولاتة بالمكسرات",
  "choc-oreo": "كون الأوريو المقرمش",
  "plate-vanilla": "طبق الفانيليا الحالم",
  "plate-strawberry": "طبق الفراولة السحابي",
  "plate-mango": "طبق المانجو تانجو",
  "chocplate-waffle": "وعاء الوافل بالشوكولاتة",
  "chocplate-brownie": "طبق البراوني بالشوكولاتة",
  "chocplate-nutella": "طبق النوتيلا بالشوكولاتة",
  "cup-rainbow": "كوب قوس قزح",
  "cup-oreo": "كوب الأوريو",
  "cup-berry": "كوب التوت",
  "cup-fudge": "كوب فادج الشوكولاتة",
  "box-family": "علبة العائلة",
  "box-party": "علبة الحفلات",
  "box-rainbow": "علبة قوس قزح",
  "box-safa": "علبة صفا الخاصة",
  "mini-vanilla": "كوب الفانيليا الصغير",
  "mini-strawberry": "كوب الفراولة الصغير",
  "mini-mix": "كوب الميني المشكل",
  "juice-strawberry": "عصير الفراولة الطازج",
  "juice-mango": "عصير المانجو الطازج",
  "juice-mixed": "عصير الفواكه المشكل",
  "special-safa": "صنداي صفا المميز",
  "special-falooda": "فالودا ملكي",
  "special-cake": "شريحة كيك الآيس كريم",
  "cone-choco-sprinkle": "كون الشوكولاتة بالرشات",
  "cup-sundae-delight": "كوب صنداي ديلايت",
  "box-rainbow-party": "علبة حفلة قوس قزح",
  "juice-berry-blast": "عصير التوت",
  "special-golden-sundae": "صنداي الذهبي المميز",
  "mini-choco-cup": "كوب الشوكولاتة الصغير",
};

/** Arabic label for each flavour chip. */
export const FLAVOUR_AR: Record<string, string> = {
  Vanilla: "فانيليا",
  Strawberry: "فراولة",
  Mango: "مانجو",
  Chocolate: "شوكولاتة",
  Blueberry: "توت أزرق",
  Oreo: "أوريو",
  Nutella: "نوتيلا",
  Rose: "ورد",
  Nuts: "مكسرات",
  Brownie: "براوني",
  "Mixed Fruit": "فواكه مشكلة",
};

/** Arabic hero-slide titles (the slides' photos stay the same). Slide 1 is
 * the admin-editable hero; its Arabic title is the translation of the
 * default hero title. */
export const HERO_AR: { eyebrow: string; title: string }[] = [
  { eyebrow: "آيس كريم صفا · حي النزهة، مكة", title: "الحياة أجمل مع الآيس كريم" },
  { eyebrow: "آيس كريم صفا · حي النزهة، مكة", title: "كون مقرمش مع سوفت سيرف طازج" },
  { eyebrow: "آيس كريم صفا · حي النزهة، مكة", title: "علب مشاركة للعائلة" },
  { eyebrow: "آيس كريم صفا · حي النزهة، مكة", title: "أكواب وصنداي وعصير طازج" },
  { eyebrow: "آيس كريم صفا · حي النزهة، مكة", title: "أوعية الوافل بالشوكولاتة" },
];

type Dict = Record<string, { en: string; ar: string }>;

const STRINGS: Dict = {
  /* Header / nav */
  "nav.menu": { en: "Menu", ar: "القائمة" },
  "nav.home": { en: "Home", ar: "الرئيسية" },
  "nav.cart": { en: "Cart", ar: "السلة" },
  "nav.login": { en: "Login", ar: "تسجيل الدخول" },
  "nav.visit": { en: "Visit Us", ar: "زورونا" },
  "nav.contact": { en: "Contact", ar: "اتصل بنا" },
  "nav.whatsapp": { en: "WhatsApp", ar: "واتساب" },
  "nav.adminLogin": { en: "Login", ar: "دخول" },
  "nav.openMenu": { en: "Open menu", ar: "فتح القائمة" },
  "nav.closeMenu": { en: "Close menu", ar: "إغلاق القائمة" },
  "nav.orderWhatsapp": { en: "Order on WhatsApp", ar: "اطلب عبر واتساب" },

  /* Hero */
  "hero.orderNow": { en: "Order Now", ar: "اطلب الآن" },
  "hero.goToSlide": { en: "Go to slide {n}: {title}", ar: "الانتقال إلى الشريحة {n}: {title}" },

  /* Categories section */
  "cat.heading": { en: "Our Menu Categories", ar: "فئات قائمتنا" },

  /* Menu section */
  "menu.eyebrow": { en: "Our menu", ar: "قائمتنا" },
  "menu.heading": { en: "Pick your favourite", ar: "اختر المفضل لديك" },
  "menu.all": { en: "All Items", ar: "كل الأصناف" },
  "menu.empty": {
    en: "No items in this category yet — check back soon, or ask us on WhatsApp.",
    ar: "لا توجد أصناف في هذه الفئة بعد — عُد قريباً، أو اسألنا عبر واتساب.",
  },
  "menu.loading": { en: "Loading the menu…", ar: "جارٍ تحميل القائمة…" },
  "menu.flatPrice": { en: "Flat price", ar: "سعر موحد" },
  "menu.buyNow": { en: "Buy now", ar: "اشترِ الآن" },
  "menu.details": { en: "Details", ar: "التفاصيل" },

  /* Offer band */
  "offer.eyebrow": { en: "One flat price", ar: "سعر موحد" },
  "offer.heading": { en: "Everything on the menu — just 10 SAR", ar: "كل شيء في القائمة — 10 ريال فقط" },
  "offer.cta": { en: "See the menu", ar: "عرض القائمة" },

  /* Visit Us */
  "visit.eyebrow": { en: "Visit us", ar: "زورونا" },
  "visit.heading": { en: "Find us in Al Nuzha, Makkah", ar: "تجدنا في حي النزهة، مكة" },
  "visit.hours": { en: "Hours:", ar: "ساعات العمل:" },
  "visit.orderAhead": { en: "Order ahead", ar: "اطلب مسبقاً" },
  "visit.chatWhatsapp": { en: "Chat on WhatsApp", ar: "تحدث عبر واتساب" },
  "visit.directions": { en: "Get directions", ar: "احصل على الاتجاهات" },
  "visit.mapTitle": { en: "Ice Cream Safa location — Al Nuzha, Makkah", ar: "موقع آيس كريم صفا — حي النزهة، مكة" },

  /* Footer */
  "footer.tagline": {
    en: "Soft-serve cones, colourful cups, sharing boxes & fresh juice — in the heart of Al Nuzha, Makkah.",
    ar: "كون سوفت سيرف، أكواب ملونة، علب مشاركة وعصير طازج — في قلب حي النزهة، مكة.",
  },
  "footer.menu": { en: "Menu", ar: "القائمة" },
  "footer.visit": { en: "Visit us", ar: "زورونا" },
  "footer.quick": { en: "Quick links", ar: "روابط سريعة" },
  "footer.admin": { en: "Admin", ar: "المسؤول" },
  "footer.everyItem": { en: "Every item {price}", ar: "كل صنف {price}" },
  "footer.copy": {
    en: "© {year} Ice Cream Safa, Makkah — Everything {price}",
    ar: "© {year} آيس كريم صفا، مكة — كل شيء {price}",
  },

  /* Floating bars + toast */
  "float.chat": { en: "Chat on WhatsApp", ar: "تحدث عبر واتساب" },
  "float.viewOrder": { en: "View order • {price}", ar: "عرض الطلب • {price}" },
  "toast.added": { en: "{name} added — {price}", ar: "أُضيف {name} — {price}" },

  /* Product details modal */
  "modal.tapZoom": { en: "Tap photo to zoom", ar: "انقر على الصورة للتكبير" },
  "modal.backTo": { en: "Back to {cat}", ar: "العودة إلى {cat}" },
  "modal.home": { en: "Home", ar: "الرئيسية" },
  "modal.flavours": { en: "Flavours", ar: "النكهات" },
  "modal.video": { en: "Watch video", ar: "شاهد الفيديو" },
  "modal.flatNote": {
    en: "Flat price — same as everything on the menu",
    ar: "سعر موحد — مثل كل شيء في القائمة",
  },
  "modal.addToCart": { en: "Add to cart • {price}", ar: "أضف إلى السلة • {price}" },
  "modal.orderWhatsapp": { en: "Order this on WhatsApp", ar: "اطلب هذا عبر واتساب" },
  "modal.photos": { en: "{i} / {n} photos", ar: "{i} / {n} صور" },
  "modal.close": { en: "Close", ar: "إغلاق" },
  "modal.viewPhoto": { en: "View photo {i} of {name}", ar: "عرض الصورة {i} من {name}" },
  "modal.decrease": { en: "Decrease quantity", ar: "تقليل الكمية" },
  "modal.increase": { en: "Increase quantity", ar: "زيادة الكمية" },
  "product.related": { en: "Related products", ar: "منتجات مشابهة" },
  "product.relatedSub": {
    en: "More from the same category",
    ar: "المزيد من نفس الفئة",
  },
  "product.notFound": { en: "Product not found", ar: "المنتج غير موجود" },
  "product.backToMenu": { en: "Back to menu", ar: "العودة إلى القائمة" },
  "reviews.title": { en: "Customer reviews", ar: "آراء العملاء" },
  "reviews.basedOn": { en: "Based on {n} reviews", ar: "بناءً على {n} من الآراء" },
  "reviews.noReviews": {
    en: "No reviews yet — be the first to share yours!",
    ar: "لا توجد آراء بعد — كن أول من يشارك رأيه!",
  },
  "reviews.write": { en: "Write a review", ar: "اكتب رأيك" },
  "reviews.yourName": { en: "Your name", ar: "اسمك" },
  "reviews.yourReview": { en: "Your review", ar: "رأيك" },
  "reviews.submit": { en: "Submit review", ar: "أرسل رأيك" },
  "reviews.thanks": { en: "Thank you! Your review was added.", ar: "شكرًا لك! تمت إضافة رأيك." },
  "reviews.rate": { en: "Your rating", ar: "تقييمك" },

  /* Cart drawer */
  "cart.title": { en: "Your order", ar: "طلبك" },
  "cart.open": { en: "Open cart, {n}", ar: "فتح السلة، {n}" },
  "cart.everyItem": { en: "Every item just {price}", ar: "كل صنف {price} فقط" },
  "cart.empty": { en: "Your cart is empty", ar: "سلتك فارغة" },
  "cart.emptySub": {
    en: "Pick something sweet from the menu — every item is just {price}.",
    ar: "اختر شيئاً حلواً من القائمة — كل صنف {price} فقط.",
  },
  "cart.browse": { en: "Browse the menu", ar: "تصفح القائمة" },
  "cart.each": { en: "{price} each", ar: "{price} للقطعة" },
  "cart.remove": { en: "Remove", ar: "إزالة" },
  "cart.removeItem": { en: "Remove {name} from cart", ar: "إزالة {name} من السلة" },
  "cart.clear": { en: "Clear cart", ar: "مسح السلة" },
  "cart.flat": { en: "{n} · {price} flat", ar: "{n} · {price} موحد" },
  "cart.total": { en: "Total", ar: "المجموع" },
  "cart.orderWhatsapp": { en: "Order on WhatsApp • {price}", ar: "اطلب عبر واتساب • {price}" },
  "cart.continue": { en: "Continue shopping", ar: "متابعة التسوق" },
  "cart.note": {
    en: "Your order opens in WhatsApp — no payment here, pay at the shop.",
    ar: "سيفتح طلبك في واتساب — لا دفع هنا، ادفع في المحل.",
  },
  "cart.pickup": { en: "Pickup · Al Nuzha, Makkah", ar: "الاستلام · حي النزهة، مكة" },
  "cart.close": { en: "Close cart", ar: "إغلاق السلة" },
  "cart.decrease": { en: "Decrease quantity", ar: "تقليل الكمية" },
  "cart.increase": { en: "Increase quantity", ar: "زيادة الكمية" },

  /* Lightbox */
  "lightbox.hint": {
    en: "Scroll or pinch to zoom • Drag to move the photo up, down, left and right • Double-tap to zoom in",
    ar: "مرّر أو قرّب بإصبعيك للتكبير • اسحب لتحريك الصورة في كل الاتجاهات • انقر مرتين للتكبير",
  },
  "lightbox.zoomOut": { en: "Zoom out", ar: "تصغير" },
  "lightbox.zoomIn": { en: "Zoom in", ar: "تكبير" },
  "lightbox.reset": { en: "Reset", ar: "إعادة تعيين" },
  "lightbox.close": { en: "Close viewer", ar: "إغلاق العارض" },

  /* WhatsApp order messages (sent to the shop) */
  "wa.helloOrder": {
    en: "Hello {shop}! I would like to order:",
    ar: "مرحباً {shop}! أود أن أطلب:",
  },
  "wa.total": { en: "Total: {price}", ar: "المجموع: {price}" },
  "wa.thanks": { en: "Thank you!", ar: "شكراً لك!" },
  "wa.helloShort": { en: "Hello {shop}!", ar: "مرحباً {shop}!" },
  "wa.helloOrderShort": { en: "Hello {shop}! I would like to order.", ar: "مرحباً {shop}! أود أن أطلب." },
};

/** Look up a UI string, filling {placeholders} from vars. Falls back to the
 * English string, then to the key itself. */
export function t(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  const entry = STRINGS[key];
  let s = entry ? entry[lang] : key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.replaceAll(`{${k}}`, String(v));
    }
  }
  return s;
}

/** Category label in the current language (Arabic map, else the English
 * label from content.json). */
export function catLabelFor(lang: Lang, id: string, enLabel: string): string {
  if (lang === "ar") return CATEGORY_AR[id] ?? enLabel;
  return enLabel;
}

/** Product name in the current language (Arabic map, else the English
 * name from content.json). */
export function itemNameFor(lang: Lang, id: string, enName: string): string {
  if (lang === "ar") return ITEM_AR[id] ?? enName;
  return enName;
}

/** Flavour chip label in the current language. */
export function flavourLabel(lang: Lang, flavour: string): string {
  if (lang === "ar") return FLAVOUR_AR[flavour] ?? flavour;
  return flavour;
}

/** Price text: "10 SAR" in English, "10 ريال" in Arabic. */
export function priceText(lang: Lang, price: number): string {
  return lang === "ar" ? `${price} ريال` : `${price} SAR`;
}

/** Item count with correct Arabic plurals:
 * 1 → صنف واحد, 2 → صنفان, 3–10 → N أصناف, 11+ → N صنفاً. */
export function itemCountText(lang: Lang, count: number): string {
  if (lang === "en") return count === 1 ? "1 item" : `${count} items`;
  if (count === 1) return "صنف واحد";
  if (count === 2) return "صنفان";
  if (count >= 3 && count <= 10) return `${count} أصناف`;
  return `${count} صنفاً`;
}
