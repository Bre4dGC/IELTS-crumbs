import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn';
import { NAV_ITEMS } from './navigation';

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 lg:hidden',
        isOpen ? 'pointer-events-auto' : 'pointer-events-none',
      )}
      aria-hidden={!isOpen}
    >
      <div
        onClick={onClose}
        className={cn(
          'fixed inset-0 bg-black/35 transition-opacity duration-200 ease-out',
          isOpen ? 'opacity-100' : 'opacity-0',
        )}
      />

      <aside
        className={cn(
          'fixed inset-y-0 right-0 flex w-72 flex-col border-l border-slate-200 bg-white transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-6">
          <span className="font-serif text-[20px] font-medium tracking-[-0.02em] text-slate-900">
            IELTS Crumbs
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile navigation" className="flex-1 space-y-1 p-4">
          {NAV_ITEMS.map(({ label, path }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'block rounded-full border px-4 py-2.5 text-[15px] transition-colors duration-150 ease-out',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-accent)]/35',
                  isActive
                    ? 'border-slate-200 bg-slate-100 font-medium text-slate-900'
                    : 'border-transparent text-slate-600 hover:bg-slate-100/70 hover:text-slate-900',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </div>
  );
}
