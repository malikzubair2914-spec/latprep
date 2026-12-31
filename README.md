# LATPrep — Free Law Admission Test (LAT) Preparation Platform

A static **Astro + React + TypeScript + Tailwind** site with **Supabase** as the
backend (Postgres · Auth · Row Level Security). One codebase deploys to **either
Netlify or Cloudflare**, both using the **same** Supabase project.

> Full, detailed instructions live in **[DEPLOYMENT.md](./DEPLOYMENT.md)**.
> This README is the quick "download → go live" guide.

---

## 1. What's in the box

```
latprep/
├─ src/                      # Astro pages, React islands, styles, data layer
│  ├─ pages/                 # ~40 routes (home, learn, practice, mock-exam, admin, …)
│  ├─ components/            # Header, quiz engine, admin shell, UI primitives
│  ├─ lib/                   # auth.ts · api.ts · progress.ts · supabase.ts · store.ts
│  └─ styles/global.css      # design tokens (navy / royal blue / gold / white)
├─ supabase/                 # schema.sql → rls.sql → seed.sql  (run in this order)
├─ public/                   # _headers · _redirects · robots.txt · favicon
├─ netlify.toml              # Netlify build config
├─ wrangler.toml             # Cloudflare Pages config
├─ astro.config.mjs          # static output → identical dist/ for both hosts
├─ .env.example              # copy to .env for local dev (no secrets)
└─ DEPLOYMENT.md             # full deployment + Supabase + compatibility guide
```

There are **no secret keys** in this project. The frontend only ever uses the
public Supabase anon/publishable key; authorization is enforced by **RLS**.

---

## 2. Run it locally (2 minutes)

```bash
npm install
cp .env.example .env      # optional — leave blank to run the offline demo
npm run dev               # http://localhost:4321
```

- **No `.env` / blank Supabase values** → the site runs on a built-in **offline
  demo** (seeded data + demo logins, no backend needed).
- **With Supabase values** → real auth + database.

Demo logins (offline mode only): `admin@latprep.pk / Admin@12345` ·
`student@latprep.pk / Student@12345`

Build & preview a production bundle:
```bash
npm run build     # → dist/  (117 static pages)
npm run preview
```

---

## 3. Go live — the 4 steps

### Step 1 · Push to GitHub
```bash
git init
git add .
git commit -m "LATPrep"
git branch -M main
git remote add origin git@github.com:<you>/latprep.git
git push -u origin main
```

### Step 2 · Create the Supabase backend
1. [supabase.com](https://supabase.com) → **New project**. Copy from
   **Project Settings → API**: the **Project URL** and the **publishable key**
   (or legacy anon JWT).
2. **SQL Editor** → run these files **in order** (paste + Run, one at a time):
   1. [`supabase/schema.sql`](./supabase/schema.sql)
   2. [`supabase/rls.sql`](./supabase/rls.sql)
   3. [`supabase/seed.sql`](./supabase/seed.sql)
3. **Authentication → URL Configuration** — set **Site URL** and add **all**
   your domains to **Redirect URLs**:
   ```
   https://latprep.pk
   https://www.latprep.pk
   https://latprep.netlify.app
   https://latprep.pages.dev
   http://localhost:4321
   ```
4. **Make yourself an admin** (register your account first via `/register`):
   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

### Step 3a · Deploy on Netlify
1. Netlify → **Add new site → Import an existing project → GitHub** → pick the repo.
2. Settings (already in `netlify.toml`): **build** `npm run build`, **publish** `dist`, Node `20`.
3. **Environment variables** → add:
   ```
   PUBLIC_SITE_URL=https://latprep.pk
   PUBLIC_SUPABASE_URL=https://<project>.supabase.co
   PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
   ```
4. Deploy → attach your custom domain.

### Step 3b · Deploy on Cloudflare (Pages)
1. Cloudflare → **Workers & Pages → Create → Pages → Connect to Git** → pick the repo.
2. **Build command** `npm run build`, **output directory** `dist`, Node `20`.
3. **Settings → Environment variables** → add the same three variables.
4. Deploy → attach your custom domain.

> Choose **one production branch** per provider (Settings → Builds/Branches) so a
> push doesn't trigger an unintended production deploy.

### Step 4 · Verify
Open the live URL and test: register → login → logout → password reset →
lesson progress → MCQ practice → mock exam submit → admin panel (student locked,
admin allowed).

---

## 4. Environment variables

| Variable | Purpose | Public |
| --- | --- | --- |
| `PUBLIC_SITE_URL` | Canonical URLs, sitemap, auth redirects | yes |
| `PUBLIC_SUPABASE_URL` | Supabase project URL | yes |
| `PUBLIC_SUPABASE_ANON_KEY` | Publishable/anon key | yes |
| `PUBLIC_TURNSTILE_SITE_KEY` | Optional Cloudflare Turnstile | yes |

Never put the Supabase **service_role** key anywhere in this project.

---

## 5. Useful commands

| Command | Does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run build` | Production build → `dist/` (same artifact for both hosts) |
| `npm run preview` | Preview the built site |
| `npm run check` | Astro/TypeScript check |
| `npm run deploy:netlify` | Build + deploy via Netlify CLI |
| `npm run deploy:cloudflare` | Build + deploy via Wrangler |
| `npm run cf:dev` | Serve `dist/` through the Cloudflare Pages runtime |

---

## 6. Security notes

- Answer keys (`correct_index` / `explanation`) are **never** sent to the browser;
  they are released only by secure DB functions (practice) or after exam submit.
- Exam scores are computed **server-side** (`submit_attempt`) — they cannot be forged.
- Admin access is resolved from the `profiles` table + RLS, not client state.
- Deep dive: see **[DEPLOYMENT.md](./DEPLOYMENT.md)** §9 (compatibility report & matrix).
