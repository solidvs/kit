import { useLayoutEffect, useRef } from 'react';

/**
 * The row of route tabs scrolls sideways when the tabs do not fit (a phone, many tabs); this keeps
 * the selected tab in view when the page opens, without scrolling the page itself. It runs again
 * once the web font has loaded and when the window is resized, since both change the tab widths.
 */
export function useSelectedTabInView(selectedTabId: string | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const bring = () => {
      const list = ref.current;
      if (!list || list.scrollWidth <= list.clientWidth) return;
      const tab = list.querySelector<HTMLElement>('[aria-current="page"]');
      if (!tab) return;
      const start = tab.offsetLeft;
      const end = start + tab.offsetWidth;
      if (start >= list.scrollLeft && end <= list.scrollLeft + list.clientWidth) return;
      list.scrollLeft = Math.max(0, start - (list.clientWidth - tab.offsetWidth) / 2);
    };
    bring();
    let active = true;
    void document.fonts?.ready.then(() => {
      if (active) bring();
    });
    window.addEventListener('resize', bring);
    return () => {
      active = false;
      window.removeEventListener('resize', bring);
    };
  }, [selectedTabId]);
  return ref;
}
