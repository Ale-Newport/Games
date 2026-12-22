import type { MouseEvent } from 'react';

// Only the library entry gets a return target. No change to a game URL,
// including when the same title is opened directly or in another tab.
export function rememberCard(event: MouseEvent) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  if (!(event.target instanceof Element)) return;
  const card = event.target.closest('a')?.closest('article');
  const id = card?.querySelector<HTMLAnchorElement>('[data-library-title]')?.dataset.libraryTitle;
  if (!id) return;
  try {
    history.replaceState({ ...history.state, libraryTitle: id }, '');
  } catch {
    // Browsers may restrict history updates. The ordinary link still works.
  }
}

export function restoreCard() {
  const title = history.state?.libraryTitle;
  if (typeof title !== 'string') return false;
  const target = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('main [data-library-title]'),
  ).find((el) => el.dataset.libraryTitle === title);
  if (!target) return false;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'center', behavior: 'instant' });
  return true;
}
