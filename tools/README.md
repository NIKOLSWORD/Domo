# Release tools

- `check.mjs`: opens every tab, form and menu in Chrome and WebKit (Safari's engine), in English and Russian, and reports script errors, "undefined" text, overflow, unnamed buttons and small tap targets. See the header of the file for usage.
- `actions.mjs`: does what a person does (adds and ticks items, approves, moves between pages, signs out, a child's account, an empty home) and checks the result.
- `door.mjs`: a made-up server that decides who gets in (invitations, "Invite only", people who are shut out) and visitors with a browser of their own. The part "invitations" in `actions.mjs` uses it.
- `fixture.demo.mjs`: a made-up family. Both checks use it when there is no `fixture.local.json`, so they run on any computer.
- `fixture.local.json`: recorded server answers the check runs against. It holds real family data, so it is git-ignored. To record it, open the connected app in a browser, run `tools/record.js` in the console, visit every tab, then save `copy(JSON.stringify(__fx))` into this file.
- `build-live.mjs`, `live-test.mjs`, `live-app-test.mjs`, `live-google.mjs`: the live server's rules, its tests and a made-up Google. See `live/README.md`.
