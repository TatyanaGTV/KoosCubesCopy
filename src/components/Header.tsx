import React from 'react';
import { AppView } from '../types/kohs';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onStartDiagnostic: () => void;
}

const NAV_ITEMS: Array<{ view: AppView; label: string }> = [
  { view: 'landing', label: 'Главная' },
  { view: 'history', label: 'Протоколы' },
  { view: 'guide', label: 'О методике' },
];

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onNavigate,
  onStartDiagnostic,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="font-display text-xl font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-red)] rounded-sm"
        >
          Кубики Кооса
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.view ||
              (item.view === 'history' && activeView === 'results');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                className={`text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors pb-0.5 border-b focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-red)] rounded-sm ${
                  isActive
                    ? 'font-semibold text-[var(--text-primary)] border-[var(--accent-red)]'
                    : 'font-medium text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onStartDiagnostic}
          className="px-4 py-2 text-sm font-semibold text-white bg-[var(--accent-red)] hover:bg-[var(--accent-red-hover)] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--accent-red)]"
        >
          Начать тест
        </button>
      </div>
    </header>
  );
};
