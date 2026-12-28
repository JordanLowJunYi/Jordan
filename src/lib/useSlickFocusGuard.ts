import { useEffect } from 'react';
import type { RefObject } from 'react';
import type Slider from 'react-slick';

/**
 * Keeps keyboard focus on the slides a react-slick carousel is showing.
 *
 * react-slick 0.31 wraps every slide in two plain divs of its own, so the
 * aria-hidden it sets on off-screen and cloned slides never reaches the card
 * inside, and their buttons stay in the Tab order. Tabbing onto one scrolls
 * the clipped .slick-list sideways, which leaves the carousel showing empty
 * slots until the page is reloaded.
 *
 * This makes every slide slick hides inert (out of the Tab order and out of
 * reach of clicks), follows slick as it moves, and snaps .slick-list back if
 * anything still scrolls it.
 */
export function useSlickFocusGuard(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const sync = () => {
      root.querySelectorAll<HTMLElement>('.slick-slide').forEach((slide) => {
        const hidden = slide.getAttribute('aria-hidden') === 'true';
        if (slide.inert !== hidden) slide.inert = hidden;
      });
    };
    sync();

    // Slick flips aria-hidden as it moves, and re-renders its slides on resize.
    const observer = new MutationObserver(sync);
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-hidden'] });

    // Scroll events do not bubble, so listen in the capture phase.
    const unscroll = (e: Event) => {
      const el = e.target;
      if (el instanceof HTMLElement && el.classList.contains('slick-list') && el.scrollLeft !== 0) {
        el.scrollLeft = 0;
      }
    };
    root.addEventListener('scroll', unscroll, true);

    return () => {
      observer.disconnect();
      root.removeEventListener('scroll', unscroll, true);
    };
  }, [rootRef]);
}

/**
 * Stops the rotation while a keyboard user is inside the carousel, so the card
 * they are on does not slide away. react-slick's own pauseOnFocus does not see
 * the arrows, and forgets the pause when focus moves between cards. `playing` is
 * whether the visitor wants rotation at all (the pause button).
 */
export function useSlickKeyboardPause(
  rootRef: RefObject<HTMLElement | null>,
  sliderRef: RefObject<Slider | null>,
  playing: boolean,
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !playing) return;

    const onFocusIn = (e: FocusEvent) => {
      if ((e.target as Element).matches(':focus-visible')) sliderRef.current?.slickPause();
    };
    const onFocusOut = (e: FocusEvent) => {
      const to = e.relatedTarget as Element | null;
      // Still inside, or in the dialog a card opened, or only the window lost focus.
      if (root.contains(to) || to?.closest('[role="dialog"]') || root.contains(document.activeElement)) return;
      sliderRef.current?.slickPlay();
    };
    root.addEventListener('focusin', onFocusIn);
    root.addEventListener('focusout', onFocusOut);
    return () => {
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
    };
  }, [rootRef, sliderRef, playing]);
}
