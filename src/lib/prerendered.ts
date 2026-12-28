// The build puts the finished HTML of the home, publications and project pages
// inside #root (vite.pages.ts), so their text is on screen before any script has
// loaded. React then draws the same page over it. While it does, `takingOver` is
// true and the entrance animations leave alone whatever is already in view:
// otherwise the text would vanish and fade in a second time.

let takingOver = false;
let focused: { tag: string; key: string } | null = null;

const keyOf = (el: Element) => [el.getAttribute('href'), el.getAttribute('aria-label'), el.textContent].join('|');

/** Call before the first render. The loading spinner does not count as a page. */
export function detectPrerendered(root: HTMLElement) {
  takingOver = !!root.firstElementChild && !root.querySelector('.app-loading');
  const el = document.activeElement;
  if (takingOver && el && root.contains(el)) focused = { tag: el.tagName, key: keyOf(el) };
}

/** Whether React is replacing a page the visitor may already be reading. */
export const isTakingOver = () => takingOver;

/** Call once the first render is on screen. Puts keyboard focus back on the link it was on. */
export function finishTakeover() {
  takingOver = false;
  if (!focused) return;
  const { tag, key } = focused;
  focused = null;
  const same = [...document.querySelectorAll<HTMLElement>(tag)].find((el) => keyOf(el) === key && !el.closest('[inert]'));
  same?.focus({ preventScroll: true });
}

/** Whether the visitor is already looking at this element in the pre-rendered page. */
export function alreadyShown(el: Element): boolean {
  if (!takingOver) return false;
  const box = el.getBoundingClientRect();
  return box.top < window.innerHeight && box.bottom > 0;
}
