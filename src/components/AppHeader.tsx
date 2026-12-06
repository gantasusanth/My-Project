import { useEffect, useRef, useState } from 'react';
import { usePortal } from '../context/PortalContext';
import { PERSONAS } from '../data/seed';
import { ScreenId } from '../types';
import { ManeLogo } from './ManeLogo';

const NAV_ITEMS: { id: ScreenId; label: string }[] = [
  { id: 'my-claims', label: 'My claims' },
  { id: 'visit-reports', label: 'Visit reports' },
  { id: 'approvals', label: 'Approvals' },
  { id: 'profile', label: 'Profile & payout' },
];

export function AppHeader() {
  const { screen, activePersona, navigate, switchPersona, signOut, claims, visits } = usePortal();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const pendingApprovalsCount =
    claims.filter((c) => c.status === 'pending').length +
    visits.filter((v) => v.approvalStatus === 'pending').length;

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-[1120px] mx-auto px-gutter-md sm:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-lg sm:gap-gutter-xl min-w-0">
          <button
            type="button"
            onClick={() => navigate('my-claims')}
            className="flex items-center gap-gutter-sm shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <ManeLogo size="sm" />
            <span className="font-title text-title-md text-light-on-surface whitespace-nowrap shrink-0">
              Mane India
            </span>
          </button>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const isActive = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-gutter-md py-gutter-sm rounded font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-120 ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    isActive
                      ? 'bg-light-surface-variant text-light-on-surface'
                      : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'approvals' && pendingApprovalsCount > 0 && (
                    <span className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-sm bg-warning-container text-on-warning-container font-mono text-[11px] tabular-nums">
                      {pendingApprovalsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-gutter-md shrink-0">
          <button
            type="button"
            onClick={() => navigate('submit-claim', { editClaimId: null })}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm min-h-[40px] rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-120 ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>New claim</span>
          </button>

          <div className="relative pl-gutter-md border-l border-light-outline-variant" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Account and role switcher"
              className="flex items-center gap-gutter-sm rounded px-1 py-1 hover:bg-light-surface-container-low transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <div className="w-8 h-8 rounded-full bg-light-surface-variant text-light-on-surface flex items-center justify-center shrink-0">
                <span className="font-label text-label-sm">{activePersona.initials}</span>
              </div>
              <div className="hidden lg:flex flex-col text-left">
                <span className="font-label text-label-lg text-light-on-surface whitespace-nowrap leading-tight">
                  {activePersona.name}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap leading-tight">
                  {activePersona.isManager ? 'Reporting Manager' : activePersona.employeeCode}
                </span>
              </div>
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant"
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 rounded bg-light-surface-container-lowest border border-light-outline-variant shadow-sm py-gutter-xs z-30"
              >
                <div className="px-gutter-md py-gutter-sm border-b border-light-surface-container">
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Switch active workspace view
                  </p>
                </div>
                {PERSONAS.map((persona) => {
                  const selected = persona.id === activePersona.id;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        switchPersona(persona.id);
                        setMenuOpen(false);
                      }}
                      className={`w-full px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors ${
                        selected ? 'bg-light-surface-container-low' : ''
                      }`}
                    >
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <span className="w-7 h-7 rounded-full bg-light-surface-variant text-light-on-surface font-label text-label-sm flex items-center justify-center shrink-0">
                          {persona.initials}
                        </span>
                        <div className="flex flex-col min-w-0">
                          <span className="font-label text-label-lg text-light-on-surface truncate">
                            {persona.name}
                          </span>
                          <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                            {persona.roleTitle}
                          </span>
                        </div>
                      </div>
                      {selected && (
                        <span
                          className="material-symbols-outlined text-[18px] text-light-primary shrink-0"
                          aria-hidden="true"
                        >
                          check
                        </span>
                      )}
                    </button>
                  );
                })}
                <div className="border-t border-light-surface-container mt-gutter-xs pt-gutter-xs">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('profile');
                    }}
                    className="w-full px-gutter-md py-gutter-sm flex items-center gap-gutter-sm text-left font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      settings
                    </span>
                    <span>Profile &amp; payout</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      signOut();
                    }}
                    className="w-full px-gutter-md py-gutter-sm flex items-center gap-gutter-sm text-left font-label text-label-lg text-light-secondary hover:bg-light-error-container"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      logout
                    </span>
                    <span>Sign out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compact mobile nav strip */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-gutter-xs px-gutter-md py-gutter-xs border-t border-light-surface-container overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = screen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`px-gutter-sm py-1.5 rounded font-label text-label-sm whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-light-surface-variant text-light-on-surface'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
