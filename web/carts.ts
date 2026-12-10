/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The CARTS rack's client: the TAP plays the carts (Cart-Library.WBSps.ca/rust, /api/carts). The LIBRARY is a folder of audio files
 * (~/Music/Carts); a PLAYLIST lays its tracks across the eight PL400s, four carts each, in order; each PL400's top
 * screw moves it on four tracks. SAVE keeps the playlists in the TAP's carts.json.
 *
 * Polled five times a second while the rack shows; a change is sent and the TAP's answer is the new state.
 */

import { ShownTimer } from '../../src/modules/visible-loop';

const DAEMON = 'http://localhost:8467';

export interface Cart { track: string; name: string; secs: number; pos_s: number; playing: boolean; loop: boolean; ready: boolean; error: string }
export interface Player { flow: string; offset: number; carts: Cart[] }
export interface LibTrack { path: string; name: string; secs: number }
export interface Carts {
  dir: string; library: LibTrack[]; playlists: string[]; current: string; dirty: boolean; tracks: string[];
  modules: Player[]; error: string;
}

export const MODS = 8;
export const CARTS = 4;

const blankCart = (): Cart => ({ track: '', name: '', secs: 0, pos_s: 0, playing: false, loop: false, ready: false, error: '' });
const blank = (): Carts => ({
  dir: '', library: [], playlists: [], current: '', dirty: false, tracks: [], error: '',
  modules: Array.from({ length: MODS }, (_, m) => ({ flow: `wbs-carts-pl400-${m + 1}`, offset: m * CARTS, carts: Array.from({ length: CARTS }, blankCart) })),
});

/** The last tenth of a playing cart (user, 2026-12-06: "it blinks when 10% left"). */
export const ending = (c: Cart): boolean => c.playing && c.secs > 0 && c.secs - c.pos_s <= c.secs * 0.1;

/** A library track's name, from its path. */
export const nameOf = (s: Carts, path: string): string =>
  s.library.find((t) => t.path === path)?.name ?? path.replace(/^.*\//, '').replace(/\.[^.]+$/, '');

/** m:ss */
export const clock = (secs: number): string => {
  const t = Math.max(0, Math.round(secs));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

class CartsClient {
  s: Carts = blank();
  online = false;
  /** bumped on every answer (the lamps); `shape` only when something but the playheads moved (a redraw) */
  stamp = 0;
  private shape = '';
  private listeners = new Set<() => void>();
  private timer = new ShownTimer(200, () => void this.poll());
  private busy = false;

  onChange(cb: () => void): void { this.listeners.add(cb); }
  private emit(): void { this.listeners.forEach((cb) => cb()); }
  watch(el: Element): void { this.timer.watch(el); }

  private take(d: Partial<Carts>): void {
    this.s = { ...blank(), ...d } as Carts;
    this.online = true;
    this.stamp++;
    const shape = JSON.stringify([this.s.library, this.s.playlists, this.s.current, this.s.dirty, this.s.tracks, this.s.error,
      this.s.modules.map((m) => [m.offset, m.carts.map((c) => [c.track, c.loop, c.ready, c.error])])]);
    if (shape !== this.shape) { this.shape = shape; this.emit(); }
  }

  private async poll(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      this.take(await (await fetch(`${DAEMON}/api/carts`, { cache: 'no-store' })).json());
    } catch {
      if (this.online || !this.shape) { this.online = false; this.s = blank(); this.shape = 'off'; this.stamp++; this.emit(); }
    } finally {
      this.busy = false;
    }
  }

  /** Send a change; the answer is the new state (a refusal: nothing changes). */
  async send(body: Record<string, unknown>): Promise<void> {
    if (!this.online) return;
    try {
      const r = await fetch(`${DAEMON}/api/carts`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (r.ok) this.take(await r.json());
    } catch { /* the next poll says */ }
  }
}

export const carts = new CartsClient();
