// Small things: copy the email, and remember a language chosen by hand.

const COPIED_MS = 1800;

function initCopy(btn: HTMLButtonElement): void {
  const label = btn.textContent ?? '';
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy ?? '');
      btn.textContent = btn.dataset.copied ?? label;
      window.setTimeout(() => (btn.textContent = label), COPIED_MS);
    } catch {
      window.location.href = `mailto:${btn.dataset.copy}`;
    }
  });
}

export function initSmall(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach(initCopy);
  document.querySelector<HTMLAnchorElement>('.bar-lang')?.addEventListener('click', (e) => {
    try {
      localStorage.setItem('lang', (e.currentTarget as HTMLAnchorElement).dataset.lang ?? '');
    } catch {
      // Storage can be blocked; the link still works.
    }
  });
}
