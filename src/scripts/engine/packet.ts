import {
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  RingGeometry,
  SphereGeometry,
  Vector3,
} from 'three';

import { SLABS, slabY } from './console';

// One request travelling down through the layers: a bright head with a fading tail, and a ripple
// on each slab as it passes through.

const TRAIL = 26;
const TRAIL_STEP = 0.0045;
const RIPPLE = 0.11; // how long a ripple lasts, in path progress
const SWING = 1.25; // the path zig-zags so it reads as travel, not a drop

/** Path progress at which the packet is inside slab i. */
export const stopAt = (i: number) => (2 + 3 * i) / (1 + 3 * SLABS - 1);

function pathPoints(screenY: number): Vector3[] {
  const pts = [new Vector3(0, screenY, 0.4)];
  for (let i = 0; i < SLABS; i++) {
    const x = i % 2 === 0 ? -SWING : SWING;
    const y = slabY(i, 1);
    pts.push(new Vector3(x * 0.6, y + 0.62, 0.5), new Vector3(x, y, 0.25), new Vector3(x * 0.6, y - 0.62, 0.5));
  }
  return pts;
}

export function makePacket(parent: Group) {
  const curve = new CatmullRomCurve3(pathPoints(slabY(0, 1) + 1.6), false, 'centripetal');
  const color = new Color('#ffffff');
  const headMat = new MeshBasicMaterial({ color, toneMapped: false });
  const head = new Mesh(new SphereGeometry(0.11, 20, 20), headMat);
  const tailMat = new MeshBasicMaterial({ color, toneMapped: false, transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false });
  const tail = new InstancedMesh(new SphereGeometry(0.07, 10, 10), tailMat, TRAIL);
  const ripples = Array.from({ length: SLABS }, () => {
    const m = new Mesh(new RingGeometry(0.2, 0.26, 48), new MeshBasicMaterial({ color, toneMapped: false, transparent: true, side: DoubleSide, blending: AdditiveBlending, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    parent.add(m);
    return m;
  });
  parent.add(head, tail);
  const m = new Matrix4();
  const p = new Vector3();

  return {
    setColor(c: Color) {
      color.copy(c).lerp(new Color('#ffffff'), 0.35);
      headMat.color.copy(color);
      tailMat.color.copy(color);
      ripples.forEach((r) => (r.material as MeshBasicMaterial).color.copy(color));
    },
    /** t in 0..1 along the path; outside that range the packet is hidden. */
    setProgress(t: number, open: number) {
      const on = t > 0 && t < 1 && open > 0.95;
      head.visible = tail.visible = on;
      ripples.forEach((r, i) => {
        const since = (t - stopAt(i)) / RIPPLE;
        r.visible = on && since > 0 && since < 1;
        r.position.set(i % 2 === 0 ? -SWING : SWING, slabY(i, 1) + 0.19, 0.25);
        r.scale.setScalar(1 + since * 9);
        (r.material as MeshBasicMaterial).opacity = 1 - since;
      });
      if (!on) return;
      head.position.copy(curve.getPoint(t));
      for (let k = 0; k < TRAIL; k++) {
        curve.getPoint(Math.max(0, t - (k + 1) * TRAIL_STEP), p);
        const s = 1 - k / TRAIL;
        m.makeScale(s, s, s).setPosition(p);
        tail.setMatrixAt(k, m);
      }
      tail.instanceMatrix.needsUpdate = true;
    },
  };
}

export type Packet = ReturnType<typeof makePacket>;
