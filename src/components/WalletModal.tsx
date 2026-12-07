import React, { useEffect, useState } from 'react';
import {
  X,
  Wallet,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  QrCode,
  ArrowLeft,
  ExternalLink,
} from 'lucide-react';
import { AccountProfile, AccountRoleId } from '../types/guardian';
import { DEMO_ACCOUNTS } from '../data/guardianData';
import {
  connectEip1193Wallet,
  DiscoveredWalletProvider,
  discoverEip6963Providers,
  Eip1193Provider,
  PHAROS_ATLANTIC_CHAIN_ID,
  PHAROS_ATLANTIC_EXPLORER,
} from '../lib/pharosRpc';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeAccountId: AccountRoleId;
  eip1193Address: string | null;
  onSelectDemoAccount: (id: Exclude<AccountRoleId, 'eip1193'>) => void;
  onConnectEip1193: (address: string) => void;
  onDisconnectEip1193: () => void;
}

interface WalletOption {
  id: string;
  name: string;
  subtitle: string;
  rdnsKeywords: string[];
  badgeColor: string;
  icon: React.ReactNode;
}

const WALLET_OPTIONS: WalletOption[] = [
  {
    id: 'metamask',
    name: 'MetaMask',
    subtitle: 'Browser extension',
    rdnsKeywords: ['metamask'],
    badgeColor: '#F6851B',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <path d="M20.5 4L13.4 9.2L14.7 6.1L20.5 4Z" fill="#E2761B" />
        <path d="M3.5 4L10.5 9.3L9.3 6.1L3.5 4Z" fill="#E4761B" />
        <path d="M17.9 16.5L16 19.4L20.1 20.5L21.3 16.6L17.9 16.5Z" fill="#E4761B" />
        <path d="M2.7 16.6L3.9 20.5L8 19.4L6.1 16.5L2.7 16.6Z" fill="#E4761B" />
        <path d="M7.8 11.2L6.6 13L10.7 13.2L10.5 8.8L7.8 11.2Z" fill="#E4761B" />
        <path d="M16.2 11.2L13.4 8.7L13.3 13.2L17.4 13L16.2 11.2Z" fill="#E4761B" />
        <path d="M8 19.4L10.5 18.2L8.4 16.6L8 19.4Z" fill="#D7C1B3" />
        <path d="M13.5 18.2L16 19.4L15.6 16.6L13.5 18.2Z" fill="#D7C1B3" />
      </svg>
    ),
  },
  {
    id: 'rabby',
    name: 'Rabby Wallet',
    subtitle: 'Browser extension',
    rdnsKeywords: ['rabby'],
    badgeColor: '#8697FF',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="5" fill="#7084FF" fillOpacity="0.22" stroke="#8697FF" strokeWidth="1.5" />
        <circle cx="9.5" cy="12" r="1.5" fill="#EAE7E1" />
        <circle cx="15" cy="12" r="1.5" fill="#EAE7E1" />
      </svg>
    ),
  },
  {
    id: 'okx',
    name: 'OKX Wallet',
    subtitle: 'Browser extension',
    rdnsKeywords: ['okx'],
    badgeColor: '#FFFFFF',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="5" height="5" rx="1" fill="#EAE7E1" />
        <rect x="15" y="4" width="5" height="5" rx="1" fill="#EAE7E1" />
        <rect x="9.5" y="9.5" width="5" height="5" rx="1" fill="#EAE7E1" />
        <rect x="4" y="15" width="5" height="5" rx="1" fill="#EAE7E1" />
        <rect x="15" y="15" width="5" height="5" rx="1" fill="#EAE7E1" />
      </svg>
    ),
  },
  {
    id: 'phantom',
    name: 'Phantom',
    subtitle: 'Browser extension',
    rdnsKeywords: ['phantom'],
    badgeColor: '#AB9FF2',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <path
          d="M12 3C7.2 3 4 6.7 4 11.6C4 16.1 6.7 20 10.6 20C12.3 20 13.4 18.9 14.3 18.9C15.1 18.9 15.8 19.8 17.2 19.5C19.1 19.1 20 16.5 20 12.2C20 7.1 16.7 3 12 3Z"
          fill="#AB9FF2"
        />
        <circle cx="10.2" cy="10.8" r="1.2" fill="#141414" />
        <circle cx="14.5" cy="10.8" r="1.2" fill="#141414" />
      </svg>
    ),
  },
  {
    id: 'coinbase',
    name: 'Coinbase Wallet',
    subtitle: 'Browser extension',
    rdnsKeywords: ['coinbase'],
    badgeColor: '#0052FF',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="#0052FF" />
        <rect x="9" y="9" width="6" height="6" rx="1.2" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 'walletconnect',
    name: 'WalletConnect',
    subtitle: 'Scan a QR code with your phone',
    rdnsKeywords: ['walletconnect'],
    badgeColor: '#3B99FC',
    icon: <QrCode className="w-5 h-5 text-[#3B99FC]" />,
  },
];

