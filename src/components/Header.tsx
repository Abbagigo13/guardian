import React, { useState } from 'react';
import { Menu, X, Wallet } from 'lucide-react';
import { AccountProfile } from '../types/guardian';

interface HeaderProps {
  simulationMode: boolean;
  onToggleSimulationMode: () => void;
  activeAccount: AccountProfile;
  eip1193Address: string | null;
  onOpenWalletModal: () => void;
  onJumpToDocsTab: (tab: 'getting-started' | 'documentation' | 'api') => void;
}

export const Header: React.FC<HeaderProps> = ({
  simulationMode,
  onToggleSimulationMode,
  activeAccount,
  eip1193Address,
  onOpenWalletModal,
  onJumpToDocsTab,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const displayAddress = eip1193Address
    ? `${eip1193Address.slice(0, 6)}...${eip1193Address.slice(-4)}`
    : `Connect Wallet`;

  const navItems = [
    { label: 'Overview', href: '#overview' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Live Console', href: '#live-console' },
    { label: 'Architecture', href: '#architecture' },
    {
      label: 'Docs & API',
      href: '#docs',
      onClick: () => onJumpToDocsTab('documentation'),
    },
    {
      label: 'Getting Started',
      href: '#docs',
      onClick: () => onJumpToDocsTab('getting-started'),
    },
    { label: 'FAQ', href: '#faq' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#141414]/95 backdrop-blur-md border-b border-[#262626]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Geometric Cube Mark + Wordmark + Network Badge */}
        <a
          href="#overview"
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A3BFF] rounded-sm"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M12 2L21 7V17L12 22L3 17V7L12 2Z"
              fill="#1A3BFF"
              fillOpacity="0.18"
              stroke="#1A3BFF"
              strokeWidth="1.5"
            />
            <path d="M12 2V12M12 12L21 7M12 12L3 7M12 12V22" stroke="#1A3BFF" strokeWidth="1.4" />
            <circle cx="12" cy="12" r="2" fill="#EAE7E1" />
          </svg>
          <span className="font-display font-semibold text-[16px] tracking-tight text-[#EAE7E1]">
            Guardian
          </span>
          <span className="hidden xl:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono tracking-wider text-[#A3A3A3] border border-[#262626] bg-[#1A1A1A]">
            ATLANTIC TESTNET · 688689
          </span>
        </a>

        {/* Center Nav Links */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={item.onClick}
              className="text-[13px] font-medium text-[#A3A3A3] hover:text-[#EAE7E1] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            role="switch"
            aria-checked={simulationMode}
            onClick={onToggleSimulationMode}
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#262626] bg-[#1A1A1A] hover:border-[#404040] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Toggle Simulation Mode to test boundary checks without a funded wallet"
          >
            <span className="text-[12px] font-medium text-[#D4D4D4]">Simulation Mode</span>
            <span
              className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                simulationMode ? 'bg-[#1A3BFF]' : 'bg-[#333333]'
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  simulationMode ? 'translate-x-3.5' : 'translate-x-0.5'
                }`}
              />
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenWalletModal}
            title={
              eip1193Address
                ? `Connected: ${eip1193Address}`
                : `Connect browser wallet or switch harness account (${activeAccount.label})`
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EAE7E1] text-[#141414] hover:bg-white text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Wallet className="w-3.5 h-3.5 shrink-0" />
            <span className="font-mono tabular-nums">{displayAddress}</span>
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#262626] text-[#EAE7E1] hover:bg-[#1A1A1A]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#262626] bg-[#141414] px-4 py-4 space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-[#262626]">
            <span className="text-[11px] font-mono text-[#A3A3A3]">
              ATLANTIC TESTNET · 688689
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={simulationMode}
              onClick={onToggleSimulationMode}
              className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-[#262626] bg-[#1A1A1A] text-[12px] text-[#EAE7E1]"
            >
              <span>Simulation Mode: {simulationMode ? 'On' : 'Off'}</span>
            </button>
          </div>
          <nav className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => {
                  item.onClick?.();
                  setMobileOpen(false);
                }}
                className="px-3 py-2.5 rounded text-[13px] font-medium text-[#D4D4D4] hover:bg-[#1A1A1A] hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};
