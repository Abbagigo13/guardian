import React from 'react';
import { Github } from 'lucide-react';
import { REPO_URL } from '../lib/chain';
import type { Route } from '../lib/router';

const link = (active: boolean) =>
  `px-1 py-1 transition-colors ${active ? 'text-white' : 'text-[#A3A3A3] hover:text-white'}`;

export const SiteHeader: React.FC<{ route: Route }> = ({ route }) => (
  <header className="sticky top-0 z-40 bg-[#141414]/95 backdrop-blur-md border-b border-[#262626]">
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
      <a href="#/" className="flex items-center gap-2.5 font-display font-semibold text-white">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 2L21 7V17L12 22L3 17V7L12 2Z" fill="#1A3BFF" fillOpacity="0.18" stroke="#1A3BFF" strokeWidth="1.5" />
          <path d="M12 2V12M12 12L21 7M12 12L3 7M12 12V22" stroke="#1A3BFF" strokeWidth="1.4" />
        </svg>
        Guardian
        <span className="hidden md:inline font-mono text-xs text-[#A3A3A3] font-normal">Pharos Atlantic · 688689</span>
      </a>
      <nav className="flex items-center gap-4 sm:gap-6 text-sm">
        <a href="#/" className={link(route === '/')}>Dashboard</a>
        <a href="#/how-it-works" className={link(route === '/how-it-works')}>How it works</a>
        <a href="#/docs" className={link(route === '/docs')}>Docs</a>
        <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[#A3A3A3] hover:text-white">
          <Github className="w-4 h-4" /> <span className="hidden sm:inline">GitHub</span>
        </a>
      </nav>
    </div>
  </header>
);
