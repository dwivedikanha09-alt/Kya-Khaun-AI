import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onStartCooking: (recipeId: string) => void;
}

export function Footer({ onNavigateSection, onStartCooking }: FooterProps) {
  return (
    <footer className="bg-surface-container-low shadow-none w-full">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3 text-center md:text-left">
          <BrandLogo size={42} />
          <div>
            <span className="font-headline-md text-headline-md font-bold text-primary block">Kya Khaun AI</span>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              © 2025 Kya Khaun AI. Made with spice &amp; warmth.
            </p>
          </div>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap justify-center gap-6 font-label-md text-label-md">
          <button
            type="button"
            onClick={() => onNavigateSection('finder')}
            className="text-primary font-bold hover:text-primary transition-colors duration-200 cursor-pointer"
          >
            Fridge Finder
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('ai-chef')}
            className="text-on-surface-variant hover:text-primary transition-colors duration-200 cursor-pointer"
          >
            AI Chef
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('diary')}
            className="text-on-surface-variant hover:text-primary transition-colors duration-200 cursor-pointer"
          >
            Kitchen Diary
          </button>
          <button
            type="button"
            onClick={() => onStartCooking('biryani')}
            className="text-on-surface-variant hover:text-primary transition-colors duration-200 cursor-pointer"
          >
            Cooking Mode
          </button>
        </nav>
      </div>
    </footer>
  );
}
