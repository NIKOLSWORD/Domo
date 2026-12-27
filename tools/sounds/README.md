# Domo's sounds

Everything Domo plays is in `world/s1/`, and what came later in `world/s3/` to `world/s14/`. Apart from his sentences (`s6`) these are packs, each one MP3 with many short sounds. `SND.at.ui` in `index.html` and `MAP` in
`world/src/domo-sound.js` say where each sound begins and how long it is (seconds). Every pack starts with a click, so the app can
measure where a phone's decoder really starts. The three `voice-*.wav` files are the short signals of the microphone.

| Pack | What is in it | When it is loaded |
|---|---|---|
| `ui` | the small kalimba and soft wood for buttons, ticks, money, notes, "Domo thinks" | after the page is open |
| `domo` | his voice, steps in grass and snow, his things, the cat's meow | with the 3D Domo |
| `party` | fireworks, Jingle Bells on the kalimba | when they are needed |
| `storm`, `rain`, `wind`, `birds`, `night`, `fire` | nature around him | when they are needed |
| `hobby`, `treats` (`s3`) | his guitar and book; his later snacks and the banana peel | in a visit |
| `pets` (`s4`) | the cat at play, the animals that visit, his elbows sliding open and shut | in a visit; on Today with the first long reach |
| `road` (`s8`) | the way to work: his little car, its horn and the brakes | before he shows the minutes |
| `yule` (`s9`) | the holidays: presents that rattle, a lid coming off, the golden bell on the Christmas tree, sparklers, "nooo" and "ho ho ho" | from the first to the last day of the holidays |
| `paper` (`s10`) | "Domo News": shaken open, two page turns, folded up, and the rolled-up one that he catches in the morning | before Domo or the cat reads it |
| `cook` (`s11`) | the kitchen: the timer that rings, the knife on the board, things set down, a splash in the soup, the whisk, the spoon on the rim, fingers that wait, the lid | with the first timer or at the stove |
| `hug` (`s12`) | a hug from the family: a heart that floats down, is caught and glows, felt that is squeezed, a heart that flies off, and what Domo hums while he holds you | before he brings a hug or sends one |
| `cake` (`s13`) | the birthday cake: a waltz of our own with music box and "la la la", a match, a candle that catches, one that goes out, Domo's long breath | when somebody lights the cake |
| `jar` (`s14`) | the savings jar: glass set down, coins on glass, coins on coins, a shake of the full jar, a handful taken out | when somebody opens the savings |
| `song` (`s15`) | the bubble game: one glockenspiel bar, moved up to every note of the tune, and the tunes of day, night and birthday played whole, with bells, a soft bass and Domo's "la la la" (in the holidays he takes `jingle` from the pack `party`) | when the bubble game starts |
| `cat` (`s7`) | the cat's purr, two stretches that lie over each other as long as it lasts, and its four trills | with the 3D Domo |
| `abc-en`, `abc-ru` (`s5`) | the letters, one after the other, in Domo's speaking voice | when a letter is near |
| `say-en`, `say-ru` (`s5`) | the words of the word game | with the word game |
| `talk-en`, `talk-ru` (`s6`) | 434 whole sentences: a table (`.json`: text, bytes, milliseconds) and one file (`.bin`) of small MP3s, one for each sentence; only the one he is about to say is unpacked | when he knows the letters of at least one of them. The Android app loads them from the site and keeps them |

## Rules the app follows

- Nothing sounds around Domo while somebody speaks to him or the page is hidden.
- He never says his own name while the wake word is being listened for.
- On Today he only answers a touch (6.5 seconds). In a visit everything has its sound. At night all of it is quieter.
- He says a sentence only when he has learned every letter in it (`tongue.js`). Names of people stand on the screen but are never spoken by him.
- Notes, answers and typed words are read by a voice that the phone has on board (`aloud.js`), never by one that needs a server. Without such a voice the buttons for it are not there.
- Menu → Preferences: Sounds; Domo's voice and sounds. Where a phone can vibrate: Vibration off, soft, medium, strong (`FEEL` in `index.html`).

## Making them again

