# DocConnect — Developer & AI Agent Handover

> **Read this file first, then `MUST_READ.md`.** Together they are the whole
> contract for working on this repository. Everything below is verified against
> the code on branch `feat/connected-care`.

---

## 1. What this is

**DocConnect** connects patients, doctors and hospitals in Bangladesh. The
patient side (`/care`, teal) works like a ride app: a map of who is free, book,
follow the queue. The professional side (`/app`, `/hospital`) is a
network for doctors and hospitals, built around:

- **BMDC credential verification** (doctors) and trade/DGHS licence (hospitals)
- A **live availability signal** — a doctor marks themselves Open to
  Opportunities / Open to Locum / Currently Employed, and only verified
  hospitals can search on it
- A **hospital → doctor hiring pipeline**, plus a **Locum Board** for filling
  single shifts at short notice

The product concept, user roles and the five build phases are in
[`docconnect_plan.md`](./docconnect_plan.md).

**Design references** are the seven `ChatGPT Image Aug 23, 2026*.png` files at
the repo root. The client refers to screens by number from these:

| Image | Contents |
|---|---|
| `02_09_43`, `02_13_51`, `02_18_45` | Doctor app screens |
| `02_24_03` | Numbered auth / registration flow map |
| `02_27_18`, `02_54_09` | Hospital Panel |
| `02_38_17` | Post & job management + applications flow |

---

## 2. Current state

Two kinds of data live side by side:

- **Care data** (visits, queue, messages, referrals, beds, safety alerts,
  reviews) and clinic data (chambers, staff, patient files, prescriptions, lab,
  pharmacy, bills, wards, ambulances) are shared between all sides. Every rule is
  in `src/lib/careEngine.ts` and `src/lib/clinicEngine.ts`; what each person may
  see is decided in `src/lib/clinicView.ts`, never in a screen. The server in `server/` runs it for real accounts. When
  no server answers, as on a static host, `src/lib/careClient.ts` runs the same
  engine in the browser with sample data.
- **Career data** (jobs, locum, pay, renewals, posts) is still per browser,
  under `docconnect.state.v1`. Shape and guards: `src/context/appState.ts`;
  hooks: `src/context/selectors.ts`.

**Every doctor, patient, bed count, review and clinic workspace is invented.**
The public directory is the exception: it lists real places.

| File in `public/data` | What | Source |
|---|---|---|
| `hospitals.json` | 1,694 real hospitals in all 64 districts, 354 in Dhaka district | OpenStreetMap (ODbL), GOV.UK list of medical facilities (OGL v3) |
| `pharmacies.json` | 1,561 real pharmacies | OpenStreetMap (ODbL) |
| `districts.json` | District borders | geoBoundaries, BBS/OCHA (CC BY 3.0 IGO) |

Only 75 hospitals and 71 pharmacies have a published number. **Never invent a
number.** Places without one say so and offer directions. Keep the credits in the
landing footer: the licences require them. Real places never get invented
doctors, beds or reviews.

Never write messages or patient details to localStorage; `careClient.ts` leaves
them out on purpose, and `public/sw.js` never stores an API answer.

| Phase | Status |
|---|---|
| **1 — Auth & onboarding** | Built. 14 screens. |
| **2 — Doctor app** | Built. 28 routes under `/app/*`. |
| **3 — Hospital panel** | Built. 28 routes under `/hospital/*`. |
| **4 — Backend / API** | Care side built: accounts, sessions, live updates. Career side not started. |
| **5 — Patient side** | Built. `/care/*`, English and Bangla, light and dark. |
| **6 — Clinics (SaaS)** | Built. One workspace at `/desk`, `/hospital/clinic` and `/app/clinic`. |

**Demo shortcuts (intentional, replace when a backend exists):**

- Phone `1712345678` is the only number treated as an existing account
- The OTP is always `1234`
- `DEMO=1` (set by `npm start`) lets anyone in as the sample doctor or hospital.
  **Never set it on a server with real people.**
- Any sample staff name from `/desk/start` opens with any password of 8 or more
  characters
- Choosing "I am a Hospital / Clinic" at signup routes you to `/hospital`;
  "I am a Doctor" routes to `/app`

---

## 3. Stack and structure

Vite 8 · React 19 · react-router-dom 7 · lucide-react · oxlint. No CSS
framework, no state library, no chart library — all deliberate.

