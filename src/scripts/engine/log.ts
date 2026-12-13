// The running log under the name: a new line types in every couple of seconds and the older
// ones step up and fade, like a terminal tailing the systems below.

const EVERY_MS = 2100;
const SHOWN = 3;

export function startLog(): void {
  const items = [...document.querySelectorAll<HTMLElement>('.eng-log li')];
  if (!items.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let newest = 0;
  const show = () => {
    items.forEach((li, i) => {
      const age = (newest - i + items.length) % items.length;
      li.dataset.age = age < SHOWN ? String(age) : 'gone';
    });
  };
  show();
  window.setInterval(() => {
    if (document.hidden) return;
    newest = (newest + 1) % items.length;
    show();
  }, EVERY_MS);
}
