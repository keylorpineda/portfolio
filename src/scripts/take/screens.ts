import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
  VideoTexture,
  type Texture,
} from 'three';

import { SCREEN_H, SCREEN_W, type Station } from './layout';

// One lit screen per project. Films play as video; projects without a film cycle their stills.

const STILL_MS = 3400;
const PLAY_RANGE = 75; // a film only plays while the camera is this close
const LIT_NEAR = 30; // screens farther than this start to go dark
const LIT_FAR = 58; // and are almost off from here, so they never glow behind a scene's words
const LIT_MIN = 0.06;

export type ScreenSource = { loop?: string; stills: string[]; tint: string };

export type Screen = {
  group: Group;
  face: Mesh;
  update: (now: number, distance: number) => void;
};

/** A soft round spot, drawn once and tinted per screen. */
function spotTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
}
const SPOT = typeof document === 'undefined' ? null : spotTexture();

function glow(tint: Color, w: number, h: number, opacity: number): Mesh {
  const mat = new MeshBasicMaterial({ map: SPOT, color: tint, transparent: true, opacity, blending: AdditiveBlending, depthWrite: false });
  return new Mesh(new PlaneGeometry(w, h), mat);
}

function videoTexture(src: string): { tex: Texture; video: HTMLVideoElement } {
  const video = Object.assign(document.createElement('video'), { src, muted: true, loop: true, playsInline: true, preload: 'none' });
  const tex = new VideoTexture(video);
  tex.colorSpace = SRGBColorSpace;
  return { tex, video };
}

function stillsTextures(srcs: string[]): Texture[] {
  const loader = new TextureLoader();
  return srcs.map((s) => {
    const t = loader.load(s);
    t.colorSpace = SRGBColorSpace;
    return t;
  });
}

export function makeScreen(station: Station, source: ScreenSource): Screen {
  const tint = new Color(source.tint);
  const group = new Group();
  group.position.copy(station.center);
  group.lookAt(station.center.clone().add(station.normal));

  const film = source.loop ? videoTexture(source.loop) : null;
  const stills = film ? [] : stillsTextures(source.stills);
  // Fog on: far screens melt into the night instead of showing as dark boxes.
  const mat = new MeshBasicMaterial({ map: film ? film.tex : stills[0], toneMapped: false });
  const face = new Mesh(new PlaneGeometry(SCREEN_W, SCREEN_H), mat);
  const bezel = new Mesh(new PlaneGeometry(SCREEN_W + 0.18, SCREEN_H + 0.18), new MeshBasicMaterial({ color: 0x0c0d12 }));
  bezel.position.z = -0.02;
  const halo = glow(tint, SCREEN_W * 2.4, SCREEN_H * 2.6, 0.35);
  halo.position.z = -0.3;
  group.add(halo, bezel, face);

  // The light the screen throws on the floor in front of it.
  const pool = glow(tint, SCREEN_W * 1.6, 14, 0.28);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, -station.center.y + 0.02, 6);
  group.add(pool);

  let still = 0;
  let lastSwap = 0;
  const haloMat = halo.material as MeshBasicMaterial;
  const poolMat = pool.material as MeshBasicMaterial;
  const update = (now: number, distance: number) => {
    const lit = Math.max(LIT_MIN, 1 - Math.max(0, distance - LIT_NEAR) / (LIT_FAR - LIT_NEAR));
    haloMat.opacity = 0.35 * lit;
    poolMat.opacity = 0.28 * lit;
    if (film) {
      mat.color.setScalar(lit);
      const near = distance < PLAY_RANGE;
      if (near && film.video.paused) void film.video.play().catch(() => undefined);
      if (!near && !film.video.paused) film.video.pause();
      return;
    }
    if (stills.length < 2) {
      mat.color.setScalar(lit);
      return;
    }
    if (now - lastSwap > STILL_MS) {
      lastSwap = now;
      still = (still + 1) % stills.length;
      mat.map = stills[still];
    }
    // A short dip to black around each change, like a cut on the screen itself.
    const since = now - lastSwap;
    const dip = Math.min(1, since / 260);
    mat.color.setScalar((0.35 + 0.65 * dip) * lit);
  };
  return { group, face, update };
}