```
docconnect-app/
├─ index.html
├─ vite.config.js          # no `base` — see §7 on deploy targets
├─ vercel.json             # SPA rewrite; /assets/ excluded
├─ src/
│  ├─ main.tsx             # BrowserRouter, basename = import.meta.env.BASE_URL
│  ├─ App.tsx              # / · /auth/* · /app/* · /hospital/*
│  ├─ index.css            # design tokens + the app shell (§5)
│  ├─ data/                # ALL fixtures live here — never inline mock data
│  │  ├─ doctorData.ts     # doctors, jobs, posts, applications, chat
│  │  ├─ hospitalData.ts   # hospital jobs, applicants, interviews, analytics
│  │  ├─ spotlightData.ts  # story rail, quick tiles, shared imagery (IMG)
│  │  └─ feedData.ts       # comments
│  ├─ components/
│  │  ├─ *.tsx             # auth-flow components
│  │  ├─ doctor/           # Primitives, Sheet, PostCard, StoryViewer, TabBar…
│  │  └─ hospital/         # HospitalTabBar, HospitalBits (charts, pipeline)
│  ├─ pages/
│  │  ├─ Welcome.tsx, LoginFlow.tsx
│  │  ├─ auth/             # 12 screens + Auth.css
│  │  ├─ doctor/           # DoctorApp.tsx + 25 screens + Doctor.css
│  │  └─ hospital/         # HospitalApp.tsx + 27 screens + Hospital.css
│  └─ utils/password.ts
```

**`components/doctor/Primitives.tsx` is the shared vocabulary for both apps** —
`Avatar`, `Verified`, `StatusPill`, `StatusDot`, `Tag`, `TopBar`, `SearchField`,
`FilterChips`, `SectionHeader`, `EmptyState`. The hospital panel imports from
it. Do not fork these.

---

## 4. Commands

```bash
cd docconnect-app
npm install

npm start         # build, then app + API on http://127.0.0.1:5300 (Node 24+)
npm run serve     # the same without building
npm run dev       # Vite with hot reload; proxies /api to port 5300 if it is up
npm test          # server and rule tests
npm run lint      # oxlint — must be clean before committing
npm run build     # production build — must succeed before committing
npm run preview   # serve the built output
```

Server settings are environment variables: `PORT`, `HOST`, `DATABASE` (path of
the SQLite file, default `server/data/docconnect.db`), `DEMO`, `SECURE_COOKIES=1`
behind HTTPS. Login limits count by IP address, so a reverse proxy needs
its own limit.

Patients sign up themselves. A doctor or hospital account is opened by hand,
after someone has looked the number up in the BMDC register, which has a captcha
and no public API:

```bash
node server/addUser.ts doctor <id from careData.ts> <01XXXXXXXXX>
```

The platform admin is opened the same way. The command prints a one-time password;
sign in with it at `/admin`:

```bash
node server/addUser.ts super owner <01XXXXXXXXX>
```

A clinic, hospital, pharmacy or ambulance service opens itself at
`/desk/start?new=1` with its licence or BMDC number. It works at once, but patients
only find it after an admin has looked the number up and pressed Approve at
`/admin/tenants`. Its admin adds staff under People; each gets a name such as
`aditya@popularhospital.com` and a first password shown once.

Files the server imports run in Node without a build: use `.ts` in import paths,
`import type`, and no enums.

---

## 5. Architecture rules — do not break these

These were each fixed after a real bug. Re-introducing them re-introduces the bug.

### 5.1 The app shell — one screen, one scroller

- `body` and `.app-container` are **fixed height in `dvh`, never `vh`**.
  `100vh` exceeds the visible area on mobile and pushes content off-screen.
- `/`, `/auth`, `/app` and `/hospital` fill the window (`.app-container--wide`).
  Only `/verify/:bmdc` and the 404 page stay a small card.
- `components/shared/AppShell.tsx` + `Workspace.css` own the layout steps:
  under 768px bottom tabs; 768px icon rail and centred dialogs; 1024px labelled
  sidebar and split inbox. `useHasSidebar` / `useIsDesktop` match them in code.
- A list or grid screen adds `screen--wide`; everything else keeps a readable
  centred measure through `--gutter`.
- Each screen has **exactly one scroll region** — `.scroll-y` (doctor auth) or
  `.screen` (both apps): `flex: 1 1 auto; min-height: 0; overflow-y: auto`.
  **The `min-height: 0` is load-bearing** — without it a flex child refuses to
  shrink below its content and overflow gets clipped with no way to reach it.
- Never nest a second scroller inside one. Bars that must stay reachable use
  `position: sticky` **inside** that single scroller.

### 5.2 The `--gutter` token

