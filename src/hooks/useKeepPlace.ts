import { useLayoutEffect, useRef } from 'react';

type Place = { section: Element; item: (() => Element | null | undefined) | null; top: number };

// The parts of a section that both page versions show, in the same order.
const itemSelector = '.cs-row, .cs-item, .project-card, .project-tile';

/**
 * Keeps what is being read at the same height on screen when the page version changes.
 * Call the returned function right before changing the version.
 */
export function useKeepPlace(version: unknown) {
  const place = useRef<Place | null>(null);

  useLayoutEffect(() => {
    const kept = place.current;
    place.current = null;
    if (!kept) return;
    const root = document.documentElement;
    // The browser's own scroll anchoring would move the page a second time.
    root.style.overflowAnchor = 'none';
    const item = kept.item?.();
    const navBottom = document.querySelector('.site-nav')?.getBoundingClientRect().bottom ?? 0;
    // A long section can be shorter now, so its start is shown when the item is not in this version.
    const top = item || !kept.item ? Math.max(kept.top, kept.item ? navBottom + 16 : -Infinity) : navBottom + 20;
    window.scrollBy({ top: (item ?? kept.section).getBoundingClientRect().top - top, behavior: 'instant' });
    requestAnimationFrame(() => requestAnimationFrame(() => { root.style.overflowAnchor = ''; }));
  }, [version]);

  return () => {
    const line = (document.querySelector('.site-nav')?.getBoundingClientRect().bottom ?? 0) + Math.min(140, window.innerHeight * .2);
    const above = (elements: Element[]) => elements.filter(element => element.getBoundingClientRect().top <= line).pop();
    const section = above([...document.querySelectorAll('main > section, .about-area > *')]);
    // The landing screen itself changes, so there the page stays where it is.
    if (!section || section.matches('.hero-points, .hero-brain')) return;
    const items = [...section.querySelectorAll(itemSelector)];
    const item = above(items);
    const index = item ? items.indexOf(item) : -1;
    place.current = {
      section,
      item: item ? () => item.id ? document.getElementById(item.id) : section.querySelectorAll(itemSelector)[index] : null,
      top: (item ?? section).getBoundingClientRect().top,
    };
  };
}
