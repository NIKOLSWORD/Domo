# The pictures of the fridge and the food

The fridge in the close view (`world/v1/cooler-*.webp`) and the 102 foods (`world/v1/food.webp`) are rendered with Blender from the
scripts in this folder, so that they have the same soft clay look as Domo. The fridge follows the family's own drawing of it.

| Picture | What it is |
|---|---|
| `cooler-open.webp` 964 x 1991 | the fridge without its doors: shelves, drawer, freezer |
| `cooler-up.webp`, `cooler-low.webp` | the two doors from outside |
| `cooler-up-in.webp`, `cooler-low-in.webp` | the two doors from inside |
| `food.webp` 1920 x 1440 | 12 x 9 foods of 160 x 160; `PICS` in `index.html` names them in this order |

## Making them again

`pip install bpy numpy pillow` (Blender as a Python package), then

    python3 fridge.py <folder> <pixels> <samples> [part]
    python3 food.py <folder> <pixels> <samples> <names, or all> [k/n]

`k/n` splits the work among several processes. Then crop the fridge to its box (964 wide), lay the foods out in the order of `PICS`, and
save everything as WebP. A picture that changes after a release needs a new name or folder: phones keep these files for good.

`world/src/cooler.js` holds the places inside the fridge (where a shelf ends, where a door turns), in pixels of `cooler-open.webp`.
Which picture belongs to which word is decided by `LARDER` in `index.html`; `node tools/larder-test.mjs` checks 329 names in two languages.
