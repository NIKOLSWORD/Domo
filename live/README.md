# Domo's live server

A small server on Cloudflare's free plan. It keeps a copy of what each person sees in Domo, answers phones at once and shows a quick change (list, notes, reminders, dates, bills) to the whole family in a moment. Then it passes the change on to Google.

Google stays the owner of the data. Whatever Google answers replaces the copy here. Voice, typed commands, receipts, meals and history still go to Google directly. If this server is gone, the app talks to Google as it always did.

- `worker.js`: the server. One small store (`Home`) per household.
- `changes.js`: the rules, how one change alters the data. The app uses the same text: after a change run `node tools/build-live.mjs`, which copies it into `index.html`.
- `wrangler.jsonc`: its settings. Nothing in this folder is secret.

## Put it live, once

1. This folder has to be on the `main` branch.
2. In the Cloudflare dashboard: **Workers & Pages**, **Create application**, **GitHub**, repository `Domo`.
3. Project name `domo-live`, root directory `live`, build command empty, deploy command `npx wrangler deploy`. **Save and Deploy**.
4. Cloudflare shows the address, `https://domo-live.<account>.workers.dev`. Opened in a browser it says "Domo live 1".
5. Put the address into `LIVE_URL` near the top of `index.html`, add this sentence to `privacy.html` under the one about the Google account (and today's date at its top), and release the app as usual: "With instant sharing on, a copy of what each family member sees in Domo is also kept in the app owner's Cloudflare account, so that changes reach everyone at once. A copy nobody uses for 30 days is deleted." The admin now has a switch in Menu, Preferences: "Instant sharing (trial)". For everybody else nothing changes.
6. When the trial went well, set `LIVE_ALL` to `true` and release again.

Two settings save needless builds, both under **Settings**, **Build**: build watch paths `live/*`, and preview builds off.

## Change it

1. Edit `worker.js` or `changes.js`, then `node tools/build-live.mjs` and, for the Android copy, `node tools/build-android.mjs`.
2. Test it. Nothing real is contacted. `LIVE_TOOLS` is a folder where `npm i miniflare` was run; the browser tests start from a folder where `playwright` is found.
   - `LIVE_TOOLS=… node tools/live-test.mjs`: the server alone with a made-up Google.
   - `LIVE_TOOLS=… node tools/live-app-test.mjs en` and `ru`: the app on several phones of a made-up family.
   - `LIVE_TOOLS=… node tools/live-app-test.mjs serve 6140`: the same family to try by hand, also in Safari.
3. Push to `main`. Cloudflare builds and starts the new version by itself. Phones connect again on their own.

If a phone with an older app could misunderstand the new server, raise `VERSION` in `worker.js` and `v` in the app together: phones that speak the old one then use Google directly until they have the new app.

## Undo

- One phone: turn the switch off in the menu.
- Everybody: set `LIVE_ALL` to `false`, or `LIVE_URL` to `''`, and release the app. Changes still on their way are delivered first.
- The server: a minute after the last phone is off, delete the Worker `domo-live` in Cloudflare. The stored copies go with it. Copies nobody uses for 30 days wipe themselves.

## What it keeps

Per household, each member's own copy of Domo's data exactly as Google sends it to that person. A login is kept only as a fingerprint; the login itself stays there while that phone is connected or its change is on the way. Only Google decides who belongs to a household: a login Google does not confirm gets nothing.

## Free plan

100,000 requests, 100,000 written rows and 13,000 GB-s a day. Above that Cloudflare answers with errors, not with a bill, and the app goes back to Google until midnight UTC. https://developers.cloudflare.com/durable-objects/platform/pricing/
