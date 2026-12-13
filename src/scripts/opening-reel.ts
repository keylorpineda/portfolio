// The three film loops crossfade behind the name, one at a time.
const HOLD_MS = 5000;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initOpeningReel(): void {
  const clips = [...document.querySelectorAll<HTMLVideoElement>('.opening-clip')];
  if (!clips.length) return;
  let current = 0;
  const show = (i: number) => {
    clips.forEach((v, j) => {
      v.classList.toggle('is-on', j === i);
      if (j !== i) v.pause();
    });
    if (!reduced()) void clips[i].play().catch(() => undefined);
  };
  show(0);
  if (reduced() || clips.length < 2) return;
  window.setInterval(() => {
    if (document.hidden || window.scrollY > window.innerHeight) return;
    current = (current + 1) % clips.length;
    clips[current].preload = 'auto';
    show(current);
  }, HOLD_MS);
}
