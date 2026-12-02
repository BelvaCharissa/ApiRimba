<div align="center">

<img src="public/brand/logo-full.png" alt="ApiRimba" width="260" />

# ApiRimba AI

**See where the fire is heading, before it arrives.**
<br />
<sub>*Lihat ke mana api menjalar, sebelum api sampai.*</sub>

A 12-hour forecast of forest and peatland fire spread, firebreak recommendations, citizen fire reports, and aid pledges to field posts, in one web app.
<br />
<sub>*Prediksi sebaran kebakaran hutan dan lahan gambut 12 jam ke depan, rekomendasi sekat bakar, lapor api oleh warga, dan penyaluran bantuan ke posko.*</sub>

[**Open the app**](https://apirimba-ai.vercel.app) · [Live map](https://apirimba-ai.vercel.app/peta) · [Sample simulation](https://apirimba-ai.vercel.app/peta?scenario=riau&sekat=1) · [Sign in as a demo user](https://apirimba-ai.vercel.app/masuk)

![Next.js 16](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-3ecf8e?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel)
![Tests](https://img.shields.io/badge/tests-73%20passing-4ade80)

<img src="docs/screenshots/beranda.png" alt="ApiRimba home: a 12-hour Riau peatland fire simulation with the village evacuation order" width="100%" />

</div>

> Built for the **IT RUSH 2026** web development competition, theme **AI for Community Empowerment and Coastal and Tropical Forest Sustainability**. Supports **UN SDG 11, 13 and 15**.
> The output is a simulated forecast for decision support. It does not replace judgement on the ground.

---

## Contents

- [Why ApiRimba](#why-apirimba)
- [Fit with the theme](#fit-with-the-theme)
- [Screens](#screens)
- [Features](#features)
- [Accounts and demo accounts](#accounts-and-demo-accounts)
- [Architecture](#architecture)
- [Routing](#routing)
- [Database](#database)
- [Security](#security)
- [The role of AI](#the-role-of-ai)
- [Running locally](#running-locally)
- [Deploying (free tier)](#deploying-free-tier)
- [Model and limitations](#model-and-limitations)
- [Project structure](#project-structure)
- [Use of AI coding assistants, templates and assets](#use-of-ai-coding-assistants-templates-and-assets)

## Why ApiRimba

A satellite hotspot only tells you where a fire is **now**. Fire crews, village heads and residents need an answer for the next few hours:

- **Where will the fire spread?** A small shift in wind can turn a fire toward a village within hours.
- **Which village is hit first, and when?** The evacuation order depends on the fire's arrival time.
- **Where is a firebreak most effective?** Until now, locations were chosen from experience and could not be tested first. In dry peat, fire can even creep underneath a shallow break.

ApiRimba answers all three from open data, then connects residents, field posts and donors in one flow.
<br />
<sub>*ApiRimba menjawab ketiganya dari data terbuka, lalu menghubungkan warga, posko, dan donatur dalam satu alur.*</sub>

## Fit with the theme

| Theme element | How ApiRimba delivers it |
| --- | --- |
| **Tropical forest** | Fire-spread simulation across tropical forest and peatland in Riau, Central Kalimantan and South Sumatra, and at any hotspot in Indonesia. Each run estimates the **CO₂ potentially released** and **how many tonnes a firebreak prevents** (default IPCC emission factors). |
| **Coastal** | Most peat in these three provinces sits on the **coastal lowlands**, near fishing villages, estuaries and ports. Smoke from one fire can close a port and keep boats ashore. |
| **Community empowerment** | Residents **report fires with a photo, no account needed**. Every village gets a **fire arrival time and level** (Safe, Watch, Alert, Danger). Donors **pledge aid and track it** until it is distributed. Posts verify citizen reports on an officer dashboard. |
| **AI** | Gemini writes the briefing and action priorities, checks citizen report photos, and answers questions as an assistant. Firebreaks are chosen by a simulation-based Monte Carlo search. See [The role of AI](#the-role-of-ai). |
| **SDGs** | 11 Sustainable communities · 13 Climate action · 15 Life on land |

<img src="docs/screenshots/beranda-tema.png" alt="Theme section on the home page: coastal peat, tropical forest carbon, residents on the front line, and the role of AI" width="100%" />

## Screens

### National hotspot map

Every NASA FIRMS hotspot in Indonesia (last 24 to 72 hours), grouped into incidents and ranked by priority. Click a point to see wind, air quality, the nearest water sources and emergency services, then run a simulation at that location.

<img src="docs/screenshots/peta.png" alt="National hotspot map with a province ranking" width="100%" />

### 12-hour simulation and firebreaks

A fire-spread map in 15-minute steps, arrival time for each village, three firebreak recommendations with end-point coordinates, and the CO₂ that can be prevented.

<img src="docs/screenshots/simulasi.png" alt="Fire-spread simulation with Firebreak A applied, an impact panel and CO2 potential" width="100%" />

### Print-ready report for field posts

<img src="docs/screenshots/laporan.png" alt="Print-ready forecast report with a summary, a firebreak comparison table and a CO2 estimate" width="100%" />

### Report a fire, give help, and sign in

| Report a fire | Give help |
| --- | --- |
| <img src="docs/screenshots/lapor.png" alt="Report-a-fire page with a photo" /> | <img src="docs/screenshots/bantu.png" alt="Give-help page for field posts" /> |

| Sign in and demo accounts | How it works |
| --- | --- |
| <img src="docs/screenshots/masuk.png" alt="Sign-in page with demo account buttons" /> | <img src="docs/screenshots/cara-kerja.png" alt="How-it-works page" /> |

### On mobile

<p>
  <img src="docs/screenshots/beranda-mobile.png" alt="Home on a phone" width="270" />
  &nbsp;
  <img src="docs/screenshots/simulasi-mobile.png" alt="Simulation on a phone" width="270" />
</p>

## Features

| Feature | Details |
| --- | --- |
| National hotspot map | Live NASA FIRMS, grouped into incidents with a 0-100 priority score. Fixed heat sources (flares, smelters) can be hidden. |
| 12-hour spread simulation | 64 x 64 cell grid (250 m), 15-minute steps, 12 Monte Carlo runs in a Web Worker. Runs on a sample scenario or on a 16 x 16 km area around a real hotspot. |
| Live weather and 12-hour forecast | Wind, temperature, humidity and rain from Open-Meteo at the simulation site, refreshed every 30 minutes. Hourly forecast for the next 12 hours, automatic warnings when wind will turn or strengthen or rain is coming, and a button to simulate the forecast wind. Speed, direction and dryness can still be set by hand. |
| Smoke forecast (PM2.5) | Smoke from the burning area, carried by the wind each hour and trapped in a shallow layer at night. Shown as a map layer with the Indonesian air quality (ISPU) colour scale, plus a list of nearby villages and cities: when smoke arrives, when it turns unhealthy, and the peak. |
| Firebreak recommendations | Tests hundreds of candidate break lines by re-simulation, then picks the three best by reduction in burned area and enough time to build them. |
| CO₂ emission potential | By land type with default IPCC factors, plus the CO₂ a firebreak prevents. |
| Village arrival time | Safe, Watch, Alert and Danger levels and the evacuation order. |
| WhatsApp alerts to villages (mockup) | Villages threatened by fire or smoke within 12 hours are selected and levelled automatically. The message (arrival time in local time, what to do, emergency numbers, a map link) is composed and previewed in a WhatsApp view. It is a mockup: no message is actually sent. |
| Response plan and AI briefing | Crew and asset placement, then Gemini writes action priorities for the command post. |
| Report a fire | A photo is required, stamped with date and location, checked by AI, and matched against satellite hotspots and the photo's GPS. With no signal, the report (and photo) is stored on the device and sent automatically when back online. Each report gets a code (`RP-xxxxxxxx`) that anyone can look up. |
| Give help | Aid pledges (masks, water, food, first aid, equipment, tents) with a tracking code until distributed. No money changes hands. Sample codes can be tried with one click. |
| Officer dashboard | Verify citizen reports and update aid status. |
| Accounts | Sign up, sign in, forgot password, and an account page with your own reports, pledges and simulations. |
| Light and dark mode | Light by default, with a toggle in the header. The choice is remembered, and the maps switch with it. |
| Guided tour | Each main page opens a short step-by-step guide automatically the first time, and it can be skipped at any time or reopened from the Guide button. |
| Offline mode (PWA) | Installable on a phone home screen. Pages and data you have opened, including satellite imagery and elevation around the simulation area, keep working without signal. The simulation runs on the device with fallback data. A "Saved for offline" badge appears once a page is ready. |
| Two languages | English and Indonesian, plus an AI assistant and emergency buttons (112, 113, 119) on every page. |

## Accounts and demo accounts

| Role | What they can do |
| --- | --- |
| Guest | The home page and its sample simulation. Other pages need sign-in; the **Try the map** button signs in with a demo account straight away. |
| Citizen | Map, simulation, report a fire, give help, how it works, and an **Account** page with their own reports, pledges and simulations. |
| Officer | The `/petugas` dashboard: verify citizen reports and change aid delivery status. |
| Admin | Like an officer, plus **Manage accounts** to grant or revoke the officer role. |
| Demo verifier | The officer dashboard: can verify reports and update aid status. Citizen names are shortened and contacts are always hidden. |
| Demo admin | The admin page with real account emails masked; can only change the role of demo citizen accounts. |

**For judges:** press **Try the map now** on the home page (or open [`/coba`](https://apirimba-ai.vercel.app/coba)). The app signs in with a demo account and opens the map, with no registration. To try another role, open [`/masuk`](https://apirimba-ai.vercel.app/masuk) and pick **Citizen**, **Verifier** or **Admin** at the top. Demo credentials are stored on the server and never sent to the browser.

In an emergency, call 112 or 113 first; these numbers appear on every page without signing in.

## Architecture

Frontend, backend and database are separated by layer, but the frontend and backend live in one Next.js project so a single free Vercel deploy is enough.

```mermaid
flowchart LR
  subgraph Browser
    UI[React pages<br/>MapLibre + Tailwind]
    W[Web Worker<br/>simulation engine]
  end
  subgraph Vercel["Vercel (free)"]
    P[proxy.ts<br/>session + protected pages]
    API[Route handlers /api/*<br/>Zod validation + rate limit]
  end
  subgraph Supabase["Supabase (free)"]
    AUTH[Auth<br/>email + password]
    DB[(Postgres + PostGIS<br/>RLS + RPC functions)]
    ST[Storage<br/>report photos]
  end
  EXT[NASA FIRMS · Open-Meteo<br/>OpenStreetMap · Gemini]

  UI <--> W
  UI --> P --> API
  API --> AUTH
  API --> DB
  API --> ST
  API --> EXT
```

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, strict TypeScript, Tailwind CSS 4, MapLibre GL JS 6, Zustand, Recharts |
| Simulation | Pure TypeScript in a Web Worker (Comlink), no DOM; Gaussian puff smoke model in `src/lib/sim/smoke.ts` |
| Offline | Service worker (`public/sw.js`), PWA manifest, report queue in IndexedDB |
| Backend | Next.js route handlers on Vercel Functions, `src/proxy.ts`, Zod validation |
| Database | Supabase Postgres + PostGIS, Row Level Security, `security definer` RPC functions |
| Auth | Supabase Auth (email + password) through `@supabase/ssr`, session in a cookie |
| AI | Google Gemini (briefing, photo check, assistant) |
| Data | NASA FIRMS, Open-Meteo, OpenStreetMap (Overpass and Nominatim), Esri imagery |
| Testing | Vitest |

## Routing

### Pages

| Route | Access | Content |
| --- | --- | --- |
| `/` | Public | Home, sample simulation, theme, how to use |
| `/coba` | Public | Signs in automatically with the demo account, then opens the map (judges' entry point) |
| `/peta` | Sign-in required | National hotspot map |
| `/peta?lokasi=lat,lon` | Sign-in required | Simulation at a real hotspot |
| `/peta?scenario=riau&sekat=1` | Sign-in required | Sample scenario simulation with Firebreak A |
| `/report/[id]` | Sign-in required | Print-ready simulation report |
| `/lapor` | Sign-in required | Report a fire with a photo (can be saved while offline), and check a report by code |
| `/bantu` | Sign-in required | Post needs, aid pledges, track a code |
| `/cara-kerja` | Sign-in required | Model, data and limitations |
| `/offline` | Public | Fallback page when offline for pages that are not cached yet |
| `/masuk`, `/daftar` | Public | Sign in (including demo accounts) and sign up |
| `/lupa-sandi`, `/atur-sandi` | Public | Reset a password by email |
| `/auth/callback` | Public | Destination of email confirmation links |
| `/akun` | Sign-in required | Profile, own reports, pledges and simulations; manage accounts (admin) |
| `/petugas` | Sign-in required, officer/admin/demo role | Verification dashboard |
| `/admin` | Sign-in required, admin/demo admin role | Manage accounts and roles |

### API

| Route | Method | Access | Purpose |
| --- | --- | --- | --- |
| `/api/pantau/hotspots`, `/api/pantau/cuaca` | GET | Public | National hotspots and weather |
| `/api/hotspots`, `/api/weather` | GET | Public | Hotspots and weather for a simulation area, including the 12-hour hourly forecast |
| `/api/area/provinsi`, `/api/area/desa`, `/api/area/landcover` | GET | Public | Region boundaries, villages, land cover |
| `/api/bantuan` | GET | Public | Nearest water sources and emergency services |
| `/api/simulations`, `/api/simulations/[id]` | POST, GET | Public, rate limited | Save and open a simulation report |
| `/api/briefing` | POST | Public, rate limited | AI briefing |
| `/api/chat` | POST | Public, rate limited | AI assistant |
| `/api/lapor` | GET, POST | Public, rate limited | List public reports, submit a report |
| `/api/bantu`, `/api/bantu/lacak` | GET, POST | Public, rate limited | Post needs, aid pledges, tracking |
| `/api/auth/me` | GET | Public | Current account status |
| `/api/auth/demo` | POST | Public, rate limited | Sign in as a demo account |
| `/api/auth/signout` | POST | Signed in | Sign out |
| `/api/petugas` | GET, POST | Officer/admin (demo: GET only) | Dashboard data, verification, aid status |
| `/api/admin/users` | GET, POST | Admin | List accounts, change roles |
| `/api/health` | GET | Public | Health check; called by a daily cron |

## Database

Migrations live in [`supabase/migrations/`](supabase/migrations) and run in order.

| Migration | Content |
| --- | --- |
| `0001_init` | Scenarios, peat zones, villages, hotspots, weather, simulations, firebreak recommendations, village risks, alerts |
| `0002_rls` | RLS on every table; reference data is read-only |
| `0003_rpc` | `save_simulation` and `get_simulation` |
| `0004_reports_aid` | Citizen reports, aid pledges, photo bucket |
| `0005_review_tracking` | AI check results, officer verification, aid tracking (`AR-xxxxxx` codes) |
| `0006_duplicate_and_notifications` | Reject duplicate photos at the same place within 24 hours |
| `0007_auth_roles` | `profiles` table and roles, data ownership (`user_id`), `staff_*` and `admin_*` functions, the `rate_hit` rate limiter, retiring the old officer PIN |
| `0008_revoke_anon` | Revokes default `anon` access to staff, admin and profile functions |
| `0009_demo_roles` | Demo verifier and demo admin roles that do not expose private citizen data |

## Security

- **Row Level Security on every table.** Clients cannot write to tables directly; every write goes through RPC functions that validate the input. Users can only read their own reports, pledges and simulations (`user_id = auth.uid()`).
- **Roles are checked twice**, in the route handler and inside the database function. A user cannot change their own role; only an admin can, and an admin cannot change their own role or a demo account.
- **Session in a cookie** (`@supabase/ssr`), refreshed in `src/proxy.ts`. Identity on the server is always verified against Supabase Auth (`getUser`), never just read from the cookie.
- **Secrets stay on the server:** `GEMINI_API_KEY`, `FIRMS_MAP_KEY`, `DEMO_PASSWORD`, `RATE_LIMIT_SALT`. Only the Supabase URL and publishable key are public, and both are restricted by RLS. There is no service role key in the app.
- **Per-IP rate limiting** for report, aid, chat, briefing, simulation and demo sign-in. IPs are stored as salted hashes.
- **Input validation** with Zod. Photos are checked from their leading bytes (not the file name), limited to 8 MB, watermarked, and rejected if the same photo is reported again at the same place.
- **Privacy:** the public report list contains no contacts, and reporter names are initials only. Demo accounts never see citizen contacts.
- **Open-redirect protection** on the `?next=` parameter (`src/lib/safe-next.ts`, tested).
- **Security headers:** CSP `frame-ancestors 'none'`, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
- **Sign-in error messages** do not reveal whether an email is registered.

## The role of AI

We separate clearly what AI does from what the model computes, so results can be trusted and checked.

| Part | How it works |
| --- | --- |
| **Firebreak recommendation** | Simulation-based search: candidate break lines are generated perpendicular to the spread direction (varying offset, rotation, length and shift), candidates that cannot be built before the fire arrives are dropped, the rest are evaluated by re-simulation, and the three best, well-separated ones are chosen. |
| **Briefing (Gemini)** | The simulation summary (wind, area, villages, breaks) becomes a situation briefing and action priorities for the post. If Gemini is unavailable, a rule-based fallback briefing is used. |
| **Report photo check (Gemini)** | A citizen photo is checked for fire, smoke or burnt land. A photo that clearly is not a fire is rejected; the rest are matched against satellite hotspots and the photo's GPS, then reviewed by an officer. |
| **Assistant (Gemini)** | Answers residents' questions in plain language, with emergency numbers. |
| **Fire spread** | **Not** AI: a physics-and-probability model (cellular automata + Monte Carlo) with open assumptions. See [Model and limitations](#model-and-limitations). |

## Running locally

Requirements: Node.js 20 or newer, and a Supabase project (the free plan is enough).

```bash
npm install
cp .env.local.example .env.local   # fill in the variables below
npm run dev                         # http://localhost:3000
```

| Command | Purpose |
| --- | --- |
| `npm test` | 73 unit tests (simulation engine, firebreaks, emissions, smoke, weather, village alerts, auth) |
| `npm run lint` | ESLint |
| `npm run build && npm start` | Build and run the production version (offline mode only works here, not in `npm run dev`) |
| `npm run build:data` | Regenerate scenario data and `supabase/seed.sql` |

### Environment variables

| Variable | Side | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Publishable key (restricted by RLS) |
| `GEMINI_API_KEY` | Server | Google AI Studio key (optional, there is a fallback) |
| `GEMINI_MODEL` | Server | Defaults to `gemini-flash-lite-latest` |
| `FIRMS_MAP_KEY` | Server | NASA FIRMS MAP_KEY (optional, fallback data exists) |
| `DEMO_EMAIL`, `DEMO_PASSWORD` | Server | Demo verifier account |
| `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD` | Server | Demo admin account (optional) |
| `RATE_LIMIT_SALT` | Server | Random string for IP hashing |
| `NEXT_PUBLIC_MAP_STYLE_DARK` / `_LIGHT` | Public | Base map style (optional) |

### Setting up Supabase

1. Run migrations `0001` to `0009`, then `seed.sql`, from the SQL Editor or the Supabase CLI.
2. Create the demo account: register the email in `DEMO_EMAIL` with the password in `DEMO_PASSWORD`, then give it the demo role:
   ```sql
   update profiles set role = 'demo' where id = (select id from auth.users where email = 'demo@apirimba.app');
   ```
3. Make your own account an admin after signing up:
   ```sql
   update profiles set role = 'admin' where id = (select id from auth.users where email = '<your-email>');
   ```
4. Under **Authentication**:
   - **URL Configuration:** set Site URL to your domain, then add `https://<domain>/auth/callback` to Redirect URLs.
   - **Providers, Email:** the built-in Supabase email service only sends to project team members. Turn off **Confirm email**, or set up your own SMTP (for example Resend, free).

## Deploying (free tier)

| Service | Plan | Notes |
| --- | --- | --- |
| Vercel | Hobby | Frontend and backend in one project. Daily cron to `/api/health` (`vercel.json`). |
| Supabase | Free | 500 MB database, 1 GB storage, 50,000 monthly active auth users. Free projects pause after 7 days of inactivity; the daily cron prevents that. |

```bash
vercel env add DEMO_PASSWORD production --sensitive   # repeat for each server variable
vercel deploy --prod
```

## Model and limitations

- The probability that fire spreads to a neighbouring cell per step is `p = min(0.95; p0 x f_fuel x f_wind x f_slope x f_dryness x f_distance)` with `f_wind = e^(c1 V) x e^(c2 V (cos φ - 1))`, inspired by Alexandridis et al. (2008).
- The simulation is computed as a delay time along each cell-to-cell path, with per-path seeded randomness, so two simulations with the same seed can be compared fairly (a firebreak's effect is not hidden by noise).
- Dry peat burns longer (smouldering phase) and can get past a surface break.
- Parameters (`src/lib/sim/params.ts`) were tuned visually and are **not yet calibrated** against historical fire data. Arrival times are rough estimates.
- For fire spread, wind is treated as uniform over the 12 hours; the hourly forecast is used for wind-change warnings and for the smoke model. Fire outside the 16 x 16 km box is not computed.
- **Smoke (PM2.5)** uses a Gaussian puff model: fuel burned x PM2.5 emission factor (peat 17.3 g/kg, Stockwell et al. 2016; forest 9.1 and shrub 7.2 g/kg, Akagi et al. 2011), carried by the wind each hour, spreading with distance, and mixed into a lower layer at night. Smoke from other fires and urban pollution are not included; the numbers are orders of magnitude, not an official air quality forecast.
- **WhatsApp alerts** are still a mockup: messages are composed and previewed but not sent. Their shape already follows the WhatsApp Business template rules, so they can be connected to the official API.
- Land cover, peat, rivers and villages in the three sample scenarios are illustrative; village names are fictional. Live areas are built from imagery and OpenStreetMap, with peat estimated.
- **CO₂ emissions** = burned area per land type x default IPCC factor: peat 600 t CO₂/ha (IPCC 2013 Wetlands Supplement), primary forest 133, secondary forest and plantation 67, shrub 43, open land 10 t CO₂/ha (IPCC 2006). CO₂ only; methane is not counted. This is the potential if peat smoulders to depletion, which usually takes days; the numbers are orders of magnitude, not an official inventory.
- **Sample data is labelled.** The sample tracking and report codes (`AR-DEC0DE`, `AR-5AFE00`, `RP-5A3F0001`) exist only so the "enter a code, see the result" flow can be tried. They are not real people.
- No user testing has been carried out yet.

## Project structure

```text
src/
  app/                pages and /api/* route handlers
  components/         auth, map, pantau, simulator, response, report, lapor, bantu, petugas, ui
  lib/sim/            pure TypeScript simulation engine (engine, firebreak, risk, carbon, smoke)
  lib/alerts.ts       village alert levels and WhatsApp message text (mockup)
  lib/offline/        offline report queue (IndexedDB)
  lib/supabase/       Supabase clients for the server (with session) and the browser
  lib/data/           NASA FIRMS, Open-Meteo, fallback data
  proxy.ts            session refresher and protected-page guard
  workers/            simulation Web Worker
public/sw.js          offline-mode service worker
supabase/migrations/  schema, RLS, RPC, auth and roles
tests/unit/           Vitest tests
docs/                 design documents and screenshots/
```

## Use of AI coding assistants, templates and assets

As required by the IT RUSH 2026 rules:

- **AI coding assistant:** developed with help from **Claude Code (Anthropic)** for writing code, tests and documentation, under the developer's direction and review.
- **Template:** starter scaffold from `create-next-app`.
- **Open-source libraries:** Next.js, React, Tailwind CSS, MapLibre GL JS, Zustand, Comlink, Zod, Supabase JS and SSR, Turf.js, date-fns, Recharts, qrcode, Vitest.
- **Services and data:** NASA FIRMS, Open-Meteo, OpenStreetMap contributors, Esri World Imagery, CARTO basemaps, Google Gemini API, Supabase, Vercel. Emission factors from the IPCC 2006 Guidelines and the IPCC 2013 Wetlands Supplement.
- **Visual assets:** logo and illustrations made by the developer.
