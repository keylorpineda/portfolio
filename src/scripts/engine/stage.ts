import { ACESFilmicToneMapping, Color, PerspectiveCamera, PMREMGenerator, Scene, SRGBColorSpace, Vector2, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// A dark studio: soft room lighting for the glass to reflect, a gentle bloom for anything that
// glows, and an HTML layer for labels that must stay crisp.

export const BACKDROP = new Color('#0a0d14');

export type Stage = {
  renderer: WebGLRenderer;
  labels: CSS2DRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  render: () => void;
  resize: () => void;
  wide: () => boolean;
};

const wide = () => window.innerWidth > 820 && window.innerWidth > window.innerHeight;

function frame(camera: PerspectiveCamera, w: number, h: number): void {
  camera.aspect = w / h;
  camera.fov = wide() ? 34 : 46;
  // Wide screens: the object stands right of centre, the words take the left.
  // Tall screens: it rises into the top half, the words take the bottom.
  if (wide()) camera.setViewOffset(w, h, -w * 0.1, 0, w, h);
  else camera.setViewOffset(w, h, 0, h * 0.2, w, h);
  camera.updateProjectionMatrix();
}

export function makeStage(canvas: HTMLCanvasElement, labelHost: HTMLElement, rich: boolean): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, rich ? 1.75 : 1.4));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new Scene();
  scene.background = BACKDROP.clone();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.85;
  const camera = new PerspectiveCamera(34, 1, 0.1, 200);
  const labels = new CSS2DRenderer({ element: labelHost });

  const composer = rich ? new EffectComposer(renderer) : null;
  const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.45, 0.6, 0.92);
  if (composer) {
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }
  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    composer?.setSize(w, h);
    labels.setSize(w, h);
    frame(camera, w, h);
  };
  resize();
  const render = () => {
    if (composer) composer.render();
    else renderer.render(scene, camera);
    labels.render(scene, camera);
  };
  return { renderer, labels, scene, camera, render, resize, wide };
}