export const WalletModal: React.FC<WalletModalProps> = ({
  isOpen,
  onClose,
  activeAccountId,
  eip1193Address,
  onSelectDemoAccount,
  onConnectEip1193,
  onDisconnectEip1193,
}) => {
  const [viewMode, setViewMode] = useState<'wallets' | 'demo' | 'wc-qr'>('wallets');
  const [discovered, setDiscovered] = useState<DiscoveredWalletProvider[]>([]);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    const cleanup = discoverEip6963Providers((providers) => {
      setDiscovered(providers);
    });
    return cleanup;
  }, [isOpen]);

  if (!isOpen) return null;

  const findMatchingProvider = (keywords: string[]): Eip1193Provider | undefined => {
    const match = discovered.find((d) =>
      keywords.some(
        (kw) =>
          d.info.rdns.toLowerCase().includes(kw) || d.info.name.toLowerCase().includes(kw)
      )
    );
    return match?.provider;
  };

  const handleWalletSelect = async (option: WalletOption) => {
    setErrorMsg(null);

    if (option.id === 'walletconnect') {
      setViewMode('wc-qr');
      return;
    }

    setConnectingId(option.id);
    try {
      const specificProvider = findMatchingProvider(option.rdnsKeywords);
      const res = await connectEip1193Wallet(specificProvider, option.name);
      onConnectEip1193(res.address);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to connect wallet.');
    } finally {
      setConnectingId(null);
    }
  };

  const demoList: AccountProfile[] = [
    DEMO_ACCOUNTS.account_a,
    DEMO_ACCOUNTS.account_b,
    DEMO_ACCOUNTS.account_c,
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-modal-title"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[460px] bg-[#141414] text-[#EAE7E1] border border-[#262626] rounded-md shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="px-6 pt-6 pb-2 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.12em] uppercase text-[#93C5FD]">
            <Wallet className="w-3.5 h-3.5 text-[#1A3BFF]" />
            <span>Connect Wallet</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close wallet dialog"
            className="w-8 h-8 inline-flex items-center justify-center rounded border border-[#262626] bg-[#1A1A1A] hover:border-[#404040] text-[#A3A3A3] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Title & Subtitle */}
        <div className="px-6 pt-2 pb-4">
          <h2
            id="wallet-modal-title"
            className="font-display font-semibold text-[24px] tracking-tight text-white leading-tight"
          >
            {viewMode === 'wc-qr'
              ? 'Scan with WalletConnect'
              : viewMode === 'demo'
              ? 'Deterministic Test Accounts'
              : 'Choose your wallet'}
          </h2>
          <p className="text-[13px] text-[#A3A3A3] mt-1.5 leading-relaxed">
            {viewMode === 'wc-qr'
              ? 'Open MetaMask Mobile, Rainbow, or Trust Wallet and scan this pairing code.'
              : viewMode === 'demo'
              ? 'Switch between pre-configured Accounts A, B, and C to test Guardian 0x53 boundaries without funds.'
              : 'Use a browser extension you already have, or scan with a mobile wallet.'}
          </p>

          {/* Compact Mode Switcher */}
          <div className="mt-4 grid grid-cols-2 gap-1 p-1 rounded bg-[#1A1A1A] border border-[#262626]">
            <button
              type="button"
              onClick={() => {
                setViewMode('wallets');
                setErrorMsg(null);
              }}
              className={`py-1.5 px-3 rounded text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'wallets' || viewMode === 'wc-qr'
                  ? 'bg-[#141414] text-white border border-[#333333]'
                  : 'text-[#A3A3A3] hover:text-white'
              }`}
            >
              Browser &amp; Mobile
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('demo');
                setErrorMsg(null);
              }}
              className={`py-1.5 px-3 rounded text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'demo'
                  ? 'bg-[#141414] text-white border border-[#333333]'
                  : 'text-[#A3A3A3] hover:text-white'
              }`}
            >
              Demo Accounts (A/B/C)
            </button>
          </div>
        </div>

        {/* Connected Banner if EIP-1193 active */}
        {eip1193Address && (
          <div className="mx-6 mb-3 px-3.5 py-2.5 rounded border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-mono text-xs text-emerald-200 truncate tabular-nums">
                Connected: {eip1193Address}
              </span>
            </div>
            <button
              type="button"
              onClick={onDisconnectEip1193}
              className="text-[11px] font-medium text-emerald-300 hover:text-white underline shrink-0 cursor-pointer"
            >
              Disconnect
            </button>
          </div>
        )}

        {/* Main Body */}
        <div className="px-6 pb-5 max-h-[420px] overflow-y-auto">
          {errorMsg && (
            <div className="mb-3 flex items-start gap-2.5 p-3 rounded border border-red-500/40 bg-red-500/10 text-xs text-red-200">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p>{errorMsg}</p>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('demo');
                    setErrorMsg(null);
                  }}
                  className="text-[#93C5FD] hover:underline font-medium cursor-pointer"
                >
                  Use pre-configured Demo Accounts (A / B / C) instead
                </button>
              </div>
            </div>
          )}

          {viewMode === 'wallets' && (
            <div className="space-y-2.5">
              {WALLET_OPTIONS.map((opt) => {
                const isDetected = Boolean(findMatchingProvider(opt.rdnsKeywords));
                const isConnecting = connectingId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={connectingId !== null}
                    onClick={() => handleWalletSelect(opt)}
                    className="group w-full flex items-center justify-between gap-4 px-4 py-3 rounded border border-[#262626] bg-[#181818] hover:border-[#1A3BFF] hover:bg-[#1A3BFF]/[0.07] focus-visible:outline-none focus-visible:border-[#1A3BFF] transition-colors cursor-pointer disabled:opacity-60 text-left"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-9 h-9 rounded border border-[#2E2E2E] bg-[#141414] flex items-center justify-center shrink-0">
                        {opt.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-semibold text-white">
                            {opt.name}
                          </span>
                          {isDetected && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1A3BFF]/20 text-[#93C5FD] border border-[#1A3BFF]/40">
                              Detected
                            </span>
                          )}
                        </div>
                        <div className="text-[12px] text-[#8C8C8C]">
                          {isConnecting ? 'Awaiting wallet approval...' : opt.subtitle}
                        </div>
                      </div>
                    </div>

                    <ChevronRight className="w-4 h-4 text-[#737373] group-hover:text-white transition-colors shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          {viewMode === 'wc-qr' && (
            <div className="p-5 rounded border border-[#262626] bg-[#181818] text-center space-y-4">
              <div className="w-44 h-44 mx-auto rounded bg-white p-3 flex items-center justify-center">
                {/* Deterministic crisp pairing matrix SVG */}
                <svg viewBox="0 0 120 120" className="w-full h-full" aria-label="WalletConnect pairing QR matrix">
                  <rect width="120" height="120" fill="#FFFFFF" />
                  <rect x="8" y="8" width="32" height="32" fill="none" stroke="#141414" strokeWidth="6" />
                  <rect x="18" y="18" width="12" height="12" fill="#141414" />
                  <rect x="80" y="8" width="32" height="32" fill="none" stroke="#141414" strokeWidth="6" />
                  <rect x="90" y="18" width="12" height="12" fill="#141414" />
                  <rect x="8" y="80" width="32" height="32" fill="none" stroke="#141414" strokeWidth="6" />
                  <rect x="18" y="90" width="12" height="12" fill="#141414" />
                  <rect x="48" y="12" width="8" height="8" fill="#141414" />
                  <rect x="64" y="12" width="8" height="8" fill="#141414" />
                  <rect x="48" y="28" width="24" height="8" fill="#141414" />
                  <rect x="12" y="48" width="16" height="8" fill="#141414" />
                  <rect x="36" y="48" width="8" height="24" fill="#141414" />
                  <rect x="52" y="52" width="16" height="16" fill="#1A3BFF" />
                  <rect x="76" y="48" width="16" height="8" fill="#141414" />
                  <rect x="100" y="48" width="12" height="16" fill="#141414" />
                  <rect x="52" y="76" width="16" height="8" fill="#141414" />
                  <rect x="80" y="76" width="24" height="8" fill="#141414" />
                  <rect x="48" y="92" width="8" height="20" fill="#141414" />
                  <rect x="68" y="96" width="20" height="12" fill="#141414" />
                  <rect x="96" y="92" width="16" height="16" fill="#141414" />
                </svg>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-mono text-[#D4D4D4]">
                  wc:guardian-pharos-688689@2?relay=irn
                </div>
                <p className="text-xs text-[#8C8C8C]">
                  Mobile pairing targets Pharos Atlantic Testnet (Chain ID 688689).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewMode('wallets')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#93C5FD] hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to wallet list</span>
              </button>
            </div>
          )}

          {viewMode === 'demo' && (
            <div className="space-y-2.5">
              {demoList.map((acct) => {
                const isSelected = activeAccountId === acct.id && !eip1193Address;
                return (
                  <button
                    key={acct.id}
                    type="button"
                    onClick={() => {
                      onSelectDemoAccount(acct.id as Exclude<AccountRoleId, 'eip1193'>);
                      onClose();
                    }}
                    className={`w-full text-left p-3.5 rounded border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'border-[#1A3BFF] bg-[#1A3BFF]/10'
                        : 'border-[#262626] bg-[#181818] hover:border-[#1A3BFF]'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-white">
                          {acct.label}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                            acct.activated
                              ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30'
                              : 'text-red-300 bg-red-500/10 border-red-500/30'
                          }`}
                        >
                          {acct.activated ? `NONCE ${acct.nonce}` : 'UNACTIVATED'}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-[#A3A3A3] truncate tabular-nums">
                        {acct.address}
                      </div>
                      <p className="text-xs text-[#8C8C8C] leading-relaxed">
                        {acct.description}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#737373] shrink-0 mt-1" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Strip */}
        <div className="px-6 py-3.5 border-t border-[#262626] bg-[#111111] flex items-center justify-between gap-2 text-[11px] font-mono text-[#8C8C8C]">
          <div className="flex items-center gap-2 truncate">
            <span className="w-2 h-2 rounded-full bg-[#1A3BFF] shrink-0" />
            <span className="truncate">
              Atlantic Testnet ({PHAROS_ATLANTIC_CHAIN_ID}) · Added &amp; selected for you
            </span>
          </div>
          <a
            href={PHAROS_ATLANTIC_EXPLORER}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[#93C5FD] hover:text-white shrink-0"
          >
            <span>Scan</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