`.screen-pad` and every edge-bleeding rail (`.hscroll`, `.filter-row`,
`.composer-bar`) derive their horizontal spacing from `--gutter`, which the
compression tiers change (16px → 13px → 11px). **Never hard-code 16px** — the
rail and the cards will drift apart.

Rails use `scroll-snap-type: x proximity` with `scroll-padding-inline`.
`mandatory` snapping force-scrolls a rail past its own left padding on load and
pins the first card to the screen edge.

### 5.3 One bottom bar per screen

A screen that pins its own bar to the bottom edge — a chat composer, a wizard
footer, or an action bar like Connect / Follow / Apply — **must not also render
the tab bar**. Two fixed rows at once is the bug.

Both apps hold a list of **anchored regexes** (`OWN_BOTTOM_BAR` in
`DoctorApp.tsx` and `HospitalApp.tsx`). Anchored, because a substring match
cannot tell `/app/jobs` from `/app/jobs/j1`, or `/hospital/jobs/:id` from
`/hospital/jobs/:id/pipeline`. When you add a screen with its own bottom bar,
add its pattern.

### 5.4 Route transitions are mandatory

`AppShell` wraps the routes in `<main className="route-view" key={pathname}>`. The
key forces a remount on every navigation so the entrance animation replays —
forward, back and tab switches alike. Sections and cards stagger behind it in
reading order. On a phone, going deeper slides in from the right and going back
from the left; wider screens only fade. `prefers-reduced-motion` disables it.

**Never remove the `key`.** Without it the content swaps instantly and the page
reads as broken.

### 5.4b One set of colours

Teal (`--primary-color`) is for actions everywhere. Orange (`--brand`) is only the
logo, the compose button and the landing numbers. `src/styles/Modern.css` loads
last and sets the shared surfaces, radii and tab bar.

### 5.5 CSS gotchas that have bitten us

- **Shared app styles load from one file, `src/styles/app.css`, in a fixed
  order.** Do not import those sheets from a component: the build may then load
  them in another order and the sidebar lands on top of the page. Because they
  are all loaded together, a class name must be unique across them.

- **A `<span>` child of a block parent stays inline**, so `overflow` and
  `text-overflow` do not apply and stacked labels run together on one line. If
  a span is meant to be a line, give it `display: block`.
- **Modifier classes must outrank shorthand.** `.form-input` sets a `padding`
  shorthand; `.has-icon-left` is the same specificity, so the winner depended
  on CSS bundle order. Write these qualified: `.form-input.has-icon-left`.
- **`overflow: hidden` clips at the padding box.** A child image will cover the
  padding you meant to show as a ring. Give it its own inset clipping box.
- **An `<img>` `height` attribute beats `aspect-ratio`.** Set both `width` and
  `height` in CSS, or the box stretches.

---

## 6. Conventions

Read `MUST_READ.md` — it is binding. Summary:

- **Zero duplication.** Anything used more than twice becomes a component in
  `components/`. Both apps share `components/doctor/Primitives.tsx`.
- **No fixtures outside `src/data/`.** One module per domain.
- **No new dependencies** unless a native approach genuinely cannot do it. The
  analytics chart is hand-built SVG for this reason.
- **Cleanup before finishing** — no unused imports, dead code, `console.log`,
  or commented-out blocks. `npm run lint` must be clean.
- **Components stay small.** Past ~200 lines, split it.
- **Three layouts, phone first.** Check 390px, 820px and 1440px (§5.1).
- **Touch targets ≥ 44px.** Inline text links inside a sentence are the one
  exemption.
- **Conventional commits** — `feat:`, `fix:`, `style:`, `chore:`, `docs:`.
  Small and atomic. Say what was wrong, not just what changed.

### Verify before you claim it works

The standing check in this project is a real browser, not a glance. Every route
is loaded at **320px and 390px** and asserted for: mounted, no page scroll, no
horizontal scroll, no shell overflow, exactly one bottom bar, no console errors.

```bash
npx playwright@latest install chromium   # once
```

Then drive `npm run preview` (or the live URL) with a Playwright script. This
is how every layout bug in §5 was found — measuring, not eyeballing.

---

## 7. Deployment

### Live: <https://docconnect-app.vercel.app>

```bash
cd docconnect-app
npx vercel@latest --prod --yes
```

The directory is already linked via `.vercel/project.json` to Vercel project
`docconnect-app` under team `workteammeebostudio-9642s-projects`. **The project
is not Git-connected** — pushing to GitHub does *not* auto-deploy. You must run
the command.

