# Nest
Telegram Mini App for the Nest family group (DOMO bot).

## How this folder is put together
- `index.html` is the app (website and Telegram). Edit it directly, then raise `APP_VERSION` in it and `CACHE` in `sw.js`.
- `world/src/` is the 3D view: Domo, the cat, the lamps, the weather, the fridge. After a change run `node tools/build-world.mjs`: it writes `world/<name>-<hash>.js` and puts the names into `index.html` and `sw.js`. Pictures are in `world/v1/`.
- `android/` is the copy the Android app downloads. Never edit it by hand: run `node tools/build-android.mjs` after every change.
- `live/` is a small server for Cloudflare that shares quick changes at once. While `LIVE_URL` in `index.html` is empty it is not used. See `live/README.md`.
- `node tools/actions.mjs en` and `ru` test the app with a made-up family. Serve the folder on port 5180 first. Nothing reaches the real server.
- `main` is live: a push reaches the website in about a minute, and phones the next time they open Domo.