The scripts need the recordings below, `flite` (voice `slt`) and the Python packages `numpy`, `scipy`, `soundfile`, `pyworld`:
`SND=<folder with the recordings> python3 final.py` writes the packs and `map.json`.
`SND=<folder> GTR=<folder with the guitar's notes> python3 hobby.py` writes `world/s3/hobby.mp3`: Domo's guitar and the pages of his book.
The tune is his own (`MEL` and `BASS`, six bars of 6/8); every note of it is a recorded one from the free guitar below. `TUNE` in
`world/src/domo-hobby.js` and `MAP.hobby` in `world/src/domo-sound.js` hold its times.
`SND=<folder> python3 treats.py` writes `world/s3/treats.mp3`: what is heard while he eats his ten later snacks, and what his banana peel does (`TREAT` in
`world/src/domo-sound.js` says when). His own voice, the kettle, the flame, the seeds and the telephone are computed; the crisp bites and
the popcorn are cut from the recordings `3-169907-A-29` and `4-117627-A-25`.
`SND=<folder> python3 road.py` writes `world/s8/road.mp3`: the car, the horn and the brakes of his way to work. All of it is computed or hummed in his own
voice (`MOVES.road` in `world/src/domo-road.js` shows it).

`SND=<folder> python3 yule.py` writes `world/s9/yule.mp3`: everything around the Christmas tree and the last day of the year
(`world/src/domo-gift.js`, `world/src/domo-eve.js`). Computed in the same way, no recordings.
`SND=<folder> python3 pets.py` writes `world/s4/pets.mp3` and the times for `MAP.pets`. It needs the folder `el/` with the generated takes below; they
are not in this repository. The whistle, the wool, the bowl, the beaks and the sliding elbows are computed.
`SND=<folder> python3 cat.py` writes `world/s7/cat.mp3` and the times for `MAP.cat`. It needs the folder `purr/` with the generated takes below; they are
not in this repository. The purr's low hum is lifted into what a phone's speaker can play, and its beat is evened out only as far as a cat still sounds like a cat.
`SND=<folder> python3 paper.py` writes `world/s10/paper.mp3` and the times for `MAP.paper`. It needs the folder `paper/` with the generated takes below; they
are not in this repository. (Paper that is only computed, thousands of tiny clicks, sounds like a fire.)
`SND=<folder> python3 cook.py` writes `world/s11/cook.mp3` and the times for `MAP.cook`. It needs the folder `cook/` with the generated takes below; they
are not in this repository. Timer, splash, spoon, lid and fingers are computed. (Computed simmering sounds like a drum machine, so the soup is silent.)
`SND=<folder> VOC=<folder with the recordings> python3 speech.py abc [en|ru]` writes the letters and words, `… speech.py talk [en|ru]` the sentences of
`lines.json`. The recordings are not in this repository. The voice is made small by moving its pitch and its mouth apart (`VOICE`, `STEADY`, `CLEAR`), so the words stay clear.
`SND=<folder> python3 hug.py` writes `world/s12/hug.mp3` and the times for `MAP.hug`. Everything in it is computed.

`SND=<folder> python3 cake.py` writes `world/s13/cake.mp3` and the times for `MAP.cake`. The waltz (eight bars, melody and basses in `SONG` and `BASS`) and the candle's note are computed; match, puff and breath start from three ElevenLabs sound effects (`match-c`, `breath-b`, `breath-c` in `<folder>/cake`), made for Domo.
`SND=<folder> python3 jar.py` writes `world/s14/jar.mp3` and the times for `MAP.jar`. Everything in it is computed.
`SND=<folder> python3 song.py` writes `world/s15/song.mp3` and the times for `MAP.song`. Everything in it is computed; the tunes are old ones that belong to nobody (Twinkle, Ode to Joy, Happy Birthday), the same notes as `TUNES` in `world/src/scene.js`. The bar rings high on purpose: a phone's loudspeaker hardly plays anything below 600 Hz.
A changed sound after a release goes into a new folder (next: `world/s16/`): phones keep the files of a folder for good.
Every sound needs a name of its own across all packs: `node tools/build-world.mjs` stops when two packs use the same one.

## Where the sounds come from

Domo's voice is shaped from the free `flite` voice `slt` (Carnegie Mellon University, Language Technologies Institute). The kalimba, wood,
twinkles and most of his things are computed. "Jingle Bells" (James Pierpont, 1857) is in the public domain.

What he says in words was spoken once with the family's own ElevenLabs plan (`eleven_v4`; a stuffed-animal voice for English, a fairy's for Russian), then cut and made small.

