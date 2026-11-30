"use client";

import { useEffect, useState } from "react";
import type { Review } from "@/lib/content";
import { t, type Lang } from "@/lib/i18n";

/* Customer reviews for a product page — like a good e-commerce site:
 * average stars + count, the review list, and a form to write one.
 * Reviews from content.json come via props; a review the customer writes
 * here is saved on their own device (localStorage) and shown right away. */

function Stars({ rating, size = "h-4 w-4" }: { rating: number; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          viewBox="0 0 24 24"
          className={`${size} ${n <= Math.round(rating) ? "fill-gold text-gold" : "fill-line text-line"}`}
          aria-hidden="true"
        >
          <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" />
        </svg>
      ))}
    </span>
  );
}

export default function Reviews({ itemId, reviews, lang }: { itemId: string; reviews: Review[]; lang: Lang }) {
  const key = `safa-reviews-${itemId}`;
  const [mine, setMine] = useState<Review[]>([]);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) setMine(JSON.parse(saved) as Review[]);
    } catch {
      /* ignore */
    }
  }, [key]);

  const all = [...reviews, ...mine];
  const avg = all.length ? all.reduce((s, r) => s + r.rating, 0) / all.length : 0;

  const submit = () => {
    if (!name.trim() || !text.trim()) return;
    const r: Review = {
      name: name.trim(),
      rating,
      text: text.trim(),
      date: new Date().toISOString().slice(0, 10),
    };
    const next = [...mine, r];
    setMine(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    setName("");
    setText("");
    setRating(5);
    setDone(true);
    window.setTimeout(() => setDone(false), 3000);
  };

  return (
    <section className="mt-12 border-t border-line pt-10">
      <h2 className="font-display text-2xl font-extrabold text-forest">{t(lang, "reviews.title")}</h2>
      {all.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="font-display text-3xl font-extrabold text-gold">{avg.toFixed(1)}</span>
          <span>
            <Stars rating={avg} size="h-5 w-5" />
            <span className="mt-1 block text-sm font-semibold text-forest-soft">
              {t(lang, "reviews.basedOn", { n: String(all.length) })}
            </span>
          </span>
        </div>
      ) : (
        <p className="mt-3 text-sm font-semibold text-forest-soft">{t(lang, "reviews.noReviews")}</p>
      )}

      <div className="mt-6 space-y-4">
        {all.map((r, i) => (
          <article key={`${r.name}-${i}`} className="border border-line bg-cream-2/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-base font-bold text-forest">{r.name}</p>
              <Stars rating={r.rating} />
            </div>
            {r.date && <p className="mt-0.5 text-xs font-semibold text-mut">{r.date}</p>}
            <p className="mt-2 text-sm leading-relaxed text-forest-soft">{r.text}</p>
          </article>
        ))}
      </div>

      {/* Write a review */}
      <div className="mt-8 border border-line p-4 sm:p-5">
        <h3 className="font-display text-lg font-bold text-forest">{t(lang, "reviews.write")}</h3>
        <label className="mt-3 block text-xs font-extrabold uppercase tracking-[0.15em] text-forest-soft">
          {t(lang, "reviews.rate")}
          <span className="mt-1 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                className="transition hover:scale-110"
              >
                <svg
                  viewBox="0 0 24 24"
                  className={`h-7 w-7 ${n <= rating ? "fill-gold text-gold" : "fill-line text-line"}`}
                  aria-hidden="true"
                >
                  <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" />
                </svg>
              </button>
            ))}
          </span>
        </label>
        <label className="mt-3 block text-xs font-extrabold uppercase tracking-[0.15em] text-forest-soft">
          {t(lang, "reviews.yourName")}
          <input
            className="mt-1 w-full border border-line bg-white px-3 py-2.5 text-sm font-semibold normal-case tracking-normal text-forest outline-none focus:border-gold"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t(lang, "reviews.yourName")}
          />
        </label>
        <label className="mt-3 block text-xs font-extrabold uppercase tracking-[0.15em] text-forest-soft">
          {t(lang, "reviews.yourReview")}
          <textarea
            className="mt-1 w-full border border-line bg-white px-3 py-2.5 text-sm font-semibold normal-case tracking-normal text-forest outline-none focus:border-gold"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t(lang, "reviews.yourReview")}
          />
        </label>
        <button
          type="button"
          onClick={submit}
          disabled={!name.trim() || !text.trim()}
          className="mt-4 bg-forest px-6 py-3 text-sm font-bold text-white transition hover:bg-gold disabled:opacity-40"
        >
          {t(lang, "reviews.submit")}
        </button>
        {done && <p className="mt-2 text-sm font-bold text-forest">{t(lang, "reviews.thanks")}</p>}
      </div>
    </section>
  );
}
