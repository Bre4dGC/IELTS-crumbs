import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, SlidersHorizontal, User } from 'lucide-react';
import { cn } from '../../lib/cn';
import { AiSettingsModal } from './AiSettingsModal';
import { NAV_ITEMS } from './navigation';
import { ThemeToggle } from './ThemeToggle';

export interface HeaderProps {
  onOpenSidebar: () => void;
  onOpenProfile: () => void;
}

function BrandMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className="h-6 w-6 shrink-0"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="var(--c-accent)" />
      <rect x="8" y="8" width="7" height="7" rx="2" fill="var(--c-on-accent)" />
      <rect x="17" y="8" width="7" height="7" rx="2" fill="var(--c-on-accent)" fillOpacity="0.65" />
      <rect x="8" y="17" width="16" height="7" rx="2" fill="var(--c-on-accent)" fillOpacity="0.9" />
    </svg>
  );
}

export function Header({ onOpenSidebar, onOpenProfile }: HeaderProps) {
  const [isAiSettingsOpen, setIsAiSettingsOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 h-16 border-b border-slate-200/80 bg-slate-50/90 backdrop-blur-md">
        <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
          <NavLink
            to="/"
            end
            className="flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35"
          >
            <BrandMark />
            <span className="font-serif text-[20px] font-medium tracking-[-0.02em] text-slate-900">
              IELTS Crumbs
            </span>
          </NavLink>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {NAV_ITEMS.map(({ label, path }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-full border px-2.5 py-1.5 text-[13px] whitespace-nowrap transition-colors duration-150 ease-out xl:px-3 xl:text-sm',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35',
                    isActive
                      ? 'border-slate-200 bg-white font-medium text-slate-900'
                      : 'border-transparent text-slate-600 hover:bg-slate-100/80 hover:text-slate-900',
                  )
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />

            <button
              type="button"
              onClick={onOpenProfile}
              aria-label="Study profile"
              title="Study profile & Band target"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all duration-150 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35"
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setIsAiSettingsOpen(true)}
              aria-label="AI settings"
              title="AI settings & diagnostics"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all duration-150 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenSidebar}
              aria-label="Open navigation"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35 lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <AiSettingsModal
        isOpen={isAiSettingsOpen}
        onClose={() => setIsAiSettingsOpen(false)}
      />
    </>
  );
}
