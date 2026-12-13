import { SRGBColorSpace, TextureLoader, VideoTexture, type Texture } from 'three';

// What a project's screen shows: its film loop, or its stills taking turns.

const STILL_MS = 3200;

export type Media = {
  texture: () => Texture;
  play: () => void;
  pause: () => void;
};

const loader = new TextureLoader();

function still(src: string): Texture {
  const t = loader.load(src);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function makeMedia(loop: string | undefined, stills: string[]): Media {
  if (loop) {
    const video = Object.assign(document.createElement('video'), { src: loop, muted: true, loop: true, playsInline: true, preload: 'none' });
    const tex = new VideoTexture(video);
    tex.colorSpace = SRGBColorSpace;
    return {
      texture: () => tex,
      play: () => void video.play().catch(() => undefined),
      pause: () => video.pause(),
    };
  }
  const textures = stills.map(still);
  const started = performance.now();
  return {
    texture: () => textures[Math.floor((performance.now() - started) / STILL_MS) % textures.length],
    play: () => undefined,
    pause: () => undefined,
  };
}
