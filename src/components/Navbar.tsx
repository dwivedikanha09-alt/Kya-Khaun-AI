import { useState } from 'react';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  onNavigateSection: (sectionId: string) => void;
  onStartCooking: () => void;
  onGoHome: () => void;
}

const NAV_LINKS = [
  { id: 'finder', label: 'Finder' },
  { id: 'ai-chef', label: 'AI Chef' },
  { id: 'dishes', label: 'Dishes' },
  { id: 'do-not-press', label: 'Chaos Lab' },
  { id: 'diary', label: 'Diary' },
];

export function Navbar({ onNavigateSection, onStartCooking, onGoHome }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-1.5 z-40 w-full px-4 sm:px-6 lg:px-10 xl:px-12 pt-3">
      <div className="w-full h-16 px-4 sm:px-6 rounded-full bg-surface-container-lowest/85 backdrop-blur-md border border-outline-variant/40 glow-plum flex items-center justify-between gap-8">
        {/* Zone 1: Custom Kitchen Logo + Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onGoHome();
          }}
          className="inline-flex items-center gap-2.5 font-headline-md text-headline-md font-bold text-primary whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85 transition-opacity"
        >
          <BrandLogo size={38} />
          <span>Kya Khaun AI</span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleLinkClick(link.id)}
              className="font-label-md text-label-md text-on-surface-variant hover:text-primary whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:underline underline-offset-4 decoration-primary-container"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA (+ mobile menu trigger) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartCooking();
            }}
            className="sfx-btn inline-flex items-center gap-1.5 px-5 py-2 min-h-[40px] rounded-full spice-gradient text-on-secondary-fixed font-label-md text-label-md glow-orange glow-orange-hover active:scale-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">play_circle</span>
            <span>Cook Now</span>
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="sfx-btn md:hidden w-10 h-10 rounded-full bg-surface-container-high text-on-surface flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">{mobileOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden mt-2 w-full p-3 rounded-[24px] bg-surface-container-lowest/95 backdrop-blur-md border border-outline-variant/40 glow-plum flex flex-col gap-1"
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleLinkClick(link.id)}
              className="sfx-btn w-full text-left px-4 py-2.5 min-h-[44px] rounded-[16px] font-label-md text-label-md text-on-surface hover:bg-surface-container-low hover:text-primary transition-colors cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
