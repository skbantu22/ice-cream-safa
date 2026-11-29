# Ice Cream Safa — آيس كريم صفا

Ice cream shop website for Ice Cream Safa, Al Nuzha, Makkah, Saudi Arabia.
Next.js 16 (App Router) + Tailwind CSS 4, deployed on Vercel.

- **Menu:** 9 categories (Cone, Chocolate Cone, Plain Plates, Chocolate Plates,
  Cups, Boxes, Mini, Juice, Special Menu). Everything **10 SAR flat**.
- **Orders:** WhatsApp only — cart → “Order on WhatsApp” opens a `wa.me`
  chat to **+966 56 904 1534** with the items, quantities and total.
- **Product detail:** beautiful modal; tap the photo for a fullscreen
  lightbox with pinch/scroll zoom and drag-to-pan.
- **Content:** `public/content.json` is the single source of truth. The
  public site fetches it at runtime (no-store) and deep-merges over built-in
  defaults, so the site never breaks if the file is missing.

## Admin panel — /admin

Password login (`ADMIN_PASSWORD`, default `admin123` — change it on first
login). Edit menu items (add / remove / edit name, category, price, photo,
description, flavours), shop info, hero and category labels.

Saving commits `public/content.json` to this GitHub repo
(`POST /api/admin/save` → GitHub Contents API). Vercel redeploys from the
repo, so edits go live within a minute. **If `GITHUB_TOKEN` is not set the
panel says so plainly and saves nothing — it never fakes a save.**

### Vercel environment variables

| Variable | What it is |
| --- | --- |
| `ADMIN_PASSWORD` | Admin login password (change from `admin123`!) |
| `ADMIN_SECRET` | Long random string signing the admin session cookie |
| `GITHUB_TOKEN` | Fine-grained PAT — **contents: read & write, this repository only** |
| `GITHUB_OWNER` | `skbantu22` |
| `GITHUB_REPO` | `ice-cream-safa` |
| `GITHUB_BRANCH` | `main` |

Create the token at GitHub → Settings → Developer settings → Personal access
tokens → Fine-grained tokens → New token → Repository access: only this repo →
Permissions: Contents → Read and write.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in values (GITHUB_TOKEN optional locally)
npm run dev                  # http://localhost:3000
npm run build                # production build check
```

Locally the admin save needs a real `GITHUB_TOKEN` (it commits to the repo).
Without one it returns a clear 503 message — the site itself works fine.

## Photos

Real shop photos live in `public/photos/` (neon-sign hero, cones, boxes,
cups, waffle bowl) plus two copyright-free photos for Juice (Vecteezy) and
Mini (Pexels). Two supplied photos are deliberately NOT in the repo: a
watermarked Shutterstock juice photo and an Instagram screenshot from a
different shop.
