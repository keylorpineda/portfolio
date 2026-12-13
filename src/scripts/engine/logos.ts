import { CanvasTexture, SRGBColorSpace } from 'three';

// Logos are SVG files; on glass they read best as clean white marks, so each is redrawn in white.

const SIZE = 256;

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function whiteLogo(name: string, size = SIZE): Promise<CanvasTexture | null> {
  try {
    const img = await load(`/logos/${name}.svg`);
    const c = Object.assign(document.createElement('canvas'), { width: size, height: size });
    const g = c.getContext('2d')!;
    const pad = size * 0.2;
    g.drawImage(img, pad, pad, size - pad * 2, size - pad * 2);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#f2f4fa';
    g.fillRect(0, 0, size, size);
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    return tex;
  } catch {
    return null;
  }
}

export const imageOf = load;
