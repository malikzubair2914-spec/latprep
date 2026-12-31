# LATPrep — Deployment & Infrastructure Guide

One codebase, three services:

```
GitHub  ──────────────►  Netlify      ┐
  (source & version)     (hosting #1)  ├──►  Supabase
                          Cloudflare   ┘     (Postgres · Auth · RLS)
                          (hosting #2)
```

The site is a **fully static Astro build** (`output: 'static'`). There are **no
Astro API routes and no server runtime**. Every dynamic behaviour — auth, quizzes,
admin CRUD, progress — runs in the browser against Supabase, which is
**provider-neutral**. The consequence is important:

> The **same `dist/` artifact** deploys unchanged to **both** Netlify and
> Cloudflare Pages, with **no adapter**, **no serverless functions**, and
> **no platform lock-in**.

---

## 1. Prerequisites

| Tool | Version | Notes |
| --- | --- | --- |
| Node.js | 20 LTS (see `.nvmrc`) | Both hosts build with Node 20. |
| npm | 10+ | `package-lock.json` is committed for reproducible builds. |
| Git | any | Source of truth. |
| Supabase account | free tier | Database + Auth. |
| Netlify account | free tier | Hosting option 1. |
| Cloudflare account | free tier | Hosting option 2. |

---

## 2. Supabase setup (the shared backend)

You configure Supabase **once**; both hosting providers point at the **same
project**.

