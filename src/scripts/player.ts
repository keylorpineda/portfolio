// Full films open in a dialog with sound. "Play the reel" plays every film back to back.

const filmButtons = () => [...document.querySelectorAll<HTMLButtonElement>('.frame-play')];

export function initPlayer(): void {
  const dialog = document.querySelector<HTMLDialogElement>('.player');
  const video = dialog?.querySelector<HTMLVideoElement>('video');
  if (!dialog || !video) return;
  let queue: HTMLButtonElement[] = [];

  const play = (btn: HTMLButtonElement) => {
    video.src = btn.dataset.film ?? '';
    video.poster = btn.dataset.poster ?? '';
    video.setAttribute('aria-label', btn.dataset.title ?? '');
    if (!dialog.open) dialog.showModal();
    void video.play().catch(() => undefined);
  };
  const close = () => dialog.close();

  filmButtons().forEach((btn) =>
    btn.addEventListener('click', () => {
      queue = [];
      play(btn);
    }),
  );
  document.querySelector('[data-play-reel]')?.addEventListener('click', () => {
    const [first, ...rest] = filmButtons();
    queue = rest;
    if (first) play(first);
  });
  video.addEventListener('ended', () => {
    const next = queue.shift();
    if (next) play(next);
    else close();
  });
  dialog.querySelector('[data-close]')?.addEventListener('click', close);
  dialog.addEventListener('click', (e) => e.target === dialog && close());
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    queue = [];
  });
}
