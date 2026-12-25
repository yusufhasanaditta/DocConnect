# Progress

TODO, DOING, DONE, PARTIAL or BLOCKED for every item of the final brief. DONE means it was run in the app, not only written.

| ID | What | Status | Note |
|---|---|---|---|
| F1 | Account from the desk: search first, temporary password, forced change | DONE | Search first, link request or new account, temporary password, forced change |
| F2 | SMS providers, outbox, retry, one-tap links, QR slip | DONE | textbee and bulk adapters, one-tap SMS and WhatsApp, QR slip, outbox. Simulated until a key is set; neither adapter has met a real service yet |
| F3 | Forgot password by OTP, desk fallback, limits | PARTIAL | Code by SMS and reception/admin reset for every role. No email codes: no mail service |
| F4 | Main owner and admins, permissions per area and action | DONE | Main owner, admins, and add/change/delete per area, checked by the server |
| F5 | Parts not bought are invisible everywhere | DONE | Swept with lab, pharmacy, ambulance and wards off: no trace in desk, hospital or patient pages, addresses redirect, server answers 403. Only Plans lists them |
| F6 | Many chambers and hospitals, right place on the prescription | DONE | Place and room printed on every prescription, chosen from the visit. Tenants kept apart by the server |
| F7 | One ledger, old prices frozen | DONE | One bill list feeds the patient, the desk and accounts. Prices are frozen on the bill |
| F8 | Professional invoice, A4, PDF, phone | DONE | A4 invoice, print or save as PDF, phone layout |
| F9 | Vitals with time, place and person | DONE | Units, date and time, who and where, trends, same list for patient and doctor |
| F10 | Notifications open the exact item, activity log | PARTIAL | Notices open the exact record and the activity log works. Phone alerts only while the app is open: no push service is connected |
| F11 | Real medicine database | DONE | 42,730 real brands with source and date, typo search, admin-approved changes, frozen on prescriptions. Rights must be confirmed before commercial use |
| P1 | Report viewer with zoom, trends, groups | DONE | Pictures and PDF with zoom, turn, full screen and download; values with range and trend; groups. Sample scans are labelled. No DICOM files |
| P2 | Timeline rebuilt | DONE | Checked in Bangla at 320, 360, 390, 768, 1024, 1440: nothing clipped |
| P3 | Small A4 prescription cards | DONE | Small A4 cards with place, date, diagnosis and count; tap for the full paper |
| P4 | Family requests both sides accept | DONE | Search, both accept, choose what is shared, disconnect |
| P5 | Everything on a laptop is on a phone | DONE | docs/PARITY.md, 0 missing in four apps |
| P6 | Fluid motion, sheet drag, reduced motion | DONE | Sheets and pages follow the finger with a spring; still with reduced motion |
| P7 | Floating bottom bar | DONE | One bar for all apps, targets at least 44 px |
| P8 | Medicine purpose and course | DONE | Purpose from the doctor or the data set with its source, otherwise Ask your doctor |
| P9 | All costs with filters and charts | DONE | All bills by type, place and date, with totals, paid, due and charts |
| P10 | Live beds, doctor, room, queue | DONE | Bed, doctor, room, queue and readings with date and time, first on the home page |
| P11 | Refill, emergency card, vaccines, questions, sharing | DONE | Reminders, refill, emergency card, trends, vaccines, questions, share links with an end time. Reminders ring only while the app is open |
| D1 | Comments open in place | DONE | Opens on top of the page, input focused, feed does not move |
| D2 | Post insights | DONE | Charts by range and by post. Reach is sample data and says so |
| D3 | Consultation sections, templates, autosave | DONE | Sections can be added, hidden and moved; ready sets; drafts save themselves |
| D4 | Pinned medicines | DONE | Pinned with the doctor's own dose, one tap to add |
| D5 | Problem to medicine suggestions with reasons | DONE | Pinned first, then the database, each with its reason; allergy and duplicate warnings; nothing is added by itself |
| D6 | Patient page sections and filters | DONE | Overview, medicines, reports, readings and visits, only with permission |
| D7 | Referral with full patient details | DONE | Full details, accept or decline, message, book; the sender sees the status |
| D8 | Invoices for the doctor | DONE | Fee sheet and invoice for own chambers; the clinic's own billing otherwise |
| D9 | My clinic: employees, salary, dues | DONE | Staff, salaries by month, part payment, dues, expenses, net |
| D10 | Queue for the doctor | DONE | See Q |
| D11 | Practice numbers | DONE | Seen, new and returning, problems, fees by chamber, busy hours, missed, due back, time, reports |
| D12 | Safety contacts, hold, cancel, test | DONE | Trusted people, hold to call, cancel, test, history. SMS follows F2; 999 opens the dialler |
| D13 | Jobs | DONE | Shared by doctor and hospital through the server |
| D14 | Weekly availability calendar | DONE | Week per chamber, breaks, limit, leave, copy, overlap refused, patient preview |
| D15 | White screen on back | DONE | Cause fixed; back and forward walked in nine apps |
| D16 | Hospital, room and hours on the profile | DONE | Hospital, room and hours on the profile and before booking |
| H1 | Main and admin sample accounts | DONE | aditya is the main owner, farzana an admin without accounts and refunds |
| H2 | Today dashboard | DONE | Today's numbers and charts with comparison; each opens its page |
| H3 | Doctor joins when both accept | DONE | Pending, accepted, rejected and left |
| H4 | Doctor activity | DONE | Leave, schedules, patients seen and history |
| H5 | Rooms with days and hours | DONE | Rooms with days and hours; a clash is refused |
| H6 | Prices with history | DONE | Fees, tests, beds and services with a price history |
| H7 | Own lab test list | DONE | Group, price, sample, preparation, hours, unit, range, on or off |
| H8 | Pharmacy | DONE | See S4 |
| H9 | Ambulances and driver accounts | DONE | Vehicle details, driver sign-in, trips and history |
| H10 | Wards, beds and bed states | DONE | Free, held, taken, cleaning, maintenance |
| H11 | Hospital posts and reach | DONE | Posts by the hospital; reach is sample data |
| H12 | Jobs and applicants | DONE | Post, review, shortlist, message, interview, offer. An online interview needs a pasted meeting link |
| H13 | Accounts | DONE | See D9 |
| R1 | Patient search, account, SMS | DONE | Search first, then F1 |
| R2 | Beds: bill before the bed is given | DONE | Held for two hours, given only when paid, override off by default with a reason |
| R3 | Tokens, reschedule, reprint, cash closing | DONE | Tokens, arrival, moving a visit, dues, reprint, the phone of the person staying with a patient, cash closing |
| S1 | Lab assistant worklist | DONE | Work list, barcode label, urgent, sent back with a reason, supplies |
| S2 | Pathologist verification | DONE | Ready lines, high and low, critical values passed on by phone, last result beside it, marks on the picture, recheck, sign, amended history |
| S3 | Prescription to pharmacy | DONE | By code without typing; a photo gives a draft the pharmacist confirms. Not tried with real handwriting |
| S4 | Pharmacy counter and stock | DONE | Batches, earliest expiry first, expired refused, suppliers, returns, discounts, dues, closing, best sellers. Camera scanning not tried on a real phone |
| Q | Queue screens and voice | DONE | Television, staff buttons, own place in the line, Bangla and English voice, paused and offline |
| U1 | Landing map | DONE | District lines draw and follow the scroll; a lighter flat map on phones, still with reduced motion |
| U2 | Design system | DONE | One set of colours, type and parts for all apps |
| U3 | Loading, empty, error, success | DONE | On every data page |
| U4 | Accessibility | PARTIAL | Labels, keyboard, focus and 44 px targets done. Not tried with a screen reader |
| U5 | Privacy and protected files | DONE | Every address checks who asks; files only through a record you may see |

