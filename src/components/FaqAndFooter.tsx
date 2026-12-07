import React, { useState } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { PHAROS_ATLANTIC_EXPLORER, PHAROS_ATLANTIC_RPC } from '../lib/pharosRpc';

const FAQ_ITEMS = [
  {
    q: 'Why does Pharos require per-selector gas_limit ceilings?',
    a: 'Under Pharos Network’s inclusion-time gas charging model, sponsored type 0x53 transactions debit the sponsor pool according to their declared gas_limit at block inclusion rather than refunding unused gas after execution. Without a per-selector maxGasLimit ceiling, a malicious caller can submit a lightweight function call with gas_limit: 5,000,000 and drain an entire sponsor pool in two blocks.',
  },
  {
    q: 'Why must an address be activated once before sending 0x53 transactions?',
    a: 'Pharos Atlantic requires an EOA or agent wallet to hold initialized on-chain account state (transaction nonce > 0) before the protocol accepts type 0x53 sponsored envelopes. Guardian checks sender activation upfront so unactivated wallets (Account B) fail deterministically with UnactivatedSponsorCaller instead of causing opaque RPC rejections.',
  },
  {
    q: 'How does Guardian protect a sponsor pool from a prompt-injected AI agent?',
    a: 'Every x402 agent key is bound to an explicit GuardianSponsor session policy combining four independent boundaries: an allowlist of (target, bytes4 selector) pairs, per-selector gas ceilings, a 3600-second rolling transaction rate limit, and a cumulative PHRS budget paired with a strict unix validUntil TTL.',
  },
  {
    q: 'Does the target contract need to be upgraded or inherit special meta-tx code?',
    a: 'No. Because Pharos supports native type 0x53 gas sponsorship at the execution layer, GuardianSponsor enforces quotas without wrapping calls in smart-account proxies or requiring ERC-2771 _msgSender() rewrites. Target contracts continue reading standard msg.sender.',
  },
  {
    q: 'How do reviewers reproduce the Account A vs. Account B boundary tests?',
    a: 'Reviewers can click "Run Boundary Test" in the Live Console above (with Simulation Mode enabled for zero-setup testing), or run "npm run test:boundaries" locally against Pharos Atlantic (Chain ID 688689) to observe Account A passing at 82,000 gas, Account B failing as unactivated, and Account C blocked at 450,000 gas.',
  },
];

interface FaqAndFooterProps {
  onJumpToDocsTab: (tab: 'getting-started' | 'documentation' | 'api') => void;
}

export const FaqAndFooter: React.FC<FaqAndFooterProps> = ({ onJumpToDocsTab }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      {/* Band 7A: FAQ Accordion on Warm Alabaster */}
      <section id="faq" className="bg-[#EAE7E1] text-[#141414] py-20 sm:py-24">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display font-semibold text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.12] tracking-[-0.03em] text-[#141414]">
              Frequently asked questions
            </h2>
            <p className="text-[15px] text-[#57534E] mt-2">
              Protocol mechanics, Pharos Atlantic Chain 688689 constraints, and x402 agent safety.
            </p>
          </div>

          <div className="border-t border-[#D8D4CC] divide-y divide-[#D8D4CC] bg-white border-x border-b rounded-lg overflow-hidden">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-[#F4F2EE]/60 transition-colors cursor-pointer"
                  >
                    <span className="font-display font-semibold text-[15px] sm:text-base text-[#141414]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#57534E] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm leading-[1.65] text-[#57534E]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 7B: Obsidian Footer */}
      <footer className="bg-[#141414] text-[#EAE7E1] border-t border-[#262626] py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#262626]">
            {/* Brand Column */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
                <span className="font-display font-semibold text-base tracking-tight text-white">
                  Guardian
                </span>
              </div>
              <p className="text-sm text-[#A3A3A3] max-w-sm leading-relaxed">
                Native type 0x53 gas-limit griefing shield and x402 autonomous agent session-quota guard engineered for Pharos Network.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-[#262626] bg-[#1A1A1A] text-xs font-mono text-[#D4D4D4]">
                <span>Pharos Atlantic Testnet</span>
                <span aria-hidden="true" className="text-[#525252]">·</span>
                <span>Chain ID 688689</span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-2 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                Portal
              </div>
              <ul className="space-y-2 text-sm text-[#D4D4D4]">
                <li>
                  <a href="#live-console" className="hover:text-white transition-colors">
                    Boundary Simulator
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-white transition-colors">
                    Workflow &amp; Sliders
                  </a>
                </li>
                <li>
                  <a href="#architecture" className="hover:text-white transition-colors">
                    0x53 Architecture
                  </a>
                </li>
                <li>
                  <a
                    href="#docs"
                    onClick={() => onJumpToDocsTab('documentation')}
                    className="hover:text-white transition-colors"
                  >
                    Documentation
                  </a>
                </li>
              </ul>
            </div>

            {/* Pharos Network Links */}
            <div className="md:col-span-2 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                Pharos Atlantic
              </div>
              <ul className="space-y-2 text-sm text-[#D4D4D4]">
                <li>
                  <a
                    href={PHAROS_ATLANTIC_EXPLORER}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white transition-colors"
                  >
                    <span>PharosScan Explorer</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
                <li className="font-mono text-xs text-[#A3A3A3] break-all">
                  RPC: {PHAROS_ATLANTIC_RPC}
                </li>
                <li>
                  <a
                    href="#docs"
                    onClick={() => onJumpToDocsTab('api')}
                    className="hover:text-white transition-colors"
                  >
                    Contract &amp; SDK API
                  </a>
                </li>
              </ul>
            </div>

            {/* Repository Structure */}
            <div className="md:col-span-3 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
                Repository Structure
              </div>
              <pre className="p-3 rounded bg-[#1A1A1A] border border-[#262626] font-mono text-[11px] leading-relaxed text-[#A3A3A3]">
{`guardian-pharos/
├── contracts/GuardianSponsor.sol
├── sdk/src/build0x53.ts
├── cli/src/profileSelector.ts
└── test/boundaries.spec.ts`}
              </pre>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#737373]">
            <span>Guardian 0x53 Shield · Built for Pharos Atlantic Testnet (688689)</span>
            <span className="font-mono">Apache-2.0 Reference Implementation</span>
          </div>
        </div>
      </footer>
    </>
  );
};
