import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  type Texture,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

import { glass } from './glass';

// The object at the centre of the page: four slabs of glass, one per layer of a system, with a
// screen floating on top. It closes into a compact block and opens into an exploded view.

export const SLABS = 4;
const W = 4.9;
const D = 3.1;
const H = 0.34;
const CLOSED_GAP = 0.42;
const OPEN_GAP = 1.32;
const SCREEN_W = 4.2;

export const slabY = (i: number, open: number) => {
  const gap = CLOSED_GAP + (OPEN_GAP - CLOSED_GAP) * open;
  return 0.9 - i * gap + open * 1.1;
};

function shadowTexture(): CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, 'rgba(0,0,0,0.65)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
}

function label(): { obj: CSS2DObject; el: HTMLDivElement } {
  const el = document.createElement('div');
  el.className = 'layer-label';
  el.innerHTML = '<div class="layer-box"><span class="layer-name"></span><span class="layer-tech"></span><span class="layer-text"></span></div>';
  const obj = new CSS2DObject(el);
  return { obj, el };
}

/** The concrete thing a layer is holding, floating just above the slab. */
function artifact(): { obj: CSS2DObject; el: HTMLDivElement } {
  const el = document.createElement('div');
  el.className = 'artifact';
  el.innerHTML = '<div class="artifact-chip"></div>';
  return { obj: new CSS2DObject(el), el };
}

export function makeConsole(rich: boolean) {
  const root = new Group();
  const spin = new Group();
  root.add(spin);
  const edgeMat = new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, blending: AdditiveBlending });
  const geo = new RoundedBoxGeometry(W, H, D, 5, 0.12);
  const slabs = Array.from({ length: SLABS }, () => {
    const mesh = new Mesh(geo, glass(rich));
    const edges = new LineSegments(new EdgesGeometry(geo, 30), edgeMat.clone());
    const tag = label();
    tag.obj.position.set(W / 2 + 0.25, 0, D / 2);
    const thing = artifact();
    thing.obj.position.set(0, H / 2 + 0.34, D / 2 - 0.3);
    mesh.add(edges, tag.obj, thing.obj);
    spin.add(mesh);
    return { mesh, edges, tag, thing };
  });

  // Slightly dimmed so the screen glows without blowing out under the bloom.
  const screenMat = new MeshBasicMaterial({ toneMapped: false, transparent: true, color: '#b9bcc4' });
  const screen = new Mesh(new PlaneGeometry(SCREEN_W, SCREEN_W * (9 / 16)), screenMat);
  const bezel = new Mesh(new PlaneGeometry(SCREEN_W + 0.12, SCREEN_W * (9 / 16) + 0.12), new MeshBasicMaterial({ color: '#05070b', transparent: true }));
  bezel.position.z = -0.01;
  screen.add(bezel);
  screen.rotation.x = -0.18;
  spin.add(screen);

  const shadow = new Mesh(new PlaneGeometry(W * 2.2, D * 2.6), new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  root.add(shadow);

  const tint = new Color('#ffffff');
  let openness = 0;
  return {
    openness: () => openness,
    root,
    spin,
    slabs,
    screen,
    setOpen(open: number) {
      openness = open;
      slabs.forEach((s, i) => s.mesh.position.set(0, slabY(i, open), 0));
      screen.position.set(0, slabY(0, open) + 1.55 + open * 0.15, -0.2);
      shadow.position.y = -3.88;
    },
    setTint(c: Color) {
      tint.copy(c);
      slabs.forEach((s) => (s.mesh.material as ReturnType<typeof glass>).attenuationColor?.copy(c));
    },
    /** Edge glow per slab, 0..1: how strongly the data is passing through it right now. */
    setGlow(i: number, k: number) {
      const m = slabs[i].edges.material as LineBasicMaterial;
      m.color.copy(tint).lerp(new Color('#ffffff'), 0.25);
      m.opacity = 0.25 + 0.75 * k;
    },
    setScreen(tex: Texture | null, alpha: number) {
      screenMat.map = tex;
      screenMat.needsUpdate = true;
      screenMat.opacity = alpha;
      (bezel.material as MeshBasicMaterial).opacity = alpha;
      screen.visible = alpha > 0.01 && tex !== null;
    },
    setTurn(angle: number) {
      spin.rotation.y = angle;
    },
    setPresence(k: number) {
      root.visible = k > 0.01;
      root.scale.setScalar(0.001 + 0.999 * k);
    },
  };
}

export type Console = ReturnType<typeof makeConsole>;
