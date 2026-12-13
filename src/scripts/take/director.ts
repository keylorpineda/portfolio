import { Color, type FogExp2 } from 'three';

import type { Key } from './layout';
import { NIGHT } from './stage';

// Decides which scene is "on" for a camera position, and tints the air with that screen's light.

const AIR_MIX = 0.16; // how much of a screen's colour reaches the fog
const CUE = 0.55; // how far into the approach the next scene's words come in

export type Cue = 'intro' | 'end' | number | null;

export function cueFor(keys: Key[], segment: number, local: number): Cue {
  if (segment === 0 && local < 0.35) return 'intro';
  if (segment >= keys.length - 2 && local > 0.25) return 'end';
  const here = keys[segment].station;
  const next = keys[segment + 1]?.station ?? null;
  if (here !== null && (next !== null || local < 0.5)) return here;
  if (next !== null && local > CUE) return next;
  return null;
}

export function makeAir(fog: FogExp2, background: Color, tints: Color[]) {
  const target = NIGHT.clone();
  return (cue: Cue, dt: number) => {
    target.copy(NIGHT);
    if (typeof cue === 'number') target.lerp(tints[cue], AIR_MIX);
    const k = Math.min(1, dt * 2.2);
    fog.color.lerp(target, k);
    background.copy(fog.color);
  };
}

/** Marks the current scene's words on the page; CSS handles how they come in and go out. */
export function makeCards(cards: HTMLElement[], intro: HTMLElement | null, end: HTMLElement | null) {
  let last: Cue | undefined;
  return (cue: Cue) => {
    if (cue === last) return;
    last = cue;
    cards.forEach((c, i) => c.classList.toggle('is-on', cue === i));
    intro?.classList.toggle('is-on', cue === 'intro');
    end?.classList.toggle('is-on', cue === 'end');
  };
}
