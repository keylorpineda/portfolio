import { Vector3 } from 'three';

// Where everything stands on the set. Screens zig-zag down a long dark stage; before each
// screen its name stands on the floor like a set piece, and the camera passes through it.

export const SCREEN_W = 12;
export const SCREEN_H = SCREEN_W * (9 / 16);
const SPACING = 46; // distance between screens along the stage
const SIDE = 7; // how far screens sit left or right of the centre line
const EYE = 3.2; // camera height
const VIEW_DIST = 17.5; // how far the camera stops in front of a screen
const OFFSET = 5.6; // sideways offset so the screen sits on one side and the text on the other

export type Station = {
  center: Vector3;
  normal: Vector3; // the direction the screen faces
  side: 1 | -1; // which side of the stage the screen stands on
  gate: Vector3; // where its name stands
};

export function stations(count: number): Station[] {
  return Array.from({ length: count }, (_, i) => {
    const side: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const z = -(i + 1) * SPACING;
    const center = new Vector3(side * SIDE, SCREEN_H / 2 + 1.4, z);
    // Turned toward the centre line so it greets the approaching camera.
    const normal = new Vector3(-side * 0.42, 0, 1).normalize();
    return { center, normal, side, gate: new Vector3(0, 0, z + SPACING * 0.55) };
  });
}

export type Key = { pos: Vector3; look: Vector3; weight: number; station: number | null };

/** Camera keys: intro, then for each screen: through its name, arrive, hold; then the ending. */
export function cameraKeys(list: Station[], portrait = false): Key[] {
  // Portrait screens: the screen sits centred in the top half, the words take the bottom.
  const offset = portrait ? 0 : OFFSET;
  const dist = portrait ? VIEW_DIST + 6 : VIEW_DIST;
  const lift = portrait ? -2.4 : 0;
  const keys: Key[] = [{ pos: new Vector3(0, EYE + 0.6, portrait ? 58 : 34), look: new Vector3(0, 1.6, -10), weight: 1.1, station: null }];
  list.forEach((s, i) => {
    const across = new Vector3().crossVectors(new Vector3(0, 1, 0), s.normal).multiplyScalar(-s.side * offset);
    const view = s.center.clone().addScaledVector(s.normal, dist).add(across).setY(EYE);
    const look = s.center.clone().add(across.clone().multiplyScalar(0.92)).add(new Vector3(0, lift, 0));
    keys.push({ pos: new Vector3(0, EYE, s.gate.z + 5), look: new Vector3(s.center.x * 0.4, EYE, s.gate.z - 12), weight: 1, station: null });
    keys.push({ pos: view, look, weight: 1.15, station: i });
    keys.push({ pos: view.clone().addScaledVector(s.normal, -1.2), look, weight: 0.85, station: i });
  });
  const last = list[list.length - 1];
  keys.push({ pos: new Vector3(0, EYE + 1.4, last.center.z - 30), look: new Vector3(0, EYE + 1.2, last.center.z - 70), weight: 0, station: null });
  return keys;
}
