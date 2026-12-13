import { Color, type Scene } from 'three';

import type { Certs } from './certs';
import { playIntro } from './intro-beat';
import type { Console } from './console';
import { makeMedia } from './media';
import type { Packet } from './packet';
import { playProject, type ProjectView } from './project-beat';
import { BACKDROP } from './stage';
import type { Beat } from './timeline';
import type { Studio } from './studio';
import type { Tools } from './tools';

// Decides, for each frame, what every part of the scene does in the current section.

export type ProjectData = { tint: string; loop?: string; stills: string[]; layers: [string, string, string][]; artifacts: string[] };
type Kind = 'intro' | 'project' | 'tools' | 'certs';

const AIR = 0.07; // how much a project's colour tints the studio air
const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));

function fillLabels(c: Console, layers: [string, string, string][]): void {
  c.slabs.forEach((s, i) => {
    const [name, tech, text] = layers[i] ?? ['', '', ''];
    const parts = s.tag.el.firstElementChild?.children ?? s.tag.el.children;
    parts[0].textContent = name;
    parts[1].textContent = tech;
    parts[2].textContent = text;
  });
}

function fillArtifacts(c: Console, things: string[]): void {
  c.slabs.forEach((s, i) => {
    const chip = s.thing.el.firstElementChild;
    if (chip) chip.textContent = things[i] ?? '';
  });
}

const clearPins = (c: Console) =>
  c.slabs.forEach((s) => {
    s.tag.el.classList.remove('is-on', 'is-now');
    s.thing.el.classList.remove('is-on', 'is-now');
  });

export function makeDirector(parts: { console: Console; packet: Packet; tools: Tools; certs: Certs; studio: Studio; scene: Scene }, projects: ProjectData[], sections: HTMLElement[]) {
  const { console: c, packet, tools, certs, studio, scene } = parts;
  const kinds = sections.map((s) => s.dataset.kind as Kind);
  const projectOf = sections.map((_, i) => kinds.slice(0, i + 1).filter((k) => k === 'project').length - 1);
  const views: ProjectView[] = projects.map((p) => ({ tint: new Color(p.tint), media: makeMedia(p.loop, p.stills), labels: c.slabs.map((s) => s.tag.el) }));
  const films = views.filter((_, i) => projects[i].loop);
  const white = new Color('#ffffff');
  const air = BACKDROP.clone();
  let current = -1;

  const enter = (index: number) => {
    sections.forEach((s, i) => s.classList.toggle('is-on', i === index));
    views.forEach((v) => v.media.pause());
    const p = projectOf[index];
    if (kinds[index] === 'project') {
      fillLabels(c, projects[p].layers);
      fillArtifacts(c, projects[p].artifacts);
      views[p].media.play();
      if (p > 0) views[p - 1].media.play();
    }
    clearPins(c);
    if (kinds[index] === 'intro') films.forEach((v) => v.media.play());
  };

  return (beat: Beat, time: number, pointer: { x: number; y: number }) => {
    if (beat.index !== current) {
      current = beat.index;
      enter(current);
    }
    const kind = kinds[beat.index];
    const L = beat.local;
    const p = projectOf[beat.index];
    let target = BACKDROP;
    let light = white;
    if (kind === 'intro') {
      playIntro(c, films, time);
      packet.setProgress(-1, 0);
    } else if (kind === 'project') {
      c.setPresence(1);
      playProject(c, packet, views[p], p > 0 ? views[p - 1] : null, L);
      target = BACKDROP.clone().lerp(views[p].tint, AIR);
      light = views[p].tint;
    } else {
      packet.setProgress(-1, 0);
      clearPins(c);
    }
    const toolsIn = kind === 'tools' ? ease(L / 0.2) : kind === 'certs' ? 1 - ease(L / 0.15) : 0;
    if (kind === 'tools') c.setPresence(1 - ease(L / 0.2));
    if (kind === 'certs') c.setPresence(0);
    tools.update(kind === 'tools' ? L : 1, time, toolsIn);
    certs.update(kind === 'certs' ? ease((L - 0.05) / 0.6) : 0, time, kind === 'certs' ? ease((L - 0.05) / 0.2) : 0, pointer);
    studio.update(time, light);
    air.lerp(target, 0.05);
    (scene.background as Color).copy(air);
  };
}
