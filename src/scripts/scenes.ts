// Each chapter wakes up when it reaches the middle of the screen: its frame opens, its film
// loop plays, and the chapter index marks it. Loops pause as soon as they leave.

const MIDDLE = { rootMargin: '-40% 0px -40% 0px' };
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function setActive(n: string | null): void {
  document.querySelectorAll<HTMLAnchorElement>('.index a').forEach((a) => {
    a.toggleAttribute('aria-current', a.dataset.index === n);
  });
  document.querySelector('.index')?.classList.toggle('is-shown', n !== null);
}

function onScene(entry: IntersectionObserverEntry): void {
  const section = entry.target as HTMLElement;
  const loop = section.querySelector<HTMLVideoElement>('.frame-loop');
  if (!entry.isIntersecting) {
    loop?.pause();
    return;
  }
  section.classList.add('is-in');
  setActive(section.dataset.chapter ?? null);
  if (loop && !reduced()) {
    loop.preload = 'auto';
    void loop.play().catch(() => undefined);
  }
}

export function initScenes(): void {
  const scenes = new IntersectionObserver((entries) => entries.forEach(onScene), MIDDLE);
  document.querySelectorAll('.chapter').forEach((s) => scenes.observe(s));
  // Above the first chapter or below the last, no chapter is current.
  const edges = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(null)), MIDDLE);
  document.querySelectorAll('.opening, .closing').forEach((el) => edges.observe(el));
}