## Tests that must pass

| No | Test | Status |
|---|---|---|
| 1 | Reception opens a patient, SMS in the outbox, login, change, forgot | DONE |
| 2 | Family: both sides accept | DONE |
| 3 | Two chambers, prescription shows the right one | DONE |
| 4 | Pin once, problem shows the pinned one first | DONE |
| 5 | Prescription to sale, stock, invoice, patient cost | DONE |
| 6 | ICU not given before payment | DONE |
| 7 | Vitals show the same time to patient and doctor | DONE |
| 8 | Lab upload, verification, patient sees picture and values | DONE |
| 9 | Referral to B, A sees the answer | DONE |
| 10 | Hospital invite, room, patient sees it | DONE |
| 11 | Permission removed: button gone and server refuses | DONE |
| 12 | Part not bought leaves no trace, appears after purchase | DONE |
| 13 | Ambulance driver signs in | DONE |
| 14 | Shortlisted applicant sees it | DONE |
| 15 | Back and forward never white | DONE |
| 16 | Import twice, no duplicates | DONE |

## Bugs found at the start

| Bug | Cause | Fix |
|---|---|---|
| White screen after an update or a dropped connection | The server answered a missing script with the page itself, and the offline cache kept that answer for good. Nothing caught a page that failed to draw | Missing files get a 404, the cache refuses a page in place of a script, loading is tried three times, and an error screen clears when you move on |
| Timeline squeezed to one letter per line | The class name `.story` was used by three screens and all styles load together | Own names |
| Landing page squeezed after visiting the doctor app | The same clash | Own names |
| Comments opened inside the post | The sheet was drawn inside the card | Drawn on the page itself |
| Red 401 in the console on a first visit | "Not signed in" was sent as an error | Sent as an answer |
| The PDF reader never opened | The server sent `.mjs` files with an unknown type, so the browser refused the reader's script | Sent as a script, with a test |
| A malformed action answered 500 | A missing part was read before it was checked | Answered 400, with a test |

