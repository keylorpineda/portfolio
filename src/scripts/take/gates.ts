import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Vector3 } from 'three';

// Each project's name stands on the floor, huge, between the camera and the screen. The camera
// flies straight through it; the letters thin out just before they would hit the lens.

const FONT = '700 300px Zodiak';
const ITALIC = 'italic 400 300px Zodiak';
const PAD = 60;
const HEIGHT = 300 * 1.25;
const FADE_NEAR = 2;
const FADE_FAR = 16;
const VANISH_NEAR = 26; // beyond this the name starts to sink into the dark
const VANISH_FAR = 34; // and from here it is gone, so it never sits behind a scene's words

export type Gate = { mesh: Mesh; update: (camera: Vector3) => void };

function drawText(lines: { text: string; italic?: boolean }[], color: string): { tex: CanvasTexture; aspect: number } {
  const c = document.createElement('canvas');
  const g = c.getContext('2d')!;
  const widths = lines.map((l) => {
    g.font = l.italic ? ITALIC : FONT;
    return g.measureText(l.text).width;
  });
  c.width = Math.ceil(Math.max(...widths) + PAD * 2);
  c.height = Math.ceil(HEIGHT * lines.length + PAD);
  lines.forEach((l, i) => {
    g.font = l.italic ? ITALIC : FONT;
    g.fillStyle = color;
    g.textBaseline = 'alphabetic';
    g.fillText(l.text, PAD, PAD / 2 + HEIGHT * (i + 0.8));
  });
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return { tex, aspect: c.width / c.height };
}

export function makeGate(lines: { text: string; italic?: boolean }[], at: Vector3, height: number, always = false): Gate {
  const color = '#eef0f6';
  const { tex, aspect } = drawText(lines, color);
  const mat = new MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.92, depthWrite: false, fog: true });
  const mesh = new Mesh(new PlaneGeometry(height * aspect, height), mat);
  mesh.position.set(at.x, at.y + height / 2, at.z);
  const update = (camera: Vector3) => {
    const d = Math.abs(camera.z - at.z);
    const near = Math.min(1, Math.max(0, (d - FADE_NEAR) / (FADE_FAR - FADE_NEAR)));
    const far = always ? 1 : 1 - Math.min(1, Math.max(0, (d - VANISH_NEAR) / (VANISH_FAR - VANISH_NEAR)));
    mat.opacity = 0.92 * near * far;
    mesh.visible = mat.opacity > 0.01;
  };
  return { mesh, update };
}

export const fontsReady = () => Promise.all([document.fonts.load(FONT), document.fonts.load(ITALIC)]);
