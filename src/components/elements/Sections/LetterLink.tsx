import type { ReactNode } from 'react';
import type { Letter } from '../../../content/siteContent';
import { pressOnSpace, wantsNewTab } from '../../../lib/dialogLink';

/** On a phone a letter is too small to read in the panel; the phone's own PDF viewer zooms. */
const prefersPdf = () => window.matchMedia('(pointer: coarse)').matches;

/** A link to a letter. It opens in the side panel, or as a plain PDF on phones and tablets. */
export function LetterLink({
  letter,
  onOpen,
  className,
  children,
}: {
  letter: Letter;
  onOpen: (letter: Letter) => void;
  className: string;
  children: ReactNode;
}) {
  return (
    <a
      href={letter.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-haspopup="dialog"
      draggable={false}
      onKeyDown={pressOnSpace}
      onClick={(e) => {
        if (wantsNewTab(e) || prefersPdf()) return;
        e.preventDefault();
        onOpen(letter);
      }}
      className={className}
    >
      {children}
    </a>
  );
}
