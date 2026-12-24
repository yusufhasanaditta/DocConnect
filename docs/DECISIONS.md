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
