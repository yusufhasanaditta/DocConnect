# Progress

TODO, DOING, DONE, PARTIAL or BLOCKED for every item of the final brief. DONE means it was run in the app, not only written.

| ID | What | Status | Note |
|---|---|---|---|
| F1 | Account from the desk: search first, temporary password, forced change | DONE | Search first, link request or new account, temporary password, forced change |
| F2 | SMS providers, outbox, retry, one-tap links, QR slip | DONE | textbee and bulk adapters, one-tap SMS/WhatsApp, QR slip, outbox. Simulated until a key is set |
| F3 | Forgot password by OTP, desk fallback, limits | PARTIAL | Code by SMS and reception/admin reset for every role. No email codes: no mail service |
| F4 | Main owner and admins, permissions per area and action | DONE | Main owner, admins, and add/change/delete per area, checked by the server |
| F5 | Parts not bought are invisible everywhere | PARTIAL | Pages hidden; needs a sweep for traces |
| F6 | Many chambers and hospitals, right place on the prescription | PARTIAL | Chambers and tenants exist; no room on the prescription |
| F7 | One ledger, old prices frozen | PARTIAL | Bills exist per clinic; prices are frozen on the bill |
| F8 | Professional invoice, A4, PDF, phone | PARTIAL | Invoice prints; needs a proper layout |
| F9 | Vitals with time, place and person | DONE | Units, date and time, who and where, trends, same list for patient and doctor |
| F10 | Notifications open the exact item, activity log | PARTIAL |  |
| F11 | Real medicine database | DONE | 42,730 real brands with source and date, typo search, admin-approved changes, frozen on prescriptions. Rights must be confirmed before commercial use |
| P1 | Report viewer with zoom, trends, groups | TODO |  |
| P2 | Timeline rebuilt | DONE | Checked in Bangla at 320, 360, 390, 768, 1024, 1440: nothing clipped |
| P3 | Small A4 prescription cards | PARTIAL | Cards exist; place and count missing |
| P4 | Family requests both sides accept | DONE | Search, both accept, choose what is shared, disconnect |
| P5 | Everything on a laptop is on a phone | DONE | docs/PARITY.md, 0 missing in four apps |
| P6 | Fluid motion, sheet drag, reduced motion | PARTIAL | Sheets follow the finger; tab drop has a spring |
| P7 | Floating bottom bar | DONE | One bar for all apps, targets at least 44 px |
| P8 | Medicine purpose and course | PARTIAL | Dose and time exist; no purpose |
| P9 | All costs with filters and charts | TODO |  |
| P10 | Live beds, doctor, room, queue | PARTIAL |  |
| P11 | Refill, emergency card, vaccines, questions, sharing | PARTIAL | Refill and emergency card exist |
| D1 | Comments open in place | DONE | Opens on top of the page, input focused, feed does not move |
| D2 | Post insights | PARTIAL | A page exists |
| D3 | Consultation sections, templates, autosave | TODO |  |
| D4 | Pinned medicines | TODO |  |
| D5 | Problem to medicine suggestions with reasons | PARTIAL | Suggestions exist on sample data |
| D6 | Patient page sections and filters | PARTIAL |  |
| D7 | Referral with full patient details | PARTIAL | Referrals exist without patient details |
| D8 | Invoices for the doctor | TODO |  |
| D9 | My clinic: employees, salary, dues | PARTIAL | Expenses and salaries exist |
| D10 | Queue for the doctor | PARTIAL |  |
| D11 | Practice numbers | PARTIAL |  |
| D12 | Safety contacts, hold, cancel, test | PARTIAL | Alert to the hospital exists |
| D13 | Jobs | PARTIAL | Kept per browser, not shared |
| D14 | Weekly availability calendar | PARTIAL |  |
| D15 | White screen on back | DONE | Cause fixed; back and forward walked in nine apps |
| D16 | Hospital, room and hours on the profile | TODO |  |
| H1 | Main and admin sample accounts | TODO |  |
| H2 | Today dashboard | PARTIAL |  |
| H3 | Doctor joins when both accept | PARTIAL | Works; no left/rejected history |
| H4 | Doctor activity | TODO |  |
| H5 | Rooms with days and hours | TODO |  |
| H6 | Prices with history | PARTIAL |  |
| H7 | Own lab test list | TODO |  |
| H8 | Pharmacy | PARTIAL | See S4 |
| H9 | Ambulances and driver accounts | PARTIAL |  |
| H10 | Wards, beds and bed states | PARTIAL | No cleaning or maintenance state |
| H11 | Hospital posts and reach | PARTIAL |  |
| H12 | Jobs and applicants | PARTIAL | Kept per browser, not shared |
| H13 | Accounts | PARTIAL |  |
| R1 | Patient search, account, SMS | PARTIAL |  |
| R2 | Beds: bill before the bed is given | TODO |  |
| R3 | Tokens, reschedule, reprint, cash closing | PARTIAL |  |
| S1 | Lab assistant worklist | PARTIAL |  |
| S2 | Pathologist verification | PARTIAL |  |
| S3 | Prescription to pharmacy | PARTIAL |  |
| S4 | Pharmacy counter and stock | PARTIAL |  |
| Q | Queue screens and voice | PARTIAL |  |
| U1 | Landing map | PARTIAL |  |
| U2 | Design system | PARTIAL |  |
| U3 | Loading, empty, error, success | PARTIAL | Error screen added |
| U4 | Accessibility | PARTIAL |  |
| U5 | Privacy and protected files | PARTIAL |  |

## Tests that must pass

| No | Test | Status |
|---|---|---|
| 1 | Reception opens a patient, SMS in the outbox, login, change, forgot | DONE |
| 2 | Family: both sides accept | DONE |
| 3 | Two chambers, prescription shows the right one | TODO |
| 4 | Pin once, problem shows the pinned one first | TODO |
| 5 | Prescription to sale, stock, invoice, patient cost | TODO |
| 6 | ICU not given before payment | TODO |
| 7 | Vitals show the same time to patient and doctor | DONE |
| 8 | Lab upload, verification, patient sees picture and values | TODO |
| 9 | Referral to B, A sees the answer | TODO |
| 10 | Hospital invite, room, patient sees it | TODO |
| 11 | Permission removed: button gone and server refuses | DONE |
| 12 | Part not bought leaves no trace, appears after purchase | TODO |
| 13 | Ambulance driver signs in | TODO |
| 14 | Shortlisted applicant sees it | TODO |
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

## Plan

1. Accounts, SMS, permissions, medicine data. 2. Patient. 3. Doctor. 4. Hospital and reception. 5. Lab and pharmacy. 6. Queue, landing, polish. 7. Tests and report. Each step ends with a type check, lint, tests, a build and a commit.
