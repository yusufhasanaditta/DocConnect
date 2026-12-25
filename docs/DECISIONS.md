# Decisions

Defaults chosen while building, so nobody has to guess later. Newest at the bottom.

1. The rules engine stays. Every feature is a rule in `src/lib`, run by the Node server for real use and by the browser on the demo site that has no server.
2. The medicine list comes from two files that need no login. The raw files stay out of git (`docconnect-app/data/medicines/`); a compact list built from them is committed.
3. The app never fills in a dose for a real brand. The doctor types it, or it comes from the doctor's own pinned medicine.
4. The "uses" shown for a medicine come from the data set and say so. If there is none, the app says "Ask your doctor".
5. US label text is shown only as "US reference", never as Bangladesh guidance.
6. The clinic's first admin is the MAIN owner. Only that person can change the plan, add another admin or change an admin's permissions.
7. Permissions are checked by the server for every action. Hiding a button is only for convenience.
8. SMS is "simulated" until a provider is set in the server's environment. The Outbox shows the text with the password hidden.
9. Opening the phone's SMS or WhatsApp app counts as "opened, not confirmed", never "sent".
10. An ICU bed can be held but not given before payment. The emergency override is off until the main owner turns it on, and it always asks for a reason.
11. A hospital's page numbers (reach, impressions) on sample posts are marked as sample numbers.
12. Patients cannot message doctors or post in the feed. This was decided earlier and stays.
13. The SOS button never says that it called anybody. It shows a button that opens the dialler.
14. A shared element's class name must be unique across the whole app: all style sheets end up on one page. Two clashes of `.story` caused the broken timeline.
15. The text on what a medicine is for comes from the MedEx data set, which its page lists as CC0. The rights must be confirmed before commercial use.
16. An online interview needs a Meet or Zoom link pasted by the hospital. The app does not make meetings.
17. A job that has applicants is closed, never deleted, so nobody loses their application.
18. Post reach is sample data because the app does not track who looked. Reactions and comments are real.
19. Free bed numbers shown to patients are counted from the wards, not typed.
20. Money earned by a part that was later switched off stays in the books as "Other".
21. The phone number of the person staying with a patient is kept on the bed record. Only the desk, the ward, the doctor in charge and the patient see it.
22. The main admin sees patient names, a phone number with the middle hidden, and appointment times. This replaces the older rule "the admin sees no patients". Diagnosis, prescriptions, reports, readings and the reason for a visit are never sent to the admin, and each opened profile is written in the activity log.
23. Refunds stay with the hospital's own desk; the admin sees them but does not give them. There is no payout page because DocConnect holds no money.
24. Each hospital's owner manages its own staff. The admin can suspend the hospital or a doctor, not edit single staff accounts. A main admin account is made only on the server.
25. The admin charts are drawn from the records themselves. There is no made-up twelve-month history, so a new server starts with empty charts.
26. A suspended doctor is shown to patients as on leave and cannot be booked. The reason is not shown to them.
27. A right password at the wrong door is refused: a patient, doctor or hospital account cannot sign in at `/admin`.
28. The admin console is always dark. The visitor's own theme comes back on leaving it.
29. Directory entries are not accounts. Nobody can sign in with one, and nothing can be booked there until its owner has claimed it.
30. Only open sources that allow copying are used for the directory. The DGHS register refuses robots and the BMDC register gives no permission, so neither was copied.
31. An import never undoes what a person changed, and never brings back what an admin deleted.
32. Visitors are counted by day without a cookie or a visitor number. People are estimated from the day a browser was last here.
33. Subscriptions are recorded by hand because no payment service is connected.
34. On Vercel the data lives in Turso, reached over plain HTTPS without a package. Each request's changes are saved as one numbered entry, so two servers cannot overwrite each other.
35. When the real server has trouble the app says so. It never shows sample patients in its place.