### 2.1 Create the project
1. [supabase.com](https://supabase.com) → **New project**. Choose a region close
   to your students (e.g. `ap-south-1`).
2. Save the database password somewhere safe (you will not need it for the frontend).
3. Open **Project Settings → API** and copy:
   - **Project URL** → `PUBLIC_SUPABASE_URL`
   - **Publishable key** (`sb_publishable_…`) **or** the legacy **anon** JWT →
     `PUBLIC_SUPABASE_ANON_KEY`

> 🔒 **Never** copy the `service_role` / secret key into the frontend or any
> `PUBLIC_*` variable. Frontend code in this repo only ever uses the publishable
> key; database authorization is enforced by **Row Level Security**, not by the
> hosting provider.

### 2.2 Run the SQL — in this exact order
Open **SQL Editor** and run the three files in [`supabase/`](file:///workspace/supabase)
**in order**:

| # | File | What it does |
| --- | --- | --- |
| 1 | [`schema.sql`](file:///workspace/supabase/schema.sql) | Tables (`profiles`, `subjects`, `questions`, `lessons`, `user_progress`, `attempts`, `attempt_answers`, `enquiries`, …), `gen_random_uuid()` defaults, `is_admin()`, the `handle_new_user()` trigger, and the **secure question-bank functions** (`get_practice_questions`, `check_answer`, `start_attempt`, `submit_attempt`, …). Every function uses `security definer` + `set search_path = ''` with fully-qualified identifiers. |
| 2 | [`rls.sql`](file:///workspace/supabase/rls.sql) | Enables RLS on every table and adds the policies. **`questions` has NO anon/authenticated SELECT policy** — answer keys are only ever released through the secure functions, one question at a time (practice) or after submit (exam). |
| 3 | [`seed.sql`](file:///workspace/supabase/seed.sql) | Subjects, chapters, lessons, the question bank, past papers and mocks. |

### 2.3 Create the first administrator
The trigger `handle_new_user()` creates a `profiles` row for every signup with
`role = 'student'`. Promote your own account after you register:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

Register `you@example.com` through `/register` first so the profile row exists.

### 2.4 Authentication → URL Configuration (do this for BOTH domains)
**Authentication → URL Configuration**:

- **Site URL** — set to the primary production domain, e.g. `https://latprep.pk`.
- **Redirect URLs** — add **every** origin you deploy to (one per line):

```
https://latprep.pk
https://www.latprep.pk
https://latprep.netlify.app
https://latprep.pages.dev
https://<your-deploy-preview-branch>--latprep.netlify.app
http://localhost:4321
```

Why: password-reset links, email-confirmation callbacks and OAuth redirects are
validated against this allow-list. A domain that is **missing** here will have its
sign-in / reset links rejected — so add *both* the Netlify and the Cloudflare
URLs (plus `localhost` for development). The **same** list works for either host
because the frontend uses `window.location.origin`, which is provider-agnostic.

### 2.5 Email templates (optional)
**Authentication → Email Templates** — brand the *Confirm signup* and *Reset
password* emails, and set the redirect target to `{{ .SiteURL }}/…`.

---

## 3. Local development

```bash
git clone <your-repo-url> latprep
cd latprep
npm install
cp .env.example .env      # then fill in the values below
npm run dev               # http://localhost:4321
```

`.env` (local only — never committed):

```dotenv
PUBLIC_SITE_URL="http://localhost:4321"
PUBLIC_SUPABASE_URL="https://<project>.supabase.co"
PUBLIC_SUPABASE_ANON_KEY="sb_publishable_..."
```

**Offline / demo mode:** leave `PUBLIC_SUPABASE_URL` and
`PUBLIC_SUPABASE_ANON_KEY` **blank** and the whole site runs against a built-in
local demo (seeded data + local auth) with no backend required. This is what
makes the project previewable before Supabase is configured, and it is the same
fallback used if the DB is ever unreachable.

Demo logins (offline mode only):
- Admin — `admin@latprep.pk` / `Admin@12345`
- Student — `student@latprep.pk` / `Student@12345`

---

## 4. Environment variables

| Variable | Where it is used | Public? | Netlify | Cloudflare |
| --- | --- | --- | --- | --- |
| `PUBLIC_SITE_URL` | Canonical URLs, sitemap, share cards, auth redirect base | ✅ public | Env var | Env var / var |
| `PUBLIC_SUPABASE_URL` | Supabase client | ✅ public | Env var | Env var |
| `PUBLIC_SUPABASE_ANON_KEY` | Supabase client (publishable key) | ✅ public | Env var | Env var |
| `PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile widget (optional) | ✅ public | Env var | Env var |
| `PUBLIC_BRAND_NAME` / `PUBLIC_BRAND_TAGLINE` | Optional brand overrides | ✅ public | Env var | Env var |

`PUBLIC_*` variables are **intentionally** exposed to the browser — only ever put
public values there. There are **no secret variables** in this project: the
frontend never needs a service key.

### Netlify — set environment variables
Site configuration → **Environment variables** → *Add a variable*. Add them to
the **production**, **deploy preview** and **branch deploy** scopes as needed.
At minimum:
```
PUBLIC_SITE_URL=https://latprep.pk
PUBLIC_SUPABASE_URL=https://<project>.supabase.co
PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
```

### Cloudflare — set environment variables
Workers & Pages → your Pages project → **Settings → Environment variables**.
Add the same keys under **Production** (and **Preview** if you use preview URLs).
For a manual `wrangler` deploy you may instead use a local `.dev.vars` (already
git-ignored) for `wrangler pages dev`.

---

## 5. Deploy — Netlify (hosting option 1)

### Option A — Git integration (recommended)
1. Push the repo to GitHub (see §7).
2. Netlify → **Add new site → Import an existing project → GitHub** → pick the repo.
3. Build settings (also recorded in [`netlify.toml`](file:///workspace/netlify.toml)):
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Node version:** `20`
4. Add the environment variables from §4.
5. Deploy. Every push to the **production branch** (default `main`) rebuilds;
   pull requests get **deploy previews** automatically.

### Option B — CLI
```bash
npm run build
npx netlify-cli deploy --prod --dir=dist
```

Security & cache headers come from [`public/_headers`](file:///workspace/public/_headers)
(picked up by Netlify automatically). Redirects come from
[`public/_redirects`](file:///workspace/public/_redirects). The site is multi-page
static, so **no SPA fallback** is configured (Astro emits its own `/404.html`).

---

## 6. Deploy — Cloudflare (hosting option 2)

Cloudflare serves the **same** static `dist/`. Use **Cloudflare Pages** (not
Workers) — no worker runtime is required.

### Option A — Git integration (recommended)
1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** →
   pick the repo.
2. Build settings:
   - **Framework preset:** Astro (or *None*)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node version:** `20` (set `NODE_VERSION=20` as a build variable)
3. Add the environment variables from §4 under **Production**.
4. Deploy. Push to the production branch to rebuild; preview URLs per branch.

### Option B — Wrangler CLI
```bash
npm run build
npx wrangler pages deploy dist --project-name latprep
```
Config lives in [`wrangler.toml`](file:///workspace/wrangler.toml)
(`pages_build_output_dir = "dist"`). `public/_headers` and `public/_redirects`
are honoured by Pages too — **the same files, both hosts**.

---

## 7. GitHub integration

```bash
git init
git add .
git commit -m "LATPrep: multi-platform hosting + premium legal theme"
git branch -M main
git remote add origin git@github.com:<you>/latprep.git
git push -u origin main
```

### Avoiding duplicate / conflicting deploys
Both Netlify and Cloudflare can be connected to the **same** repo. That is fine —
they are independent hosts — but choose **one** production branch per provider so
you don't run production builds you didn't intend:

- **Netlify:** Site configuration → Build & deploy → Branches → set the
  **production branch** (e.g. `main`).
- **Cloudflare Pages:** Settings → Builds & deployments → **Production branch**
  (e.g. `main`).

Recommended workflow: keep `main` as production for **both**, and let
feature branches produce **preview** deploys only. Nothing in the repo triggers a
deploy on its own — deployment is driven by the host's Git integration — so a
normal `git push` cannot cause an *incompatible* deploy.

### GitHub Actions
**Not required.** Both providers build on their own and the build is a single
`npm run build`. No CI workflow is committed, so there is no risk of Actions and a
host firing duplicate production deploys. Add Actions only if you later want
PR-level `astro check` type-checking.

### Repo hygiene already in place
- [`.gitignore`](file:///workspace/.gitignore) excludes `dist/`, `.astro/`,
  `node_modules/`, `.env*`, `.netlify/`, `.wrangler/`, `.dev.vars`.
- [`package-lock.json`](file:///workspace/package-lock.json) is committed for
  deterministic installs on both hosts.
- `.env.example` ships **placeholders only**, no secrets.

---

## 8. Build & deployment testing

Test the three targets **separately** — a green build for one does not prove the
other, though here the artifact is identical.

```bash
# 1 · Local development build
npm run build && npm run preview

# 2 · Netlify production build (what Netlify runs)
npm run build

# 3 · Cloudflare production build / local Pages runtime
npm run build
npx wrangler pages dev dist          # serves dist/ through the Pages runtime
```

All three consume the **same** command (`npm run build`) and the **same**
`dist/`. `npm run build` must finish at **117 static pages** with
`sitemap-index.xml` generated and exit code `0`.

---

## 9. Compatibility report

### What runs where
| Concern | Runs in | Same on both hosts? |
| --- | --- | --- |
| Page rendering / routing | Build time (static HTML) | ✅ identical |
| Auth (login, register, reset, session) | Browser → Supabase | ✅ identical |
| Quiz / mock / practice logic | Browser (React islands) | ✅ identical |
| Answer-key protection | Supabase DB functions + RLS | ✅ identical |
| Progress & attempts persistence | Browser → Supabase `user_progress` / `attempts` | ✅ identical |
| Server-side scoring integrity | Supabase `submit_attempt()` | ✅ identical |
| Admin CRUD | Browser → Supabase (RLS-gated by `is_admin()`) | ✅ identical |
| Security / cache headers | Static `_headers` file | ✅ identical |
| Redirects | Static `_redirects` file | ✅ identical |
| Law-themed imagery | Remote image URLs (plain strings) | ✅ identical |
| Environment variables | Host dashboard | ✅ equivalent |

### Provider-specific isolation
Nothing in `src/` imports a Netlify or Cloudflare API. The only
provider-aware surfaces are the **config files** and the **imagery/environment
configuration**:

| File | Netlify-only? | Cloudflare-only? | Notes |
| --- | --- | --- | --- |
| `netlify.toml` | ✅ | — | Ignored by Cloudflare |
| `wrangler.toml` | — | ✅ | Ignored by Netlify |
| `public/_headers`, `public/_redirects` | shared | shared | Honoured by both |
| `astro.config.mjs` | shared | shared | Static output, no adapter |

If a future feature genuinely needs server execution, add **one** adapter behind
a conditional (`@astrojs/netlify` **or** `@astrojs/cloudflare`) and keep the
default static path otherwise — the seam is documented at the top of
[`astro.config.mjs`](file:///workspace/astro.config.mjs).

### Features that cannot behave *identically* on both hosts
None for the current architecture. The only theoretical divergences are
**edge-cache warm-up timing** and **preview-URL hostnames**, both cosmetic and
irrelevant after DNS cut-over.

### Final compatibility matrix
| Component | GitHub | Netlify | Cloudflare | Supabase |
| --- | --- | --- | --- | --- |
| Source code | Yes | Yes (builds it) | Yes (builds it) | No |
| Build / deployment | Yes (source) | Yes | Yes | No |
| Static hosting | No | Yes | Yes | No |
| Database | No | Client/API | Client/API | Yes |
| Authentication | No | Client/API | Client/API | Yes |
| Student records (progress/attempts) | No | Client/API | Client/API | Yes |
| Admin authorization | No | Client/API | Client/API | Yes (RLS + `is_admin()`) |
| Answer-key protection | No | No | No | Yes (DB functions) |
| Security headers / redirects | No | Yes (`_headers`/`_redirects`) | Yes (`_headers`/`_redirects`) | No |

---

## 10. Limitations & notes

- **Static by design.** No SSR, no serverless functions. If a requirement appears
  that needs a server, add a single adapter (see §9) rather than splitting the app.
- **Answer keys are never shipped to the browser.** In Supabase mode the question
  payload withholds `correct_index` / `explanation`; they are released only by
  `check_answer()` (practice) or `submit_attempt()` (exam). The offline demo mode
  necessarily bundles keys client-side — that is demo data only.
- **RLS is the security boundary**, not the host. Review policies in
  [`rls.sql`](file:///workspace/supabase/rls.sql) before going live.
- **Supabase Auth URL allow-list is mandatory** for both domains (§2.4).
- **Imagery** is fetched from a remote image endpoint at page load; there is no
  build-time image processing, so no adapter is needed on either host.
- **Custom domain cut-over** (DNS) is host-specific and done in each provider's
  dashboard; the app itself is domain-agnostic (`PUBLIC_SITE_URL`).

---

## 11. Go-live checklist
- [ ] Supabase project created; `schema.sql` → `rls.sql` → `seed.sql` run in order.
- [ ] First admin promoted via `update profiles set role='admin'`.
- [ ] Auth → URL Configuration lists **both** hosts' domains + `localhost`.
- [ ] Env vars set on **both** Netlify and Cloudflare.
- [ ] Netlify build green (117 pages), publish dir `dist`.
- [ ] Cloudflare Pages build green (117 pages), output dir `dist`.
- [ ] `PUBLIC_SITE_URL` set to the real domain on the production deploy of each host.
- [ ] Custom domain + HTTPS attached on each host.
- [ ] `git push` to the production branch triggers the intended deploy on the host you want to ship.
