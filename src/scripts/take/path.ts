import { CatmullRomCurve3, MathUtils, Vector3 } from 'three';

import type { Key } from './layout';

// Turns scroll progress (0..1) into a camera position and look target along one smooth
// curve, so the whole page is a single take with no cuts.

const ease = (t: number) => t * t * (3 - 2 * t);

export type Shot = { pos: Vector3; look: Vector3; segment: number; local: number };

export function makePath(keys: Key[]) {
  const curve = new CatmullRomCurve3(keys.map((k) => k.pos), false, 'centripetal', 0.5);
  const weights = keys.slice(0, -1).map((k) => k.weight);
  const total = weights.reduce((a, b) => a + b, 0);
  const starts = weights.map((_, i) => weights.slice(0, i).reduce((a, b) => a + b, 0) / total);
  const last = keys.length - 1;

  return {
    /** Total scroll length, in screens, so every segment gets room in proportion to its weight. */
    length: total,
    at(progress: number, out: Shot): Shot {
      const p = MathUtils.clamp(progress, 0, 0.99999);
      let seg = starts.length - 1;
      while (seg > 0 && starts[seg] > p) seg--;
      const local = (p - starts[seg]) / (weights[seg] / total);
      const t = ease(MathUtils.clamp(local, 0, 1));
      out.pos.copy(curve.getPoint((seg + t) / last));
      out.look.lerpVectors(keys[seg].look, keys[seg + 1].look, t);
      out.segment = seg;
      out.local = local;
      return out;
    },
  };
}
