import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

import { glass } from './glass';
import { imageOf } from './logos';

// Certifications as glass credentials: they rise from below, turn face up one after another,
// and then float, tilting toward the pointer.

const CW = 3.1;
const CH = 1.85;
const PX = 620; // canvas pixels across a card face

export type Cert = { logo: string; name: string; by: string };

const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3));

function wrap(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  let line = '';
  text.split(' ').forEach((w) => {
    const next = line ? `${line} ${w}` : w;
    if (g.measureText(next).width > max && line) {
      out.push(line);
      line = w;
    } else line = next;
  });
  return [...out, line];
}

async function face(cert: Cert): Promise<CanvasTexture> {
  const c = Object.assign(document.createElement('canvas'), { width: PX, height: Math.round((PX * CH) / CW) });
  const g = c.getContext('2d')!;
  const logo = await imageOf(`/logos/${cert.logo}.svg`).catch(() => null);
  if (logo) g.drawImage(logo, 40, 36, 64, 64);
  g.fillStyle = '#f2f4fa';
  g.font = '700 46px "Cabinet Grotesk"';
  wrap(g, cert.name, PX - 80).forEach((l, i) => g.fillText(l, 40, 170 + i * 50));
  g.fillStyle = 'rgba(242,244,250,0.62)';
  g.font = '500 26px Switzer';
  g.fillText(cert.by, 40, c.height - 40);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function makeCerts(certs: Cert[], rich: boolean) {
  const root = new Group();
  const geo = new RoundedBoxGeometry(CW, CH, 0.07, 4, 0.1);
  const mat = glass(rich, '#e6ecff');
  const cards = certs.map((cert, i) => {
    const g = new Group();
    g.add(new Mesh(geo, mat));
    const front = new Mesh(new PlaneGeometry(CW, CH), new MeshBasicMaterial({ transparent: true, toneMapped: false }));
    front.position.z = 0.04;
    g.add(front);
    void face(cert).then((tex) => {
      (front.material as MeshBasicMaterial).map = tex;
      (front.material as MeshBasicMaterial).needsUpdate = true;
    });
    root.add(g);
    const col = i % 2;
    const row = Math.floor(i / 2);
    return { g, x: (col - 0.5) * (CW + 0.35), y: 1.15 - row * (CH + 0.35) };
  });

  return {
    root,
    update(local: number, time: number, presence: number, pointer: { x: number; y: number }) {
      root.visible = presence > 0.01;
      cards.forEach((c, i) => {
        const t = ease(local * 1.8 - i * 0.16);
        c.g.position.set(c.x, c.y - (1 - t) * 6 + Math.sin(time * 0.001 + i * 1.7) * 0.05, -(1 - t) * 3);
        c.g.rotation.set(-pointer.y * 0.18 * t, Math.PI * (1 - t) + pointer.x * 0.22 * t, (1 - t) * (i % 2 ? 0.3 : -0.3));
        c.g.scale.setScalar(Math.max(0.001, presence));
      });
    },
  };
}

export type Certs = ReturnType<typeof makeCerts>;
