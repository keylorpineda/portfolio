// The page is one tall runway split into sections. This turns the scroll position into
// "which section, and how far through it", easing toward the real scroll so motion stays smooth.

const FOLLOW = 4; // how quickly the scene catches up with the scroll, per second

export type Beat = { index: number; local: number };

export function makeTimeline(runway: HTMLElement, sections: HTMLElement[]) {
  const weights = sections.map((s) => Number(s.dataset.weight ?? 1));
  const total = weights.reduce((a, b) => a + b, 0);
  const starts = weights.map((_, i) => weights.slice(0, i).reduce((a, b) => a + b, 0) / total);
  runway.style.height = `${total * 100}vh`;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let progress = 0;

  return {
    /** Advance toward the current scroll and report where the story is. */
    step(dt: number): Beat {
      const max = runway.offsetHeight - window.innerHeight;
      const target = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress = still ? target : progress + (target - progress) * Math.min(1, dt * FOLLOW);
      let index = starts.length - 1;
      while (index > 0 && starts[index] > progress) index--;
      const local = (progress - starts[index]) / (weights[index] / total);
      return { index, local: Math.min(1, Math.max(0, local)) };
    },
    /** Scroll position where a section starts, for links that jump to it. */
    topOf(index: number) {
      return starts[index] * (runway.offsetHeight - window.innerHeight);
    },
  };
}
