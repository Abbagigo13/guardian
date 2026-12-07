import React, { useState } from 'react';
import { ArchitectureIsometricSvg } from './IsometricDiagrams';

const ARCH_VIEWS = [
  {
    id: 'payment-context',
    title: '8-Field PaymentContext Verifier',
    summary:
      'Every sponsored type 0x53 transaction passes through deterministic 8-field inspection before sponsor quota commitment.',
    bullets: [
      'Verifies sender, target contract, and 4-byte function selector against the active allowlist.',
      'Validates gasLimit, maxFeePerGas, rolling windowNonce, sessionExpiry, and sponsor policySignature.',
      'Preserves true EOA or agent identity directly in msg.sender with zero proxy wrapping.',
    ],
  },
  {
    id: 'gas-ceiling',
    title: 'Per-Selector gas_limit Ceiling Engine',
    summary:
      'Neutralizes inclusion-time gas griefing by capping submitted gas_limit per contract and function selector.',
    bullets: [
      'Pharos charges sponsored transactions by gas_limit at block inclusion without unused-gas refunds.',
      'Guardian rejects inflated calls (e.g. 450,000 vs 85,000 ceiling) prior to sponsor balance deduction.',
      'Margins are calibrated from real eth_estimateGas traces via npx guardian profile.',
    ],
  },
  {
    id: 'agent-vault',
    title: 'x402 Agent Session & Rate-Limit Vault',
    summary:
      'Isolates autonomous AI agent keys into bounded hourly tx windows and cumulative PHRS spend ceilings.',
    bullets: [
      'Enforces rolling 3600-second transaction counters per agent address.',
      'Locks session keys to a strict validUntil block timestamp TTL.',
      'Prevents compromised or prompt-injected agents from draining protocol sponsor reserves.',
    ],
  },
  {
    id: 'activation-gate',
    title: 'Account Activation & Control Gate',
    summary:
      'Enforces Pharos Atlantic’s activate-once precondition and delivers deterministic Account A vs. Account B boundary verification.',
    bullets: [
      'Checks sender transaction nonce > 0 before admitting type 0x53 sponsorship envelopes.',
      'Cleanly rejects unactivated Account B callers with UnactivatedSponsorCaller.',
      'Produces reproducible pass/fail artifacts for protocol audits and reviewer harnesses.',
    ],
  },
];

export const ArchitectureSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = ARCH_VIEWS[activeIndex];

  return (
    <section
      id="architecture"
      className="bg-[#141414] bg-grid-dark text-[#EAE7E1] py-20 sm:py-28 border-b border-[#262626]"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="font-display font-semibold text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.12] tracking-[-0.03em] text-white [text-wrap:balance]">
            Defense-in-depth for type 0x53 sponsorship
          </h2>
          <p className="text-[15px] text-[#A3A3A3] mt-3">
            Four layered verification gates inside GuardianSponsor.sol inspect every sponsored transaction before quota deduction.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Vertical Navigation Menu */}
          <div className="lg:col-span-4 space-y-2">
            {ARCH_VIEWS.map((view, idx) => {
              const active = activeIndex === idx;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left px-5 py-4 rounded-md border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1A1A1A] border-[#1A3BFF] text-white'
                      : 'bg-transparent border-[#262626] text-[#A3A3A3] hover:bg-[#1A1A1A]/60 hover:text-[#EAE7E1]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#1A3BFF]">0{idx + 1}</span>
                    {active && (
                      <span className="text-[11px] font-mono text-[#93C5FD]">Active Layer</span>
                    )}
                  </div>
                  <div className="font-display font-semibold text-[15px] mt-1">
                    {view.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Interactive Schematic & Technical Breakdown */}
          <div className="lg:col-span-8 bg-[#1A1A1A] border border-[#262626] rounded-lg p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-6">
              <ArchitectureIsometricSvg activeIndex={activeIndex} />
            </div>

            <div className="md:col-span-6 space-y-4">
              <div className="font-mono text-xs text-[#93C5FD]">
                Layer 0{activeIndex + 1} · GuardianSponsor.sol
              </div>
              <h3 className="font-display font-semibold text-xl text-white tracking-tight">
                {current.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#A3A3A3]">
                {current.summary}
              </p>
              <ul className="space-y-2.5 pt-2 border-t border-[#262626]">
                {current.bullets.map((b) => (
                  <li key={b} className="text-xs leading-relaxed text-[#D4D4D4] flex items-start gap-2.5">
                    <span className="font-mono text-[#1A3BFF] shrink-0">-</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
