import { Clock, Color, Raycaster, Vector2, Vector3 } from 'three';

import { cueFor, makeAir, makeCards } from './director';
import { fontsReady, makeGate, type Gate } from './gates';
import { cameraKeys, stations } from './layout';
import { makePath, type Shot } from './path';
import { makeScreen, type Screen } from './screens';
import { makeStage } from './stage';

// One take: the scroll position drives a camera down a dark stage, past each project's name and
// up to its screen. The page's words live in the DOM; this file only films them.

const FOLLOW = 3.2; // how quickly the camera catches up with the scroll (per second)
const GATE_HEIGHT = 6.2;

function readCards(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('.take-card[data-tint]')];
}

function build(canvas: HTMLCanvasElement, cards: HTMLElement[], rich: boolean) {
  const stage = makeStage(canvas, rich);
  const list = stations(cards.length);
  const keys = cameraKeys(list, window.innerWidth < window.innerHeight);
  const path = makePath(keys);
  const screens: Screen[] = cards.map((card, i) => {
    const s = makeScreen(list[i], { loop: card.dataset.loop, stills: JSON.parse(card.dataset.stills ?? '[]') as string[], tint: card.dataset.tint ?? '#ffffff' });
    stage.scene.add(s.group);
    return s;
  });
  const gates: Gate[] = cards.map((card, i) => makeGate([{ text: card.dataset.name ?? '' }], list[i].gate, GATE_HEIGHT));
  const [first, second] = (document.querySelector<HTMLElement>('.take-intro')?.dataset.name ?? 'Keylor Pineda').split(' ');
  gates.push(makeGate([{ text: first }, { text: second, italic: true }], new Vector3(0, 0, 14), GATE_HEIGHT * 1.7, true));
  const [endA, endB] = (document.querySelector<HTMLElement>('.take-runway')?.dataset.end ?? '').split('|');
  const lastZ = list[list.length - 1].center.z;
  if (endA) gates.push(makeGate([{ text: endA }, { text: endB, italic: true }], new Vector3(0, 0, lastZ - 70), GATE_HEIGHT * 1.5, true));
  gates.forEach((g) => stage.scene.add(g.mesh));
  return { stage, keys, path, screens, gates, tints: cards.map((c) => new Color(c.dataset.tint)) };
}

function onScreenClick(canvas: HTMLCanvasElement, world: ReturnType<typeof build>, cards: HTMLElement[]): void {
  const ray = new Raycaster();
  const point = new Vector2();
  canvas.addEventListener('click', (e) => {
    point.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    ray.setFromCamera(point, world.stage.camera);
    const hit = ray.intersectObjects(world.screens.map((s) => s.face))[0];
    const i = hit ? world.screens.findIndex((s) => s.face === hit.object) : -1;
    if (i >= 0) cards[i].querySelector<HTMLButtonElement>('.frame-play')?.click();
  });
}

export async function startTake(): Promise<void> {
  const canvas = document.querySelector<HTMLCanvasElement>('.take-canvas');
  const runway = document.querySelector<HTMLElement>('.take-runway');
  const cards = readCards();
  if (!canvas || !runway || !cards.length) return;
  await fontsReady();
  const rich = window.innerWidth > 820 && !matchMedia('(pointer: coarse)').matches;
  const world = build(canvas, cards, rich);
  const { stage, keys, path } = world;
  runway.style.height = `${path.length * 100}vh`;
  document.documentElement.classList.add('take-ready');

  const air = makeAir(stage.fog, stage.scene.background as Color, world.tints);
  const showCue = makeCards(cards, document.querySelector('.take-intro'), document.querySelector('.take-end'));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new Clock();
  const shot: Shot = { pos: new Vector3(), look: new Vector3(), segment: 0, local: 0 };
  let progress = 0;

  const frame = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const max = runway.offsetHeight - window.innerHeight;
    const target = max > 0 ? window.scrollY / max : 0;
    progress = still ? target : progress + (target - progress) * Math.min(1, dt * FOLLOW);
    path.at(progress, shot);
    stage.camera.position.copy(shot.pos);
    stage.camera.lookAt(shot.look);
    const cue = cueFor(keys, shot.segment, shot.local);
    air(cue, dt);
    showCue(cue);
    const now = performance.now();
    world.screens.forEach((s) => s.update(now, s.group.position.distanceTo(shot.pos)));
    world.gates.forEach((g) => g.update(shot.pos));
    stage.dust.rotation.y = Math.sin(now / 9000) * 0.02;
    stage.renderer.render(stage.scene, stage.camera);
    requestAnimationFrame(frame);
  };
  window.addEventListener('resize', stage.resize);
  onScreenClick(canvas, world, cards);
  requestAnimationFrame(frame);
}
