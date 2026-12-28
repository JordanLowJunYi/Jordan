import type { KeyboardEvent, MouseEvent } from 'react';

// Some links open a dialog on this page instead: a project card, a letter. They
// stay links so that "open in new tab", search engines and visitors without
// JavaScript still get to the page or PDF behind them.

/** Cmd/Ctrl/Shift/Alt-click: the visitor wants the browser to follow the link. */
export const wantsNewTab = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

/** Space presses these like a button. On a plain link it would scroll the page. */
export function pressOnSpace(e: KeyboardEvent<HTMLElement>) {
  if (e.key !== ' ') return;
  e.preventDefault();
  e.currentTarget.click();
}
