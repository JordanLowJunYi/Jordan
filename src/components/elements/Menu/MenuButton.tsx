import { useEffect, useRef, useState } from 'react';
import Menu from './Menu';
import { uiSound } from '../../../lib/sound';
import './action.css';

const MenuButton: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleMenu = (): void => {
    uiSound(isMenuOpen ? 'close' : 'open');
    setIsMenuOpen((open) => !open);
  };

  const closeMenu = (): void => setIsMenuOpen(false);

  // Escape closes the open menu and puts focus back on this button. An overlay
  // opened on top (a project card, a letter) gets the Escape instead. Clicking
  // the page or tabbing out of the menu closes it too.
  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.body.dataset.overlayOpen) return;
      setIsMenuOpen(false);
      toggleRef.current?.focus();
    };
    const onOutside = (e: Event) => {
      if (!containerRef.current?.contains(e.target as Node)) setIsMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('focusin', onOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('focusin', onOutside);
    };
  }, [isMenuOpen]);

  return (
    <div ref={containerRef} className="social-container bg-black dark:bg-white">
      <button
        ref={toggleRef}
        type="button"
        className="social-link dark:text-white dark:bg-black"
        onClick={toggleMenu}
        aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isMenuOpen}
        aria-controls="main-menu"
      >
        <svg
          className={`hamburger-icon ${isMenuOpen ? 'open' : ''}`}
          viewBox="0 0 100 100"
          width="40"
          height="40"
          aria-hidden="true"
        >
          <rect className="line top" width="80" height="10" x="10" y="30" rx="6" />
          <rect className="line bottom" width="80" height="10" x="10" y="60" rx="6" />
        </svg>
      </button>
      <Menu isMenuOpen={isMenuOpen} onMenuClose={closeMenu} />
    </div>
  );
};

export default MenuButton;
