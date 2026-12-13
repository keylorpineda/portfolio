import { Color } from 'three';

import type { Console } from './console';
import type { Media } from './media';
import { stopAt, type Packet } from './packet';

// One project's section, from start to end:
//   0.00–0.10  the console closes up
//   0.04–0.22  it spins once, takes the project's colour and swaps its screen
//   0.22–0.34  it opens into its layers
//   0.34–0.90  a request travels down through them, layer by layer
//   0.90–1.00  everything holds

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export type ProjectView = { tint: Color; media: Media; labels: HTMLElement[] };

/** `wasOpen`: whether the console arrives open (from another project) or closed (from the intro). */
export function playProject(c: Console, packet: Packet, now: ProjectView, before: ProjectView | null, L: number): void {
  const wasOpen = before !== null;
  const fromTint = before?.tint ?? new Color('#ffffff');
  const turn = ease((L - 0.04) / 0.18);
  const open = ease((L - 0.22) / 0.12);
  c.setOpen(L < 0.22 ? (wasOpen ? 1 - ease(L / 0.1) : 0) : open);
  c.setTurn(turn * Math.PI * 2);
  c.setTint(fromTint.clone().lerp(now.tint, turn));
  // The screen goes dark as it turns edge-on, then lights up with the new project.
  const shown = turn < 0.5 ? before?.media ?? null : now.media;
  c.setScreen(shown ? shown.texture() : null, Math.abs(Math.cos(turn * Math.PI)));
  packet.setColor(now.tint);
  const t = (L - 0.34) / 0.56;
  packet.setProgress(t, open);
  now.labels.forEach((el, i) => {
    const dist = (t - stopAt(i)) / 0.06;
    c.setGlow(i, Math.exp(-dist * dist));
    el.classList.toggle('is-on', t > stopAt(i) - 0.03);
    el.classList.toggle('is-now', Math.abs(dist) < 1.2);
    const thing = c.slabs[i].thing.el;
    thing.classList.toggle('is-on', t > stopAt(i) - 0.01);
    thing.classList.toggle('is-now', Math.abs(dist) < 1.2);
  });
}
