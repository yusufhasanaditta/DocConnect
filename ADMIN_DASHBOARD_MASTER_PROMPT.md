# MASTER PROMPT: DocConnect — Main Admin Dashboard (Advanced Dashboard design)

Reference: Code XR Facebook reel (2026-12-16) — "Advanced Dashboard" with modern UI, interactive elements, live map for real-time location tracking, React.js + CSS3 + HTML5. Yusuf wants THAT design language applied inside the DocConnect project to build the MAIN ADMIN dashboard: one place where the main admin can see and control everything, every detail, with graphs, charts and animation.

## Design language (from the reference, applied to DocConnect)
- Modern dark advanced-dashboard look: deep dark background, glassy cards, soft glow accents, rounded corners, subtle gradients. Clean typography, strong number hierarchy.
- Interactive elements everywhere: hover lift, animated counters counting up, smooth page/section transitions, animated chart drawing, live-updating widgets (no full page reload).
- Live map panel: real-time map of Bangladesh with hospital/doctor/ambulance markers, pulsing live indicators, click a marker for details. Free map only (Leaflet + OpenStreetMap), no API key, no card. If live data is not available yet, seed with clearly-labelled demo data wired so real data drops in later.
- Charts: line/area (appointments over time), bar (revenue per month/department), donut (patient mix / payment methods), radial gauges (bed occupancy, doctor availability). Free chart library only (Recharts or Chart.js — pick what fits the stack).

## Main Admin dashboard — everything visible, everything controllable
Overview row: total patients, doctors, hospitals, appointments today, revenue today/month, pending approvals, active emergencies — animated KPI cards with sparkline + % change.
Sections (tabs or sidebar):
1. Overview — KPI cards, appointments chart, revenue chart, live map, recent activity feed, top doctors/hospitals, alerts.
2. Hospitals — table with search/filter/sort, add/edit/suspend, bed occupancy, details drawer.
3. Doctors — list, verification queue (approve/reject), specialty/department filters, ratings, schedule overview.
4. Patients — list, search, profile view, appointment history (respect privacy: admin-only fields).
5. Appointments — calendar + list, status pipeline (pending/confirmed/completed/cancelled), filter by hospital/doctor/date, no-show rate chart.
6. Payments & Revenue — transactions table, revenue by hospital/department charts, refunds, payout status. (Use existing DocConnect payment logic; do not invent a new payment system.)
7. Medicine/Pharmacy (if in scope of current DocConnect build) — stock alerts, orders.
8. Emergency/Ambulance — live requests on the map, status tracking.
9. Users & Roles — admin/staff accounts, role permissions, activity log.
10. Reports — exportable summaries (CSV/print), date-range analytics.
11. Settings — platform settings, notifications (textbee SMS status), system health.
Every list: search, filter, sort, pagination, empty state, loading skeleton. Every action: confirm dialog for destructive actions, toast feedback, audit-log entry.

## Rules
- Build INSIDE the existing DocConnect project, reusing its stack, auth, database and design tokens. Do not break existing pages; admin route guarded to main-admin role only.
- Zero cost: no paid libraries, no card, no trial. Free tiers only.
- Real BD data where DocConnect already has it; demo/seed data must be clearly labelled in code and UI until replaced.
- Bangla + English labels where the rest of DocConnect does it; numbers/dates formatted for BD.
- Responsive: desktop-first dashboard, usable on tablet/phone (collapsible sidebar).
- Accessibility: keyboard focus visible, contrast ok, charts have text summaries.
- Performance: lazy-load charts/map, no jank; animations respect prefers-reduced-motion.

## Deliver
1. Implement the dashboard fully (all sections above that fit current DocConnect scope; note any section skipped and why).
2. Verify: build passes, admin login reaches it, non-admin cannot, charts/map render, no console errors. Screenshot or describe each section.
3. Update project docs/PROGRESS with what was built, demo vs real data, and how to replace demo data.
4. Report in simple Bangla. Do not deploy to production or push to GitHub without Yusuf's approval.