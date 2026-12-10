/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (1@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * PL400 cart player (user, 2026-12-06: "a module called PL400 … 4 buttons with a red selector box for playing files.
 * playing the button starts it … then stops it. there is a loop button beside it. and it blinks when 10% left";
 * "clicking the screw at the top changes the audio tracks it is playing back").
 *
 * Four carts, top to bottom, each:
 *   the red selector   a two-row red dot-matrix screen, the cart's track; a click opens the library to pick another
 *                      (written into the playlist at this cart's place); green while it plays
 *   PLAY               the cart's key, its place in the playlist on the cap: pressed, the track plays from the top;
 *                      pressed again, it stops. Lit while it plays; blinking in its last tenth
 *   LOOP               latched: at its end the cart starts again
 * The top screw moves the module on four tracks in the playlist (round to the start after the last).
 *
 * Its four carts are summed into one stereo flow, wbs-carts-pl400-<n>, with its own AES67 transmitter (the TAP).
 */

import { carts, ending, CARTS, type Player } from './carts';
import { setDotName } from '../../src/views/xtm/lib/dot-name';

const esc = (v: unknown) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
/** the screen's characters a row */
export const PL_COLS = 8;

function cartHtml(m: number, p: Player, c: number): string {
  const k = p.carts[c]!, place = p.offset + c + 1, on = carts.online;
  const what = k.track ? `${k.name}${k.error ? ` · ${k.error}` : ''}` : 'empty: click to pick a track';
  return `<div class="wbs-mod-grp pl-cart" data-pl-cart="${m}:${c}">
      <span class="dm-name pl-scr" role="button" tabindex="0" aria-haspopup="listbox" data-pl-pick="${m}:${c}" aria-label="${esc(`PL400 #${m + 1} cart ${c + 1}: ${what}`)}" title="${esc(what)}"></span>
      <div class="pl-keys">
        <button type="button" class="wbs-key pl-play" data-pl-play="${m}:${c}" aria-pressed="false"${on && k.track ? '' : ' disabled'} title="${esc(k.track ? `PLAY ${k.name}: from the top; again to stop` : 'an empty cart')}">${place}</button>
        <button type="button" class="wbs-key pl-loop${k.loop ? ' active' : ''}" data-pl-loop="${m}:${c}" aria-pressed="${k.loop}"${on ? '' : ' disabled'} title="LOOP: at its end the cart starts again">LOOP</button>
      </div>
    </div>`;
}

export function pl400Html(m: number): string {
  const p = carts.s.modules[m]!;
  const n = carts.s.tracks.length;
  return `<section class="wbs-mod pl400-mod" data-pl="${m}" aria-label="PL400 cart player #${m + 1}" title="${esc(`PL400 #${m + 1}: four carts on ${p.flow} (stereo)${carts.online ? '' : ' · start the Ward-Beck Audio Tap: it plays the carts'}`)}">
    <div class="wbs-mod-top"><span>WBS</span><button type="button" class="wbs-screw pl-screw" data-pl-screw="${m}" aria-label="${esc(`PL400 #${m + 1}: the next four tracks`)}" title="${esc(`The next four tracks (now ${p.offset + 1}-${p.offset + CARTS} of ${n})`)}"${carts.online ? '' : ' disabled'}></button><span>PL400</span></div>
    ${Array.from({ length: CARTS }, (_, c) => cartHtml(m, p, c)).join('')}
    <div class="wbs-mod-does">CART PLAYER</div>
  </section>`;
}

/** The screens and lamps, every answer of the TAP: green and lit while playing, the key blinking in the last tenth. */
export function paintPl400(root: ParentNode, m: number): void {
  const p = carts.s.modules[m]!;
  p.carts.forEach((k, c) => {
    const id = `${m}:${c}`;
    const scr = root.querySelector<HTMLElement>(`[data-pl-pick="${id}"]`);
    const text = k.track ? (k.ready || k.error ? k.name : 'LOADING') : '';
    const look = `${text}|${k.playing}`;
    if (scr && scr.dataset.dm !== look) { scr.dataset.dm = look; setDotName(scr, text, PL_COLS, k.playing ? 'green' : 'red', 2); }
    const play = root.querySelector<HTMLElement>(`[data-pl-play="${id}"]`);
    if (play) {
      play.classList.toggle('active', k.playing);
      play.setAttribute('aria-pressed', String(k.playing));
      play.classList.toggle('pl-ending', ending(k));
    }
  });
}
