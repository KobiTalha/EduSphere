'use client';

import { useState } from 'react';
import type { PropsWithChildren } from 'react';
import { Menu, X } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function DashboardLayout({ children }: PropsWithChildren) {
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
      {navOpen && (
        <button
          type="button"
          className="scrim"
          aria-label="Close navigation"
          onClick={() => setNavOpen(false)}
        />
      )}
      <main className="main-area">
        <header className="topbar">
          <button
            type="button"
            className="icon-button mobile-menu"
            onClick={() => setNavOpen(!navOpen)}
            aria-label={navOpen ? 'Close menu' : 'Open menu'}
          >
            {navOpen ? <X /> : <Menu />}
          </button>
          <Topbar />
        </header>
        {children}
      </main>
    </div>
  );
}
