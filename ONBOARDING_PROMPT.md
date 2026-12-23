# Onboarding prompt — paste this to the new developer's AI agent

Give the text in the box below to your teammate. They paste it as the **first
message** to their AI coding agent. It gets the agent oriented, reading the
right files, and following the same rules — before it writes a line of code.

---

```text
You are joining an existing project called DocConnect. Do not start coding yet.

REPOSITORY (private)
https://github.com/yusufhasanaditta/DocConnect

FIRST, in this order:

1. Clone the repo and run:
     cd docconnect-app && npm install
2. Read HANDOVER.md at the repo root, in full. It is the project brief:
   what the product is, the file structure, the architecture rules, the
   deploy process and the route map.
3. Read MUST_READ.md. It is a binding engineering contract — DRY, no
   unnecessary dependencies, phone, tablet and desktop layouts, cleanup before
   finishing, conventional commits.
4. Look at the seven ChatGPT Image Aug 23, 2026*.png files at the repo root.
   They are the design references. The client refers to screens by number
   from these images.
5. Run `npm run lint` and `npm run build`. Both must be clean before you
   change anything, so you know the baseline is green.

THEN tell me, before writing code:
  - what the product does, in your own words
  - which phases are built and which are not
  - the three architecture rules you consider most likely to be broken by
    accident

RULES YOU MUST FOLLOW

- The app is front-end only. Every screen renders from fixtures in
  src/data/. There is no backend. Never invent one silently.
- All fixtures live in src/data/. Never inline mock data in a screen.
- Both the doctor app and the hospital panel share
  src/components/doctor/Primitives.tsx. Do not fork those primitives.
- Never use vh units. The shell is fixed-height in dvh. See HANDOVER.md §5.
- Never hard-code the horizontal gutter. Use the --gutter token.
- A screen with its own bottom action bar must not also render the tab bar.
  Add its pattern to OWN_BOTTOM_BAR when you create one.
- Never remove the key={pathname} on the .route-view wrapper. It drives the
  page transition on every navigation.
- No new npm dependencies without asking me first.
- npm run lint and npm run build must both pass before you commit.

VERIFICATION — this is not optional

Do not say something works because it looks right. Load every route you
touched in a real browser at 320px and 390px and assert: the page mounted,
no page scroll, no horizontal scroll, no shell overflow, exactly one bottom
bar, no console errors. Use Playwright:

  npx playwright@latest install chromium

Every layout bug in this project was found by measuring, not by looking.
When you report back, tell me what you measured and what the numbers were.

CREDENTIALS AND DEPLOYMENT

- Credentials are NOT in the repo. Copy AGENT_SECRETS.example.md to
  AGENT_SECRETS.md and paste in your OWN tokens. That file is gitignored.
  Confirm with: git check-ignore -v AGENT_SECRETS.md
- The file must be plain UTF-8. If you read a token and it looks truncated,
  strip NUL bytes:
      tr -d '\0' < AGENT_SECRETS.md | grep -oE 'vcp_[A-Za-z0-9]+'
- Deploy to production with:
      cd docconnect-app && npx vercel@latest --prod --yes
  Live URL: https://docconnect-app.vercel.app
- The Vercel project is NOT Git-connected. Pushing to GitHub does not
  deploy. You must run the command.
- The repository is private and must stay private. Only the built site is
  public. Do not make the repo public, and do not enable GitHub Pages — the
  plan does not support it for a private repo.
- Never print a token into output, a log, a commit message or a tracked
  file. Filter it:
      ... 2>&1 | sed -E 's#(ghp|vcp)_[A-Za-z0-9]+#\1_***#g'
- Stage files by path. Never `git add -A` from the repo root.

WORKING WITH ME

- Branch for anything non-trivial; do not commit experiments to main.
- Commit messages say what was wrong, not just what changed.
- If you find a real problem with a task I give you, say so in a sentence,
  then build it anyway under stated assumptions. Do not silently narrow the
  scope.
- Report honestly. If something fails, show me the output.
```

---

## Getting your teammate access

Do this **before** they run the prompt. Two invites, five minutes.

### 1. GitHub — repo collaborator

1. <https://github.com/yusufhasanaditta/DocConnect> → **Settings** →
   **Collaborators and teams** → **Add people**
2. Enter their GitHub username → give **Write** access
3. They accept the emailed invite
4. They create their own token at <https://github.com/settings/tokens>
   (classic, `repo` scope) and put it in their local `AGENT_SECRETS.md`

### 2. Vercel — team member

1. <https://vercel.com> → team `workteammeebostudio-9642s-projects` →
   **Settings** → **Members** → **Invite**
2. Enter their email → role **Member** (Developer is enough to deploy)
3. They accept, then create their own token at
   <https://vercel.com/account/tokens>

### Why not just send them your tokens

It is tempting and it will work, but:

- **No audit trail.** Every commit and deploy looks like it came from you, so
  you cannot tell who shipped what when something breaks.
- **Revoking is all-or-nothing.** If their laptop is lost or the token leaks,
  you have to rotate *your* tokens and re-authorise everything you own — not
  just their access.
- **Blast radius.** A GitHub `repo`-scoped token reaches every private
  repository on your account, not only DocConnect.

Two invites avoid all three. If you still want to share a token as a stopgap,
that is your call — just rotate it once they have their own.

---

## Keeping both sides in sync

The repo is the single source of truth. Typical loop:

```bash
git pull --rebase origin main     # before you start
# ... work ...
npm run lint && npm run build     # both must pass
git add <specific paths>
git commit -m "fix: ..."
git push origin main
cd docconnect-app && npx vercel@latest --prod --yes   # deploy
```

Two things to agree on up front, because both bite:

- **The Vercel project is not Git-connected.** Whoever pushes last is not
  necessarily what is live. Whoever deploys last is. Decide who deploys, or
  always deploy right after pushing.
- **`AGENT_SECRETS.md` never syncs.** It is gitignored on purpose. A fresh
  clone has no credentials until you create that file locally from the
  example.