Generated with the family's own ElevenLabs plan (`eleven_text_to_sound_v3`), then cut, cleaned and tuned by `pets.py`. What was asked for:
the cat (a short friendly chirrup, a tiny sneeze, a squeaky yawn, lapping water), wings taking off, a duckling's peeps and its hop into a puddle,
a tree frog's ribbit, a wet nose sniffing, a ball rolling over dry leaves, a rabbit nibbling a carrot, two owls.
By `paper.py`: a newspaper that is folded together, a page that crinkles while it is turned, and a rolled-up paper that smacks softly into a palm.
By `cook.py`: a small knife that slices a raw carrot on a wooden board, and a hand whisk in a ceramic bowl.
By `cat.py`: a relaxed cat purring close to the microphone, and a cat's short friendly trills. (The first purr came from a recording of a person snoring, and sounded like one.)

Real recordings, all CC0 or public domain:

- Guitar: "Spanish classical guitar" by roberto@zenvoid.org for the FreePats project (2019, CC0),
  https://github.com/freepats/spanish-classical-guitar
- Birds: kvgarlic (CC0). Wind: felix.blume (CC0). Fireplace: ezwa (public domain). Summer night: Lisa Redfern (public domain).
  All four as collected by the app Blanket, https://github.com/rafaelmardojai/blanket
- `1-160563-A-48`: clip derived from Fireworks July 3, 2012 (http://www.freesound.org/people/daveincamas/sounds/160563/) by daveincamas [CC0]
- `1-17808-A-12`: clip derived from Foc.WAV (http://www.freesound.org/people/Everard/sounds/17808/) by Everard [CC0]
- `2-110011-A-5`: clip derived from cat meow (http://www.freesound.org/people/tuberatanka/sounds/110011/) by tuberatanka [CC0]
- `2-117615-B-48`: clip derived from Fireworks - explode and fizz.wav (http://www.freesound.org/people/soundmary/sounds/117615/) by soundmary [CC0]
- `2-117625-A-10`: clip derived from Tent - int - rain on canvas.wav (http://www.freesound.org/people/soundmary/sounds/117625/) by soundmary [CC0]
- `2-76408-B-22`: clip derived from Clap.mp3 (http://www.freesound.org/people/therabidfrog/sounds/76408/) by therabidfrog [CC0]
- `3-145387-A-29`: clip derived from SwallowingLiquid.aif (http://www.freesound.org/people/timgormly/sounds/145387/) by timgormly [CC0]
- `3-169907-A-29`: clip derived from Eating Oatmeal (http://www.freesound.org/people/qubodup/sounds/169907/) by qubodup [CC0]
- `3-249913-A-25`: clip derived from walking slow on the street (http://www.freesound.org/people/hintringer/sounds/249913/) by hintringer [CC0]
- `3-94342-A-25`: clip derived from Fotsteg i på våta löv.wav (http://www.freesound.org/people/Ryding/sounds/94342/) by Ryding [CC0]
- `3-94343-A-25`: clip derived from Fotsteg på asfalt.wav (http://www.freesound.org/people/Ryding/sounds/94343/) by Ryding [CC0]
- `3-94344-A-25`: clip derived from Fotsteg på grus.wav (http://www.freesound.org/people/Ryding/sounds/94344/) by Ryding [CC0]
- `4-117627-A-25`: clip derived from footsteps - gravel pavement.wav (http://www.freesound.org/people/soundmary/sounds/117627/) by soundmary [CC0]
- `4-117630-A-25`: clip derived from footsteps woodland.wav (http://www.freesound.org/people/soundmary/sounds/117630/) by soundmary [CC0]
- `4-161519-A-19`: clip derived from 20120720Thunder.wav (http://www.freesound.org/people/daveincamas/sounds/161519/) by daveincamas [CC0]
- `4-183882-A-28`: clip derived from snoring 04.01.11.wav (http://www.freesound.org/people/toiletrolltube/sounds/183882/) by toiletrolltube [CC0]
- `5-177614-A-5`: clip derived from 02 Cat Miauing (http://www.freesound.org/people/aminut/sounds/177614/) by aminut [CC0]
- `5-214759-A-5`: clip derived from Cat meowing x5 (http://www.freesound.org/people/peridactyloptrix/sounds/214759/) by peridactyloptrix [CC0]
- `2-122616-A-14`: clip derived from Song thrush (pevchiy drozd) (http://www.freesound.org/people/urupin/sounds/122616/) by urupin [CC0]
- `3-181132-A-14`: clip derived from bird chirps.wav (http://www.freesound.org/people/keweldog/sounds/181132/) by keweldog [CC0]
- `4-188293-A-15`: clip derived from Water Drop (http://www.freesound.org/people/willstepp/sounds/188293/) by willstepp [CC0]
