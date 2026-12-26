import React from 'react';
import { UI_COPY } from '../data/tvData';
import { Lang, ScreenId } from '../types';

interface StudioHeaderProps {
  lang: Lang;
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  onOpenCompare: () => void;
  onOpenAdbGuide: () => void;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  lang,
  activeScreen,
  onSelectScreen,
  onOpenCompare,
  onOpenAdbGuide,
}) => {
  const navItems: { id: string; label: string; active: boolean; onClick: () => void }[] = [
    {
      id: 'home',
      label: UI_COPY.nav.home[lang],
      active: activeScreen === 'home',
      onClick: () => onSelectScreen('home'),
    },
    {
      id: 'settings',
      label: UI_COPY.nav.settings[lang],
      active: activeScreen === 'settings',
      onClick: () => onSelectScreen('settings'),
    },
    {
      id: 'debugging',
      label: UI_COPY.nav.debugging[lang],
      active: activeScreen === 'debugging',
      onClick: () => onSelectScreen('debugging'),
    },
    {
      id: 'compare',
      label: UI_COPY.nav.compare[lang],
      active: false,
      onClick: onOpenCompare,
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-black/75 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-8 px-6 sm:px-10 h-14">
        <button
          type="button"
          onClick={() => onSelectScreen('home')}
          className="font-display text-sm sm:text-[15px] font-semibold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          {UI_COPY.studioTitle[lang]}
        </button>

        <nav className="hidden md:flex items-center gap-8 text-xs font-medium">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                item.active ? 'text-white' : 'text-white/50 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={onOpenAdbGuide}
          className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {UI_COPY.adbButton[lang]}
        </button>
      </div>
    </header>
  );
};
