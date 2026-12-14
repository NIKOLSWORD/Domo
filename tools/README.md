# Release tools

- `check.mjs`: opens every tab, form and menu in Chrome and WebKit (Safari's engine), in English and Russian, and reports script errors, "undefined" text, overflow, unnamed buttons and small tap targets. See the header of the file for usage.
- `fixture.local.json`: recorded server answers the check runs against. It holds real family data, so it is git-ignored. To record it, open the connected app in a browser, run `tools/record.js` in the console, visit every tab, then save `copy(JSON.stringify(__fx))` into this file.
