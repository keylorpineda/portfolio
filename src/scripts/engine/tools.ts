import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

import { glass } from './glass';
import { whiteLogo } from './logos';

// The toolbox: every technology as a small glass tile. They burst out of the console into a
// slowly turning sphere, then file into one column per kind of work.

const TILE = 0.62;
const GAP = 0.78;
const RADIUS = 3.1;

export type Tool = { logo: string; name: string; cat: string };

const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));

function sphere(i: number, n: number): Vector3 {
  const y = 1 - (i / (n - 1)) * 2;
  const r = Math.sqrt(1 - y * y);
  const a = i * 2.39996;
  return new Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(RADIUS);
}

function columns(tools: Tool[], cats: string[]): Vector3[] {
  const seen: Record<string, number> = {};
  const left = -((cats.length - 1) * 1.55) / 2;
  return tools.map((t) => {
    const col = cats.indexOf(t.cat);
    const row = (seen[t.cat] = (seen[t.cat] ?? -1) + 1);
    const sub = row % 2;
    return new Vector3(left + col * 1.55 + (sub - 0.5) * GAP, 2.9 - Math.floor(row / 2) * GAP, 0);
  });
}

export function makeTools(tools: Tool[], catNames: Record<string, string>, rich: boolean) {
  const root = new Group();
  const cats = Object.keys(catNames);
  const tileGeo = new RoundedBoxGeometry(TILE, TILE, 0.1, 3, 0.08);
  const mat = glass(rich, '#cfd8ff');
  const faceGeo = new PlaneGeometry(TILE * 0.72, TILE * 0.72);
  const tiles = tools.map((t, i) => {
    const g = new Group();
    g.add(new Mesh(tileGeo, mat));
    const face = new Mesh(faceGeo, new MeshBasicMaterial({ transparent: true, toneMapped: false, opacity: 0.95 }));
    face.position.z = 0.056;
    g.add(face);
    whiteLogo(t.logo).then((tex) => {
      (face.material as MeshBasicMaterial).map = tex;
      (face.material as MeshBasicMaterial).needsUpdate = true;
    });
    root.add(g);
    return { g, from: sphere(i, tools.length), to: new Vector3() };
  });
  columns(tools, cats).forEach((p, i) => tiles[i].to.copy(p));
  const heads = cats.map((c, i) => {
    const el = Object.assign(document.createElement('div'), { className: 'tool-head', textContent: catNames[c] });
    const obj = new CSS2DObject(el);
    obj.position.set(-((cats.length - 1) * 1.55) / 2 + i * 1.55, 3.55, 0);
    root.add(obj);
    return el;
  });

  return {
    root,
    /** local 0..1: 0–0.35 burst into a sphere, 0.35–0.75 file into columns. */
    update(local: number, time: number, presence: number) {
      root.visible = presence > 0.01;
      const burst = ease(local / 0.35);
      const sort = ease((local - 0.35) / 0.4);
      const spin = time * 0.00012 * (1 - sort);
      tiles.forEach((t, i) => {
        const stagger = ease(sort * 1.6 - (i / tiles.length) * 0.6);
        const s = t.from.clone().applyAxisAngle(new Vector3(0, 1, 0), spin).multiplyScalar(burst);
        t.g.position.lerpVectors(s, t.to, stagger);
        t.g.position.y += Math.sin(time * 0.0012 + i) * 0.04 * stagger;
        t.g.rotation.set(0, (1 - stagger) * (spin + i), 0);
        t.g.scale.setScalar(Math.max(0.001, burst * presence));
      });
      heads.forEach((h) => h.classList.toggle('is-on', presence > 0.5 && sort > 0.85));
    },
  };
}

export type Tools = ReturnType<typeof makeTools>;
