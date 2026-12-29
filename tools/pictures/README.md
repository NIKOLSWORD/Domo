# The pictures of the fridge, the food and the games

The fridge in the close view (`world/v1/cooler-*.webp`) and the 139 things a family buys (`world/v1/food2.webp`) are rendered with Blender from the
scripts in this folder, so that they have the same soft clay look as Domo. The fridge follows the family's own drawing of it.

| Picture | What it is |
|---|---|
| `cooler-open.webp` 964 x 1991 | the fridge without its doors: shelves, drawer, freezer |
| `cooler-up.webp`, `cooler-low.webp` | the two doors from outside |
| `cooler-up-in.webp`, `cooler-low-in.webp` | the two doors from inside |
| `food2.webp` 1920 x 1920 | 12 x 12 of 160 x 160; `PICS` in `index.html` names them in this order. New ones go to the end, so that the others keep their numbers. `listpics.py <folder with the large pictures> <index.html> <food2.webp> fridge` |
| `games2.webp` 1218 x 174 | the buttons under Play: snowballs, ball, high five, bubbles, fireworks, letters, words (order of `GAMES` in `world/src/scene.js`) |
| `list2.webp` 1344 x 1344 | the same things for the rows of the shopping list and for Domo's basket, 112 x 112 each, all about equally large and with a faint warm edge, so that milk and flour show on the light page. `listpics.py <folder with the large pictures> <index.html> <list2.webp>` |
| `splat.webp` 1152 x 384 | three snowballs that hit the glass of the screen |
| `news23.webp` 6336 x 176 | "New in Domo": Domo waving, the games, the fridge, Domo singing, the phone, Domo with his guitar, his bundle, the lamp, what grows beside him, Domo with pizza, his long arms, the cat with its wool, the cat, the robin with the bunny, a letter on its balloon, the tangerine tree, Domo reading with his glasses, Domo with his shopping basket, popcorn with socks and sugar, Domo with the minutes on his face, the Christmas tree, tree and Santa, the New Year card, pyjamas and raincoat, Domo with his newspaper, the grocer with the bellboy, Domo at the stove, a hug, the heap of leaves, the cake, the week in numbers, the broom, the jar, the food that goes first, Domo with bubbles that carry notes, three presents (numbers 0 to 35 in `NEWS` and `HOMENEWS` in `index.html`). Domo, the cat, the visitors and the fridge are cut out of the running app; the phone and the notes come from `news.py`, the bubbles from `bubbles.py <Domo cut out> <picture>` |
| `news21.webp`, `wear2.webp` | the pictures of the last version, for its pages that are still open; may go with the next release |
| `wait-still*.webp`, `wait-peek*.webp` | Domo before the 3D view is awake: `still` on Today, `peek` on the other pages, `-snow`, `-yule` for the holidays (the Christmas tree instead of the pole, Domo in his tree costume), `-wide` for wide phones and tablets, `-evening`, `-night`; photographed from the running app. On Today they only show until the phone has a photo of its own (`snap()` in `world/src/scene.js`, `SCN.photo` in `index.html`) |
| `finds-<page>.webp`, `../f1/<name>.webp` | what Domo brings home, a hundred things: the album's sheets (stickers of 200 x 200, four in a row) and each thing large (440 x 440). `finds.py` makes the pictures, `pack.py` cuts them to size; names, lines and special days are in `world/src/finds.js`. The large ones are not in the Android app: it loads them from the site |
| `grown2.webp` 1980 x 330 | what grows beside Domo, whole: snowman, fir tree, snowdrops, tulips, sunflower, pumpkin (order of `KINDS` in `world/src/grow.js`). Photographed from the running app with `picture()` in `world/src/domo-grow.js` |
| `wear3.webp` 2262 x 174 | the buttons under Dress and in the question on 31 December: Domo, Christmas tree, Santa, raincoat, pyjamas, sun hat, chef, party hat, grocer, bookkeeper, bellboy, writer, winter hat (order of `WEAR` in `world/src/scene.js`). Domo himself in each outfit, cut out of the running app |
| `cozy3.webp` 1740 x 174 | the buttons under Cozy: dance, guitar, tea, book, broom, then the fruit he juggles in winter, autumn, spring and summer, then his newspaper. All cut out of the running app (the things of `world/src/domo-hobby.js` and `world/src/domo-paper.js`), then laid out by `cozy.py <folder with the cut-outs> <cozy3.webp>` |
| `reel-<name>.webp` 2432 x 1520 | the moving pictures in his newspaper: sixteen frames of 608 x 380, four in a row, eight a second (`world/src/domo-paper.js` shows them in his hands, `.np-film` in `index.html` on the large page). Filmed in the running app: hello, basket, rain, frost, party, cook, cat, tree, heat (which one belongs to which story: `issue()` in `world/src/paper.js`) |
| `today.webp` 870 x 174 | "Today with Domo", the five small pictures in a visit: bundle, letters, words, treat, tree (order of `KINDS` in `world/src/today.js`); the last one is also the button "Our tree". `today.py` lays them out |
| `talk.webp` 2610 x 174 | what Domo tells: our day, the list, a reminder, a bill, dinner, a birthday, a note, sun, cloud, rain, snow, storm, fog, wind, something to say (order of `ORDER` in `talk.py`, numbers in `PIC` and `SKY` in `world/src/talk.js`). `talk.py` makes and packs them |
| `snacks4.webp` 3480 x 174 | the buttons under Feed: twenty snacks in the order of `FOOD` in `world/src/scene.js`; the last eleven are the app's own 3D snacks (`world/src/domo-snack.js`), laid out by `snacks.py`; the tangerine was added by `today.py`, the gingerbread house at the end was cut out of the running app |
| `gift.webp` 136 x 136 | a present, for the day's five small pictures while presents lie under the Christmas tree (`world/src/today.js`). Cut out of the running app (`world/src/domo-gift.js`) |
| `parcel.webp` 1500 x 660 | the presents that the family sends each other (`GIFTS` in `index.html`): five boxes, above without their lid, below the lid alone, so that it can fly off. Photographed in the running app by `boxes.mjs`, laid out by `parcel.py` |
| `card.webp` 174 x 174 | the button "New Year card" under Cozy: Domo with his banner, a small picture of the card itself (`world/src/domo-card.js`) |
| `kitty3.webp` 1914 x 174 | the buttons under Friends: wool, firefly, milk, fish, cuddle (order of `CAT` in `world/src/scene.js`), then what the visitors eat: seeds, carrot, peas, apple, fly, cookie (order of `PALS` in `world/src/guests.js`). Cut out of the running app (`world/src/domo-kitty.js`, `domo-guests.js`) and laid out by `kitty.py <folder with the cut-outs> <kitty3.webp>` |
| `pals.webp` 1980 x 330 | the six visitors, in the album and on the buttons that call them: robin, bunny, duckling, hedgehog, frog, owl (order of `PALS` in `world/src/guests.js`). Cut out of the running app and laid out by `pals.py <folder with the cut-outs> <pals.webp>` |