## Release

| What | Status | Note |
|---|---|---|
| Branch `feat/connected-care` | DONE | Pushed to GitHub |
| Vercel | WAITING | Ready to deploy. Waits for Yusuf's yes, see "Going live" at the end |
| Joining with `main` | BLOCKED | `main` has other work (MySQL and PHP) and about 29 conflicts. A person has to choose |

## Plan

1. Accounts, SMS, permissions, medicine data. 2. Patient. 3. Doctor. 4. Hospital and reception. 5. Lab and pharmacy. 6. Queue, landing, polish. 7. Tests and report. Each step ends with a type check, lint, tests, a build and a commit.

All seven steps are finished. What is left is marked PARTIAL or BLOCKED above.

## Main admin dashboard (`/admin`), 25 December 2026

Built, and clicked through in Chrome on the sample server and on an empty real server. Not pushed or deployed.

| Section | Status | What it does |
|---|---|---|
| Overview | DONE | 8 live numbers, live map of Bangladesh, charts, gauges, alerts, latest activity |
| Hospitals | DONE | Search, filter, sort, add, edit, approve, suspend, beds, details |
| Doctors | DONE | List, filters, rating, weekly schedule, suspend and restore. The verification queue is sample applications; decisions are saved |
| Patients | DONE | List, hidden phone numbers, appointment history. Opening a profile is logged |
| Appointments | DONE | Month calendar, list, status steps, filters, missed visits, cancel with a reason |
| Payments and income | PARTIAL | Bills, income by hospital, department and way of paying, refunds shown. No payouts, see decision 23 |
| Pharmacy | DONE | Low and expiring stock, orders, sales |
| Emergency | DONE | Calls on the map, status steps, ambulances. Positions are estimated, not GPS |
| Users and roles | PARTIAL | Staff list, what each role may do, activity log. Staff are edited by their hospital, see decision 24 |
| Reports | DONE | Any dates up to 120 days, CSV, print or PDF |
| Settings | DONE | Sign-ups on or off, SMS state, system health |

