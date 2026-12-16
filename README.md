# One Minute

A 79-second vertical (9:16) animated horror story made with **HTML canvas, CSS and JavaScript**, recreating the shot list, captions and timing of a reference short-form video.
Every frame is drawn in code. The music score is synthesised with the Web Audio API, and the narrator and the recorded sound effects come from ElevenLabs.

**Story:** *What do you do when a killer has seen you?* It's 3 AM. You and Mum are sitting by the window when, across the estate, a man kills his wife. He looks straight at you. You have one minute.
Rule one: kill the light. Rule two: don't wait to see if the door holds. Out of the window there is a ledge 30 cm wide, eleven floors up.

| Time | Section | Shots |
|---|---|---|
| 0:00 | The question | killer close-up, door, "1:00 minute" timer |
| 0:05 | 3 AM | the block, Mum and you by the window, the chain lock, looking across the estate |
| 0:16 | Across the estate | the murder in the lit window, "he looks straight at you", the mug smashes |
| 0:28 | Rule one | light switch, curtains, he counts the windows: your window, floor, block |
| 0:39 | Closer | Kestrel House entrance, stairs (floor 9), stairwell lights, floor 11, the knock |
| 0:51 | Rule two | the blows, the chain shakes, the door splits, Mum looks at the window |
| 1:02 | The ledge | freezing wind, the ledge, eleven floors of nothing, she steps out |
| 1:11 | Behind you | the door comes off its hinges, your hand on the wall, he looks down |

A UK flag and clock (3:00 → 3:01) sit top-left, and a **TIME LEFT** countdown starts at "You saw everything".
Bold word-by-word captions show key words in yellow and danger words in red. Each red word gets an impact sound.

## Watch it

