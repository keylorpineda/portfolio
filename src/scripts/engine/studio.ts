import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  Points,
  PointsMaterial,
  SRGBColorSpace,
  CircleGeometry,
} from 'three';

// The room around the console: a turntable it stands on, a beam of light from above, and dust
// drifting through the beam. All of it takes the current project's colour.

const FLOOR_Y = -3.9;
const DUST = 380;

function canvas(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void): CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: size, height: size });
  draw(c.getContext('2d')!, size);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Fine concentric rings that fade toward the rim, like a product turntable. */
const turntableTex = () =>
  canvas(1024, (g, s) => {
    const c = s / 2;
    for (let r = 40; r < c; r += 14) {
      g.strokeStyle = `rgba(255,255,255,${0.16 * (1 - r / c) + (r % 70 === 40 ? 0.08 : 0)})`;
      g.lineWidth = r % 70 === 40 ? 2 : 1;
      g.beginPath();
      g.arc(c, c, r, 0, Math.PI * 2);
      g.stroke();
    }
    const glow = g.createRadialGradient(c, c, 0, c, c, c);
    glow.addColorStop(0, 'rgba(255,255,255,0.18)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, s, s);
  });

/** A vertical fade for the light beam: bright at the top, gone at the floor. */
const beamTex = () =>
  canvas(256, (g, s) => {
    const grad = g.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0, 'rgba(255,255,255,0.55)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
  });

function dust(): Points {
  const pos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const r = 0.4 + ((i * 7.31) % 5.2);
    pos.set([Math.cos(a) * r, FLOOR_Y + ((i * 3.17) % 11), Math.sin(a) * r - 1], i * 3);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  return new Points(geo, new PointsMaterial({ size: 0.035, color: '#ffffff', transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false }));
}

export function makeStudio() {
  const root = new Group();
  const ringMat = new MeshBasicMaterial({ map: turntableTex(), transparent: true, depthWrite: false, color: '#ffffff' });
  const turntable = new Mesh(new CircleGeometry(7.5, 96), ringMat);
  turntable.rotation.x = -Math.PI / 2;
  turntable.position.y = FLOOR_Y;
  const beamMat = new MeshBasicMaterial({ map: beamTex(), transparent: true, opacity: 0.22, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  const beam = new Mesh(new ConeGeometry(5.2, 14, 64, 1, true), beamMat);
  beam.position.y = FLOOR_Y + 7;
  const motes = dust();
  root.add(turntable, beam, motes);
  const tint = new Color('#ffffff');

  return {
    root,
    update(time: number, color: Color) {
      tint.lerp(color, 0.04);
      ringMat.color.copy(tint).lerp(new Color('#ffffff'), 0.55);
      beamMat.color.copy(tint).lerp(new Color('#ffffff'), 0.3);
      turntable.rotation.z = time * 0.00004;
      motes.rotation.y = time * 0.00003;
      motes.position.y = Math.sin(time * 0.0003) * 0.15;
      beamMat.opacity = 0.18 + Math.sin(time * 0.0011) * 0.03;
    },
  };
}

export type Studio = ReturnType<typeof makeStudio>;