**What is sample and what is real**

- `npm run serve` fills the records with sample patients, visits, bills and trips. Every page then says "Sample data".
- On a real server (no `DEMO`) those records start empty and fill as people use DocConnect. Nothing has to be changed in the admin pages.
- The 20 doctors and the first 11 hospitals and clinics come from `docconnect-app/src/data/careData.ts` and the starting data, on a real server too. They are invented and labelled. Replace that list before opening to the public.
- The group "Sample pages" (growth, jobs, posts, risk, subscriptions, support and others) runs on `docconnect-app/src/data/adminData.ts`. It is hidden on a server without sample records. These pages are partly English.
- The small dots on the map are real hospitals from OpenStreetMap.

## Site admin addendum, 26 December 2026

Status of the 17 points in `SITE_ADMIN_ADDENDUM_MASTER_PROMPT.md`. Not pushed or deployed.

| No | Point | Status | Where and what |
|---|---|---|---|
| 1 | Subscription numbers and trend | DONE | `/admin/subscriptions`: bought, active, ended, paused, monthly and yearly income, 12 months |
| 2 | Subscription table and actions | DONE | Filter, CSV, record a payment, change plan, extend, pause, cancel. Every step is in the activity log |
| 3 | Applications | DONE | `/admin/applications`: claims, new clinics, job applications. Yes or no with a reason, and a text message. Texts are simulated until textbee is connected |
| 4 | Funnel by month | DONE | Visitors, sign-ups, applications, paid |
| 5 | Visitors | DONE | `/admin/visitors`. Own counter: no cookie, no visitor number, no address kept, Do Not Track respected. A visit is one open tab and ends when it is closed or left for 30 minutes. City works only on Vercel |
| 6 | App downloads | DONE | Shown as clicks on Install and as completed installs. There is no app in a store, so there are no store numbers |
| 7 | Use of the app, dates, CSV | DONE | Sign-ups, bookings, searches, map searches, emergencies |
| 8 | SEO page | DONE | `/admin/seo`: title, description, keywords, canonical, robots and picture for every public page, sitemap, robots.txt, structured data, broken links, pictures without a description |
| 9 | llms.txt and Markdown copies | DONE | Every public page has a copy at the same address with `.md`. Same facts for people and robots. No admin, app or sign-in page is in it |
| 10 | Google Search Console | PARTIAL | Says "not connected". It needs the live address first |
| 11 | A page for every hospital and doctor | DONE | Own address, title, description, structured data and a line in the sitemap. Bangla title where the source has a Bangla name |
| 12 | Directory kept apart from accounts | DONE | Own tables with source, link, date, owner and standing |
| 13 | Import that can be repeated | DONE | `npm run directory:import`. A second run adds nothing twice |
| 14 | Map and search | DONE | Type and district filters, near me, grouped pins, own page, "Unclaimed", no booking button |
| 15 | Claim | DONE | `/claim`, admin decides, page goes to the real account, owner edits it in Setup |
| 16 | Directory manager | DONE | `/admin/directory`: counts, runs, gaps, possible doubles, merge, edit, hide, delete, bulk |
| 17 | Ready for Vercel | PARTIAL | Built and run on this computer against a stand-in for the database. Not yet tried on Vercel or on a real Turso database |

### What is in the directory

Collected on 25 December 2026: **3,439 places and 879 doctors, in all 64 districts.**

| Type | Places | | Source of places | |
|---|---|---|---|---|
| Hospital | 1,980 | | OpenStreetMap | almost all |
| Clinic | 756 | | GOV.UK list for Bangladesh | 11 places, phones and addresses |
| Dental | 393 | | BMU official site | its own hospital |
| Diagnostic centre | 225 | | | |
| Doctor's chamber | 85 | | | |

| Source of doctors | Doctors |
|---|---|
| Bangladesh Medical University (BMU) | 519 |
| NITOR | 266 |
| OpenStreetMap (chambers) | 70 |
| Dhaka Medical College Hospital | 24 |

