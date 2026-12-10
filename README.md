# PL400.WBSps.ca

The **PL400** cart player of the Ward-Beck XTM: four carts on one module, in the CARTS rack (the footer's TONES drop-up).

| Part | What it does |
|---|---|
| Red selector | Each cart's track on a two-row red dot-matrix screen. A click opens the library to pick another (written into the playlist at that cart's place). Green while the cart plays. |
| PLAY key | The cart's place in the playlist on its cap. Pressed: the track plays from the top. Pressed again: it stops. Lit while it plays; **blinks in its last 10 %**. |
| LOOP key | Beside PLAY. Latched: at its end the cart starts again. |
| Top screw | The next four tracks of the playlist (round to the start after the last). |

The four carts are summed into one stereo 48 kHz flow, `wbs-carts-pl400-<n>`, with its own AES67 transmitter.

| File | |
|---|---|
| `web/PL400.ts` | the face (`pl400Html`, `paintPl400`) |
| `web/carts.ts` | the client of the Audio Tap's `/api/carts` ([Cart-Library.WBSps.ca](https://github.com/WardBeckSystems/Cart-Library.WBSps.ca) `rust/`), shared with [Cart-Library.WBSps.ca](https://github.com/WardBeckSystems/Cart-Library.WBSps.ca) |
| `web/pl400.css` | its look; theme rules live in the XTM's `css/themes/` |

The XTM stands eight PL400s after the cart LIBRARY (`src/views/carts-view.ts`). The Audio Tap plays the files: the
library folder is `~/Music/Carts` (or `WBS_CARTS_DIR`); WAV, AIFF, FLAC, MP3, AAC / M4A, ALAC and Ogg Vorbis.

Test procedure and link check: [TEST.md](TEST.md).

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (1@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
