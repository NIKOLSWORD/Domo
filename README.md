# Nest
Telegram Mini App for the Nest family group (DOMO bot).

## How this folder is put together
- `index.html` is the app (website and Telegram). Edit it directly, then raise `APP_VERSION` in it and `CACHE` in `sw.js`.
- `world/src/` is the 3D view: Domo, the cat, the lamps, the weather, the fridge. After a change run `node tools/build-world.mjs`: it writes `world/<name>-<hash>.js` and puts the names into `index.html` and `sw.js`. Pictures are in `world/v1/`.
- `android/` is the copy the Android app downloads. Never edit it by hand: run `node tools/build-android.mjs` after every change. It says so when a line of `index.html` got lost on the way.
- `live/` is a small server for Cloudflare that shares quick changes at once. While `LIVE_URL` in `index.html` is empty it is not used. See `live/README.md`.
- Hugs travel as notes that begin with 🤗: an older app shows them as notes, this one lets Domo bring them (`HUGS` in `index.html`, `world/src/hug.js`). Cooking keeps its step and its timers on the phone (`nest_cook`, `world/src/kitchen.js`).
- Hide and seek: `world/src/hide.js` keeps the rounds, the hints and the closing eyes, `world/src/domo-hide.js` knows the hiding places and every way home (none of them may touch the lamp, the cat or the plants). Only the best time and the number of games stay on the phone (`nest_hide`).
- `node tools/actions.mjs en` and `ru` test the app with a made-up family. Serve the folder on port 5180 first. Nothing reaches the real server.
- `main` is live: a push reaches the website in about a minute, and phones the next time they open Domo.
