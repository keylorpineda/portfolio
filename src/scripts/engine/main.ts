import { Clock } from 'three';

import { makeCerts, type Cert } from './certs';
import { makeConsole } from './console';
import { makeDirector, type ProjectData } from './director';
import { makePacket } from './packet';
import { makeStage } from './stage';
import { makeStudio } from './studio';
import { makeTimeline } from './timeline';
import { makeTools, type Tool } from './tools';

// Boots the scene once fonts are ready, then films it every frame from the scroll position.

type PageData = { projects: ProjectData[]; tools: Tool[]; cats: Record<string, string>; certs: Cert[] };

const FONTS = ['700 46px "Cabinet Grotesk"', '500 26px Switzer'];

function readData(): PageData | null {
  const el = document.getElementById('engine-data');
  return el?.textContent ? (JSON.parse(el.textContent) as PageData) : null;
}

export async function startEngine(): Promise<void> {
  const canvas = document.querySelector<HTMLCanvasElement>('.eng-canvas');
  const labelHost = document.querySelector<HTMLElement>('.eng-labels');
  const runway = document.querySelector<HTMLElement>('.eng-runway');
  const sections = [...document.querySelectorAll<HTMLElement>('.eng-sec')];
  const data = readData();
  if (!canvas || !labelHost || !runway || !data || !sections.length) return;
  await Promise.all(FONTS.map((f) => document.fonts.load(f)));

  const rich = window.innerWidth > 820 && !matchMedia('(pointer: coarse)').matches;
  const stage = makeStage(canvas, labelHost, rich);
  const console3d = makeConsole(rich);
  const packet = makePacket(console3d.spin);
  const tools = makeTools(data.tools, data.cats, rich);
  const certs = makeCerts(data.certs, rich);
  const studio = makeStudio();
  stage.scene.add(studio.root, console3d.root, tools.root, certs.root);
  const timeline = makeTimeline(runway, sections);
  const direct = makeDirector({ console: console3d, packet, tools, certs, studio, scene: stage.scene }, data.projects, sections);
  // Start every section hidden so the first one plays its entrance once the scene is live.
  sections.forEach((s) => s.classList.remove('is-on'));
  document.documentElement.classList.add('engine-ready');

  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  });
  // Tall screens are narrow: the toolbox columns and the cards shrink to fit across.
  const fit = () => {
    const narrow = !stage.wide();
    tools.root.scale.setScalar(narrow ? 0.72 : 1);
    certs.root.scale.setScalar(narrow ? 0.85 : 1);
  };
  fit();
  window.addEventListener('resize', () => {
    stage.resize();
    fit();
  });

  const clock = new Clock();
  const cam = { x: 0, y: 0 };
  const frame = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = performance.now();
    direct(timeline.step(dt), time, pointer);
    // A slow breathing orbit, nudged by the pointer, so the object never sits dead still.
    cam.x += (pointer.x * 0.9 - cam.x) * Math.min(1, dt * 2);
    cam.y += (-pointer.y * 0.5 - cam.y) * Math.min(1, dt * 2);
    // When the console opens it grows taller, so the camera eases back and up to keep it whole.
    const open = console3d.openness();
    stage.camera.position.set(Math.sin(time * 0.00011) * 0.8 + cam.x, 1.6 + cam.y + open * 0.9, 15 + open * 3.2);
    stage.camera.lookAt(0, 0.7 + open * 0.55, 0);
    stage.render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
