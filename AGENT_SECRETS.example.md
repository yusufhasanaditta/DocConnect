# AGENT SECRETS — template

Copy this file to `AGENT_SECRETS.md` in the same folder and paste in your own
tokens. **`AGENT_SECRETS.md` is gitignored and must never be committed.**

Confirm it is ignored before you do anything else:

```bash
git check-ignore -v AGENT_SECRETS.md   # must print a match
```

Each developer keeps their own tokens. Do not share or copy someone else's —
see §8 of `HANDOVER.md` for why, and for how to get your own access.

---

## GitHub Token

Create at <https://github.com/settings/tokens> with **`repo`** scope.
You need to be a collaborator on `yusufhasanaditta/DocConnect` first.

```
ghp_REPLACE_WITH_YOUR_OWN_TOKEN
```

## Vercel Token

Create at <https://vercel.com/account/tokens>.
You need to be a member of the `workteammeebostudio-9642s-projects` team first.

```
vcp_REPLACE_WITH_YOUR_OWN_TOKEN
```

---

## Notes

- Write this file as **plain UTF-8**. The original was saved partly in UTF-16,
  which truncates the token when read and makes every API call fail with 401.
- Never echo a token into terminal output, a log, a commit message or a tracked
  file. Filter it when pasting command output:

  ```bash
  ... 2>&1 | sed -E 's#(ghp|vcp)_[A-Za-z0-9]+#\1_***#g'
  ```

- If a token leaks, revoke it immediately at the links above and issue a new
  one. Because tokens are per-person, only that one developer is affected.
