# Test: PL400

The cart player: four carts on one module, eight PL400s in the CARTS rack.

## Automated

From the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca), where this repo is a submodule):

```sh
node tools/module-test.mjs PL400.WBSps.ca
```

It runs what [test/module-test.json](test/module-test.json) lists:

- links: every link in this repo's Markdown and HTML resolves, files tracked by git, `#anchors` on their headings
- browser: the XTM built and opened headless, TONES → CARTS pressed: at least 9 modules; PL400 shown; no part spilling out of a module, no script error
- api (when the Tap answers on :8467, GET only): `/api/carts` answers 200 JSON with the listed keys

Exit 0: every part passed or was skipped. A failure says why under the summary table; the screenshot is in the scratch folder.

## By hand

Start the Audio Tap (`http://localhost:8467`) and open the XTM.

1. Open TONES → CARTS. Each PL400 shows four carts on its red screens.
2. Click a cart's screen: the library opens; pick a track: it is written into the playlist at that place.
3. Press PLAY: the cart plays from the top (green screen, lit key); it blinks in its last 10 %. Press again: it stops.
4. Latch LOOP: at its end the cart starts again.
5. Turn the top screw: the next four tracks of the playlist.

## Links

[.github/workflows/links.yml](.github/workflows/links.yml) checks every Markdown link on each push, pull request and weekly
(two at a time; a 429 counts as fine). Outside links from here: add `--external` to the command above.
