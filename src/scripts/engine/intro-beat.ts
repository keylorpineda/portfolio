import type { Console } from './console';
import type { ProjectView } from './project-beat';

// The opening, before any project: the closed console breathes, a pulse of light runs down its
// layers like a heartbeat, and its screen plays the three films in turn.

const REEL_MS = 4200;
const PULSE_MS = 2600;

export function playIntro(c: Console, films: ProjectView[], time: number): void {
  c.setPresence(1);
  c.setOpen(0.1 + Math.sin(time * 0.0014) * 0.07);
  c.setTurn(Math.sin(time * 0.00022) * 0.55);
  const phase = ((time % PULSE_MS) / PULSE_MS) * (c.slabs.length + 2) - 1;
  c.slabs.forEach((_, i) => c.setGlow(i, Math.exp(-((phase - i) ** 2) * 1.6)));
  const film = films[Math.floor(time / REEL_MS) % films.length];
  const into = (time % REEL_MS) / REEL_MS;
  // Each film fades up, holds, and fades out before the next.
  const alpha = Math.min(1, into * 8, (1 - into) * 8);
  c.setTint(film.tint);
  c.setScreen(film.media.texture(), alpha);
}
