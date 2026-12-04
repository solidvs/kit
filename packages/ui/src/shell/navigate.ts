import type { MouseEvent } from 'react';

/** Client-side navigation hook: receives the href; when absent, links navigate normally. */
export type Navigate = (href: string) => void;

/** Click handler for a link that navigates on the client, leaving new-tab and new-window clicks to the browser. */
export function linkHandler(href: string, navigate: Navigate | undefined) {
  if (!navigate) return undefined;
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(href);
  };
}