Open `index.html` in Chrome, Edge or Firefox (or `npm run serve` and visit http://localhost:8080).
Press **Play with sound**. Space = play/pause, ←/→ = seek 2 s, F = fullscreen; the chapter buttons jump around the story.

## Export as a video

**In the browser:** click **● Record video with sound**. It plays once in real time and downloads `one-minute.mp4` (Chrome/Edge) or `.webm` (Firefox).
The panel also saves the soundtrack (`.wav`), the captions (`.srt`) and the current frame (`.png`).

**Frame-perfect MP4 (recommended):**

```bash
npm install && npx playwright install chromium
npm run render                       # -> out/one-minute.mp4 (1080x1920, 30 fps, H.264 + AAC) + out/one-minute.srt
node render.js --voice other.wav     # use a different narration/SFX track instead of audio/voice_sfx.wav
node render.js --from 45 --to 57 --out out/clip.mp4
node render.js --stills 2,17.9,44.5,73.4
```

Requires Node 18+ and `ffmpeg` on your PATH.

### Narration and sound effects

The film is narrated by an ElevenLabs voice ("Jack – Deep Dark Horror Narrator", model `eleven_v4`). It also uses recorded sound effects from ElevenLabs Sound Effects, layered on the synthesised score:
knife, distant scream, mug smash, light switch, curtains, main-door bangs, stairwell footsteps, the polite knock, door pounding with the chain, wood cracking, freezing wind, the door coming off its hinges, glitches and the final sting.

| File | What it is |
|---|---|
| `audio/narration.json` | the script: every sentence with the time it must start (the caption times) |
| `audio/raw/narr_a.mp3` | the single narration take from ElevenLabs |
| `audio/narration.wav` | that take cut into sentences and placed on the timeline |
| `audio/sfx/` | the generated sound effects (`alt/` holds alternative takes) |
| `audio/voice_sfx.wav/.mp3` | narration + effects on the timeline, ready to mix |
| `js/voice-data.js` | when the narrator speaks, so the music ducks under the voice |

To rebuild after changing the script or swapping a take:

```bash
python3 tools/align_narration.py audio/raw/narr_a.mp3 audio/narration.json audio/narration.wav
python3 tools/mix_voice_sfx.py
ffmpeg -y -i audio/voice_sfx.wav -b:a 160k audio/voice_sfx.mp3
npm run render                      # mixes score + voice/SFX, loudness-normalised to -14 LUFS
```

`node render.js --no-voice` renders with the synthesised score only.
In the browser player the narration plays in sync either way. To include it when recording from the page, open the page through `npm run serve`; opening it from a `file://` URL leaves the narration out of the recording.

## How it's built

```
index.html         player + export panel
js/core.js         THE TIMELINE: shot list, captions, every sound/picture cue, countdown
js/audio.js        synthesised score + SFX rendered once from the timeline (OfflineAudioContext)
js/characters.js   flat-vector cast: the killer (face + body), Mum, the girl, the wife, POV hand, knife, flag
js/scenes.js       the 42 shots, camera moves + shake, HUD, captions, glitch, film grain
js/app.js          playback, scrubbing, recording, hooks for render.js
render.js          headless Chrome -> ffmpeg exporter
```

- **One timeline.** Shots, captions, the stab, the mug smash, the light switch, knocks, blows, the door crack and the burst are all defined once in `TL`. The picture and the audio both read them, so they can't drift apart.
- **Deterministic.** `Film.render(ctx, t)` is a pure function of time (seeded noise, no `Math.random`). Preview, recording and export all produce the same frames.
- **Editing.** To retime anything, change the numbers in `TL`. To change wording, edit `TL.captions` (`*word` = yellow, `!word` = red). Each shot is one function in `js/scenes.js`.

---

# Room 9 (second film)

A second 78-second vertical story in the same format, set somewhere new: a **roadside motel at 2:47 AM**, with a cornfield behind it.
Open **`motel.html`**, or render it with `node render.js --page motel.html`, which writes `out/room-9.mp4` and `out/room-9.srt`.

**Story:** you and your big sister are stuck at a roadside motel after the car broke down. Across the parking lot, a man in a white mask walks into the office, and the night clerk never walks out.
He hears you. Rule one: go dark. He checks the doors: Room 12, 11, 10… then yours, and he has the key from the office.
Rule two: never stay where he expects you. Out through the tiny bathroom window, into the corn. Something in the corn is running too.

**Cast:** the big sister (green hoodie, curly ponytail), you (the kid in the yellow star tee), the night clerk, and **the Masked Man**.
He is an original slasher, not a copy of an existing film character: a dark hood, a cracked porcelain mask with slit eyes, grey work overalls and gloves.

Same narrator voice as One Minute, plus 11 new ElevenLabs sound effects: neon/crickets ambience, TV static, the struggle in the office, the remote cracking, TV and lamp off, door handles, the office key, the bathroom window, running through corn, the door kicked open, and the final crash.
The shots are timed to the narration's natural pacing.

```
motel.html                      the player page for Room 9
films/motel/core.js             timeline: shots, cues, captions cut from the narration timings
films/motel/sentences.js        sentence timings + caption markup (generated from the narration)
films/motel/characters.js       sister, kid, clerk, the Masked Man (mask close-up + full body)
films/motel/scenes.js           the 28 shots, HUD, captions, glitch, grain
films/motel/audio.js            synthesised score (shares the engine of js/audio.js)
films/motel/mix.py              narration + SFX mix -> films/motel/audio/voice_sfx.*
films/motel/audio/              narration take, aligned narration, sound effects
```

Rebuild the audio after edits:

```bash
python3 tools/align_narration.py films/motel/audio/raw/narr_a.mp3 films/motel/audio/narration.json films/motel/audio/narration.wav
python3 films/motel/mix.py
node render.js --page motel.html
```

---

# Parking Puzzles (five shorts)

Five original 9:16 top-down driving shorts (17–25 s each), in the style of "can you park it?" puzzle videos:
the car tries, crashes (red ✕, sparks, buzzer), **rewinds**, tries again and finally makes it (green ✓, "PERFECT!").
A steering wheel bottom-left turns with the front wheels, with a D/R gear indicator. Every picture is drawn in code and every sound is synthesised.

| File | Episode | What happens |
|---|---|---|
| `out/parking/ep1-parallel-park.mp4` | Parallel parking | between two police cars and the taxis: hits the taxi, then the police car, then parks |
| `out/parking/ep2-narrow-road.mp4` | Who goes first? | a road with two narrow sections: head-on crash, rewind, wait at the give-way line, go when it's your priority |
| `out/parking/ep3-red-vs-blue.mp4` | Red or blue? | two cars, two spots, drawn trails: red drives in forwards, blue reverses in. "Which car is you?" |
| `out/parking/ep4-garage.mp4` | Reverse into the garage | turns too early (jamb), too late (other jamb), then straight in |
| `out/parking/ep5-dead-end.mp4` | Turn around | a dead end: the U-turn fails, the three-point turn works |

Open `parking/index.html` to preview any episode in the browser, or render them all:

```bash
node parking/render.js        # all five -> out/parking/*.mp4 (1080x1920, 30 fps, H.264 + AAC, -14 LUFS)
node parking/render.js 3      # just episode 3
```

```
parking/sim.js        cars driven along Hermite "legs" from the rear axle; collision (SAT), takes, rewinds, edit
parking/episodes.js   the five layouts, the cars' paths for each attempt, and the edit (take / rewind / end card)
parking/draw.js       scenes, cars, HUD, ✕ / ✓, sparks, confetti, rewind effect, end cards
parking/audio.py      music loop + SFX from the event list: engine, screech, crash, buzzer, tape rewind,
                      parking-sensor beeps, gear clunks, horn, success chime, whooshes
parking/render.js     headless Chrome -> ffmpeg, two-pass loudness normalisation
```

Crashes are not scripted: each attempt is simulated, and the first frame where the car's outline touches anything becomes the crash.
To change an attempt, edit its legs in `episodes.js` (`to: [x, y, headingDeg]`, `dir: -1` to reverse, `v` speed in m/s).

---

# Name outro (glitch font-cycle)

A 4.9 s glitch logo outro for the name **guii1ltyy**: the name flickers through ~50 typefaces (blackletter, brush, graffiti,
mono, neon, barcode…) with bloom, white flashes, slice glitches, motion smears, a floor reflection, a datamosh finish and a
closing white iris, over an original dark phonk-style soundtrack (808 slides, cowbell, impacts on every flash, glitch ticks on every cut).

- `out/outro/guii1ltyy-outro.mp4`: 1080x1920 (9:16)
- `out/outro/guii1ltyy-outro-crop.mp4`: 1080x1158, the same framing as the reference clip
- `out/outro/guii1ltyy-outro-dots.mp4` / `-dots-crop.mp4`: the same outro with flashing white specks all over the
  screen (a burst right after every white flash, more on the glitch hits, a light dusting at the end), each bigger
  speck with a tiny crackle panned to where it pops up

```bash
node outro/render.js                  # guii1ltyy
node outro/render.js --dots           # flashing-dots version
node outro/render.js --name another   # any other name (combine with --dots)
```

Preview: open `outro/index.html` (add `?name=...`, and `&dots=1` for the dots layer). The cut list (one line per shot: font, size, bloom, glitch, flash…) is `S` in `outro/outro.js`,
the soundtrack is `outro/audio.py`, and the fonts (SIL OFL, from Google Fonts) are in `outro/fonts/`.