## The coats of the cat and the visitors

`coat-<name>.webp` is the painted skin of a small animal: for every part two round pictures, the front half and the back half, laid out as `FORMS[name].coat` in `world/src/domo-forms.js` says. They are painted from the character sheets: `coats.mjs <name> <folder for the maps> [part,part]` works out where every point of the skin lies, `coats.py <folder with the cut-out drawings> <maps> <out> <name>` takes the colours from the drawings seen from the front, the side and the back. `sheets.py` holds what is known of each drawing: its scale, what hides what, which colours are laid on by rule. The family's cat sheet is theirs and not in here; `ref/cat-turn.jpg` shows our own cat.

## Making them again

`pip install bpy numpy pillow` (Blender as a Python package), then

    python3 fridge.py <folder> <pixels> <samples> [part]
    python3 food.py <folder> <pixels> <samples> <names, or all> [k/n]
    python3 games.py <folder> <pixels> <samples> <names, or all>
    python3 news.py <folder> <pixels> <samples> phone|tune|all
    python3 splat.py <picture.webp> <size of one>        (no Blender; needs scipy)

`k/n` splits the work among several processes. Then crop the fridge to its box (964 wide), lay the foods out in the order of `PICS`, and
save everything as WebP. A picture that changes after a release needs a new name or folder: phones keep these files for good.

`world/src/cooler.js` holds the places inside the fridge (where a shelf ends, where a door turns), in pixels of `cooler-open.webp`.
Which picture belongs to which word is decided by `LARDER` in `index.html`; `node tools/larder-test.mjs` checks 329 names in two languages.