The live site has no server: `server/` needs a disk for its SQLite file, which
Vercel functions do not have. Each visitor gets the sample data in their own
browser. For real accounts, host `npm start` (without `DEMO`) on a machine with a
disk, behind HTTPS with `SECURE_COOKIES=1`.

`vercel.json` holds the SPA rewrite. Without it every deep link 404s: the
static file server has no fallback, so `/app/jobs` works when reached by in-app
navigation but breaks on refresh or when the URL is shared. `/assets/` is
excluded so hashed bundles keep their real MIME types.

### GitHub Pages — unavailable, do not try

The API refuses with *"Your current plan does not support GitHub Pages for this
repository."* Pages needs a **public** repo on the free plan, and this repo is
private. The `yusufhasanaditta.github.io/DocConnect/` link in `MUST_READ.md` has
never worked. A built `gh-pages` branch exists if the repo ever goes public;
`npm run predeploy` builds it with `--base=/DocConnect/`.

### Repository

<https://github.com/yusufhasanaditta/DocConnect> — **private, and must stay
private.** Only the built site is public; the source is not.

---

## 8. Credentials — read this carefully

**Credentials are NOT in this file, and must never be committed.**

`AGENT_SECRETS.md` at the repo root holds the working tokens. It is
gitignored (`.gitignore:11`) and has never appeared in any branch. Verify with:

```bash
git check-ignore -v AGENT_SECRETS.md   # must print a match
```

> ⚠️ **That file is part UTF-8 and part UTF-16.** Strip NUL bytes before
> reading it, or the token comes out truncated and every API call 401s:
>
> ```bash
> tr -d '\0' < AGENT_SECRETS.md | grep -oE 'vcp_[A-Za-z0-9]+'
> ```

### The right way to add a second developer

**Do not copy the existing tokens.** One shared identity means no audit trail,
and revoking access means rotating everything for everyone. Instead:

1. **GitHub** — repo owner invites the new developer as a **collaborator**
   (Settings → Collaborators). They then create their **own** personal access
   token with `repo` scope.
2. **Vercel** — owner invites them to the `workteammeebostudio-9642s-projects`
   team (Settings → Members). They create their **own** token at
   <https://vercel.com/account/tokens>.
3. Each developer keeps their own `AGENT_SECRETS.md` locally. It is gitignored,
   so it never syncs — that is the point.

Format for a local `AGENT_SECRETS.md`:

