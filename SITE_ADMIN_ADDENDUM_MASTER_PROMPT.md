# MASTER PROMPT ADDENDUM: DocConnect — Site Admin completeness + Bangladesh directory seeding

Context: ADMIN_DASHBOARD_MASTER_PROMPT.md is already being built. This addendum
extends the MAIN SITE ADMIN panel so Yusuf (site admin) can see and control
everything about the business and the public site, and so the public map is
full of real Bangladesh healthcare listings from day one. Build inside the
existing DocConnect project, reuse its stack/auth/database. Zero cost only:
no paid APIs, no card, no trial. Report in simple Bangla, code/comments in
English. Do not deploy to Vercel or push to GitHub without Yusuf's approval.
Update docs/PROGRESS.md against every numbered item below.

## A. Subscriptions & applications (site admin must see all of it)
1. Subscriptions overview: total subscriptions bought, active now, expired,
   cancelled, trial (if any), revenue from subscriptions (today/month/total),
   MRR, renewal due in next 7/30 days — KPI cards + trend chart.
2. Subscription table: organisation (hospital/clinic/pharmacy/ambulance/
   single doctor), plan, modules included/excluded, price paid, start/end
   date, status, payment method/transaction ID, auto-renew state.
   Search/filter/sort/export CSV. Admin actions: extend, pause, cancel,
   change plan/modules, add manual payment — every action audit-logged.
3. Applications pipeline: how many applied (hospital/doctor/clinic/pharmacy/
   ambulance/job applications), pending/approved/rejected counts, approval
   queue with documents (BMDC/licence numbers), approve/reject with reason,
   applicant notified (SMS via textbee where already wired).
4. Conversion funnel chart: visitors -> signups -> applications -> paid
   subscriptions, per month.

## B. Traffic, visitors & app downloads analytics
5. Visitor analytics (privacy-friendly, first-party, no paid analytics):
   total visits, unique visitors, today/7d/30d, new vs returning, top pages,
   traffic sources/referrers, device/browser split, district/city split where
   available, live visitors now. Store only aggregated/anonymised data;
   respect Do Not Track; no fingerprinting.
6. App downloads: download button clicks (Android/iOS/web), installs if
   measurable, downloads per day chart, source page, version downloaded.
   If a real app store listing does not exist yet, track the download-page
   clicks and label the metric honestly as clicks, not installs.
7. Engagement: signups per day, appointments booked, searches performed
   (top searched doctors/hospitals/specialties), map searches, emergency
   requests. All as charts with date-range picker and CSV export.

## C. Full SEO page in site admin
8. SEO dashboard section: per-page title/meta description/keywords editor,
   Open Graph/Twitter card preview, canonical URL, robots meta, sitemap.xml
   status + regenerate, robots.txt editor, structured data (JSON-LD) status
   per page type (Hospital, Physician, MedicalClinic, FAQ), broken-link and
   missing-meta warnings, image alt-text audit.
9. ai-readable-site layer: /llms.txt editor/preview, Markdown twin status per
   public page (exists/missing/stale), same facts for humans and AI, never
   cloaking. Public pages only — never admin/app/auth pages.
10. Search performance placeholders wired for Google Search Console data
    (impressions/clicks/position) once Yusuf connects it; until then show
    clearly-labelled "not connected" state, never invented numbers.
11. SEO for directory pages: every hospital/clinic/doctor listing gets a
    clean slug URL, unique title/meta generated from its real data, JSON-LD,
    and inclusion in sitemap. Bangla + English titles where data allows.

## D. Bangladesh directory seeding — hospitals, clinics, dental, doctors
Goal: when a visitor opens the map/search, real facilities across Bangladesh
are already there. These are UNCLAIMED directory listings, not accounts.
12. Data model: directory listing separate from user accounts — name (EN/BN),
    type (hospital/clinic/dental clinic/diagnostic centre), district,
    upazila/area, address, latitude/longitude, phone (only if from a real
    public source), services/specialties, opening hours if known, source
    name + source URL + date collected, claimed_by (null until the real
    owner claims it), verification status (unverified/verified).
    Doctors similarly: name, specialty, degrees if public, chambers (linked
    to listings), BMDC number only if publicly listed, source + date.
    NEVER invent phone numbers, BMDC numbers, fees, or ratings. Unknown
    fields stay empty.
13. Seed data: import from real, free, public sources only (e.g. DGHS
    facility lists, OpenStreetMap healthcare POIs via Overpass, official
    hospital websites). Build a repeatable import script/seed file with
    de-duplication (same name+district+phone), so re-running updates instead
    of duplicating. Cover all districts; Dhaka metro most complete. State
    honestly in PROGRESS.md how many listings/doctors were imported, from
    which sources, and what coverage is still missing — do not claim "all"
    if the source does not support it.
14. Map + search: listings appear on the public Leaflet/OpenStreetMap map
    with type filters (hospital/clinic/dental), district filter, near-me
    sorting, marker clustering for dense areas, and a listing detail page.
    Unclaimed listings show "Unclaimed — is this your facility? Claim it"
    and no fake booking button; booking only for claimed/verified accounts.
15. Claim flow: owner claims a listing -> admin approval queue (section A3)
    -> on approval the listing links to their real account, data becomes
    owner-editable, badge changes to Verified. Admin can merge duplicates,
    edit, hide, or delete listings, all audit-logged.
16. Admin directory manager: counts by type/district, import run history,
    data-quality report (missing phone/coords), bulk actions.

## E. Vercel / production readiness (prepare, do not deploy yet)
17. Make the build deploy-ready for Vercel: env vars documented in
    .env.example (no secrets committed), database connection works from
    serverless, seed/import can run against the production database, admin
    account creation documented (how Yusuf gets site-admin access on the
    live site). Yusuf will approve deployment separately; after deploy he
    wants the directory data loaded into the live database so the live map
    is full — prepare the exact commands/steps for that in PROGRESS.md.

## Acceptance checklist (report against each)
- [ ] A1-A4 subscription + application numbers visible and correct vs DB
- [ ] B5-B7 visitor/download/engagement analytics recording real events
- [ ] C8-C11 SEO page complete, sitemap/robots/llms.txt generated
- [ ] D12-D16 directory seeded from real sources, counts + sources reported,
      map/search/claim flow working, no invented contact data
- [ ] E17 deploy-ready, env documented, live-seed steps written
- [ ] Build/lint/tests pass, admin-only guard verified, no console errors
- [ ] Simple-Bangla final report; nothing deployed/pushed without approval
