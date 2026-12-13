import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  FogExp2,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

import { mulberry32 } from './rand';

// The empty sound stage: night air, a glossy floor that catches each screen's light, and dust.

export const NIGHT = new Color('#05060a');
const DUST = 1400;
const STAGE_LENGTH = 420;

export type Stage = {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  fog: FogExp2;
  dust: Points;
  resize: () => void;
};

function floor(scene: Scene, light: boolean): void {
  const geo = new PlaneGeometry(80, STAGE_LENGTH);
  if (light) {
    const mirror = new Reflector(geo, { textureWidth: 1024, textureHeight: 1024, color: 0x6a6f7a, multisample: 0 });
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.set(0, 0, -STAGE_LENGTH / 2 + 40);
    scene.add(mirror);
  }
  // A dark, slightly see-through skin over the mirror so reflections read as a wet floor.
  const skin = new Mesh(geo, new MeshBasicMaterial({ color: NIGHT, transparent: true, opacity: light ? 0.78 : 1 }));
  skin.rotation.x = -Math.PI / 2;
  skin.position.set(0, 0.01, -STAGE_LENGTH / 2 + 40);
  scene.add(skin);
}

function dust(): Points {
  const rand = mulberry32(11);
  const pos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    pos[i * 3] = (rand() - 0.5) * 50;
    pos[i * 3 + 1] = rand() * 12;
    pos[i * 3 + 2] = 40 - rand() * STAGE_LENGTH;
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  const mat = new PointsMaterial({ size: 0.05, color: 0xd8dcff, transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false });
  return new Points(geo, mat);
}

export function makeStage(canvas: HTMLCanvasElement, rich: boolean): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: rich, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, rich ? 1.75 : 1.25));
  const scene = new Scene();
  scene.background = NIGHT.clone();
  const fog = new FogExp2(NIGHT.clone(), 0.027);
  scene.fog = fog;
  const camera = new PerspectiveCamera(42, 1, 0.1, 400);
  floor(scene, rich);
  const motes = dust();
  scene.add(motes);
  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Narrow screens need a wider lens to keep a whole screen in view.
    camera.fov = w < h ? 62 : 42;
    camera.updateProjectionMatrix();
  };
  resize();
  return { renderer, scene, camera, fog, dust: motes, resize };
}