```markdown
# AGENT SECRETS — local only, never commit

## GitHub Token
ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

## Vercel Token
vcp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Using a token to deploy

```bash
cd docconnect-app
export VERCEL_TOKEN=$(tr -d '\0' < ../AGENT_SECRETS.md | grep -oE 'vcp_[A-Za-z0-9]+' | head -1)
npx vercel@latest --prod --yes
```

**Never** echo a token into terminal output, a commit message, a log, or a
tracked file. Filter it out of any command output you paste:

```bash
... 2>&1 | sed -E 's#vcp_[A-Za-z0-9]+#vcp_***#g'
```

**Stage files by path in this repo — never `git add -A` from the root.**

---

## 9. Route map

### Patient side — `/care/*`

| Route | Screen |
|---|---|
| `/care` | Map, who is free, next visit |
| `/care/search` · `/care/symptoms` | Search and filters · Symptom to specialty |
| `/care/emergency` | Call 999, tell the family, hospitals near you |
| `/care/places` · `/nearby` | Real hospitals and pharmacies on a map; `/nearby` needs no account |
| `/care/paper/:id` | A photographed prescription or report read into fields |
| `/care/notes` | Notes a doctor sent. Patients cannot write to doctors |
| `/care/doctor/:id` · `/care/hospital/:id` | Profiles |
| `/care/book/:id` · `/care/visits` · `/care/visits/:id` | Book · Visits · Live queue |
| `/care/call/:id` | Video room (own camera only, no call yet) |
| `/care/feed` · `/care/me` | Feed, posts from doctors and hospitals only · Account |

Doctor and hospital screens on the same data: `/app/patients`,
`/app/referrals`, `/app/safety`, `/hospital/live`.

| `/care/health` | Medicine times, prescriptions, reports, timeline |
| `/care/rx/:id` · `/care/report/:id` | Prescription and lab report, printable |
| `/care/family` · `/care/blood` · `/care/ambulance` · `/care/notifications` | Family and emergency card · Donors · Ambulance · Notices |

### Clinic workspace — `/desk/*`, `/hospital/clinic/*`, `/app/clinic/*`

The same screens (`src/pages/ops/`) for clinic staff, a hospital, and a doctor
who runs a clinic. `opsNav.ts` ties each page to the areas a job may open; the
server checks the same areas again.

| Page | Areas |
|---|---|
| (index) Today | everyone |
| `front` · `screen` | desk |
| `billing` | money |
| `accounts` | books |
| `lab` | lab, sign |
| `pharmacy` · `ambulance` · `wards` | pharmacy · ambulance · care |
| `people` · `setup` · `audit` | setup |

`/drive` is the ambulance driver's own app. `/desk/start` is staff sign-in and `/desk/start?new=1` opens a new clinic.
`/admin/tenants` approves and pauses clinics; it never shows patient records.

### Doctor app — `/app/*`

| Route | Screen |
|---|---|
| `/app` | Home feed |
| `/app/network` · `/app/connections` | My Network · Connections |
| `/app/create` · `/app/story/new` | Create Post · Story Composer |
| `/app/notifications` · `/app/messages` · `/app/chat/:id` | Inbox |
| `/app/discover` · `/app/search` · `/app/doctor/:id` | Discovery |
| `/app/jobs` · `/app/jobs/:id` · `/app/jobs/:id/apply` · `/app/submitted` | Jobs & apply |
| `/app/applications` · `/app/applications/:id` | My applications |
| `/app/profile` · `/app/profile/edit` · `/app/availability` | Profile |
| `/app/locum` · `/app/schedule` · `/app/pay` | Locum · Schedule · Shift pay |
| `/app/renewals` · `/app/cme` · `/app/saved` | Renewals · CME · Saved |
| `/app/consult/:id` · `/app/record/:kind/:id` | Consultation and prescription · Old records |
| `/app/labs` · `/app/chambers` · `/app/practice` | Lab reports · Chambers and leave · Practice numbers |
| `/app/hospital/:id` | Hospital public profile |
| `/app/settings` · `/app/help` | Settings · Help |

### Hospital panel — `/hospital/*` (28 routes)

| Route | Screen |
|---|---|
| `/hospital` | Dashboard |
| `/hospital/jobs` · `/jobs/new` · `/jobs/:id` · `/jobs/:id/pipeline` | Job management |
| `/hospital/applicants/:id` · `/applicants/:id/status` | Applicant · status update |
| `/hospital/interviews` · `/interviews/:id` | Interviews |
| `/hospital/doctors` · `/doctors/:id` · `/talent-pool` · `/invite` | Talent |
| `/hospital/messages` · `/chat/:id` · `/notifications` | Inbox |
| `/hospital/locum` · `/locum/new` | Locum board |
| `/hospital/posts` · `/posts/new` | Hospital posts |
| `/hospital/analytics` · `/team` | Analytics · Team |
| `/hospital/profile` · `/profile/edit` · `/departments` | Hospital profile |
| `/hospital/settings` · `/billing` · `/help` | Settings · Billing · Help |

**Job post vs Locum request** — two different objects, easy to confuse:

| | Job post | Locum request |
|---|---|---|
| Duration | Permanent role | One shift / a few days |
| Flow | Apply → Shortlist → Interview → Hire | Respond → Confirm (within the hour) |
| Pay | Monthly salary | Per shift |

---

## 10. What to build next

1. **Career data on the server.** Jobs, locum and posts still stay in one browser.
2. **Reminders.** Turns, renewals and late pay show inside the app only. SMS or
   push needs a provider. So does proving that a phone number is real.
3. **Video.** The room shows your own camera; a call needs WebRTC and a relay.
4. **Clinical review.** A doctor must check `src/data/symptomData.ts`,
   `drugs.ts`, `labTests.ts` and `rxTemplates.ts` before real use. The interaction
   and allergy list is a short sample.
5. **Map tiles.** OpenStreetMap's own tiles are for light use; pick a provider.
6. **Safety alerts** reach a hospital only while its desk has the app open.
7. **Bangla** covers the patient side and the clinic workspace; the doctor
   network, hiring and admin screens are English.
8. **Payments.** bKash and card are recorded by hand. No gateway is connected.
9. **Ambulance position** is estimated from distance and time; vehicles have no
   tracker.
10. **Reading photographed papers** runs on the phone with Tesseract. It is fair
    on print and weak on handwriting, so the person always checks the fields.
11. **Fix the UTF-16 corruption** in `MUST_READ.md`'s "Project Links" section —
   it renders as spaced-out letters, and the Pages link in it is dead (§7).