**What is missing**

- This is not every hospital. DGHS speaks of about 15,000 licensed private facilities.
- Only 155 places have a phone number and 796 have an address. The rest stay empty. Nothing was guessed.
- Dhaka has 1,156 places. Chuadanga and Jhalokathi have 4 each.
- The doctors are from three government hospitals in Dhaka, and 70 chambers.
- No doctor has a BMDC number, a degree, a fee or a rating, because no open source gives them.
- The DGHS facility register did not answer and does not allow robots, so it was not used. BMU's radiology page could not be read.
- About 11 pairs may be the same place twice. They are listed in `/admin/directory` to merge by hand.

### Checked on 26 December 2026

- 95 of 95 server tests, type check, lint, `npm run build` and `npm run build:vercel` pass.
- In a real browser: a claim is sent, approved, and the new owner signs in and edits the page; a payment is saved; an SEO title is saved and served; loading the directory twice adds nothing; visits are counted; other accounts get 401 or 403 from the admin address.
- The five admin pages at 390, 820 and 1440 px: nothing runs off the side, no console errors.

### Limits to know

- No payment service is connected. The admin records each payment by hand. "Renews" means the owner agreed to renew.
- Pausing a subscription is a note for accounts. To shut a clinic out, suspend it under Hospitals.
- Areas for booking exist only for Dhaka. An owner elsewhere gets the nearest Dhaka area on paper, and the right place on the map.
- On Vercel each server counts wrong passwords by itself, so the limit is looser than on one server.
- The live database is copied into memory by each server. That suits a start with some dozens of clinics. When records grow past about 50 MB, move to one small server with a disk; the same code runs there.

## Going live (only after Yusuf says yes)

Everything here is on free plans. Two things to know first: Vercel's free plan is for non-commercial use, and Turso's terms may say the same (Supabase is buying Turso). They are fine for a trial. Before clinics pay you, read both terms or move to one small server with a disk, where the same code runs.

Run the commands inside `docconnect-app`.

**1. Make the live database.** Open <https://turso.tech>, sign in with GitHub, make a database named `docconnect`, then copy its URL (`libsql://...`) and make a token (read and write).

**2. Put both into Vercel.** Project `docconnect-app`, Settings, Environment Variables, Production:

| Name | Value |
|---|---|
| `TURSO_DATABASE_URL` | the `libsql://...` address |
| `TURSO_AUTH_TOKEN` | the token |
| `SITE_URL` | `https://docconnect-app.vercel.app` |
| `SMS_PROVIDER`, `TEXTBEE_API_KEY`, `TEXTBEE_DEVICE_ID` | later, for real text messages, see `SMS_SETUP_BN.md` |

Do not set `DEMO`. It lets anybody in.

**3. Make a file `.env.live` in `docconnect-app`** with the same first two lines (`NAME=value`). Git ignores it. Never send it to anybody.

**4. Load the directory into the live database.**

```bash
node --env-file=.env.live scripts/importDirectory.ts
```

It says how many were added: 3,439 places and 879 doctors on the first run. Run again and it says "the same". The site also does this by itself on its first start, so the map is never empty.

**5. Make the site admin account.**

```bash
node --env-file=.env.live server/addUser.ts super owner 01XXXXXXXXX
```

Use your own phone number. The password is shown once: write it down.

**6. Deploy.**

```bash
npx vercel@latest --prod
```

**7. Sign in** at `https://docconnect-app.vercel.app/admin` with that phone number and password, and change the password under Settings if you like.

**8. Check.** `/nearby` shows the map, `/admin/directory` shows the counts, `/sitemap.xml` opens. Then add the site to Google Search Console and send it the sitemap address.

To collect newer data later: `npm run directory:collect`, then step 4 again. What admins and owners changed stays.

Without step 1 and 2 the site still deploys: the public map and pages work, and the rest stays the sample app it is today.
