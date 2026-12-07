import React from 'react';
import {
  Gauge,
  KeyRound,
  Timer,
  Terminal,
  UserCheck,
  ShieldCheck,
  Activity,
  Layers,
  FileCode2,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Gauge,
    title: 'Per-Selector Gas Ceilings',
    desc: 'Enforce strict maxGasLimit caps per (target, bytes4) pair to defeat Pharos inclusion-time gas griefing.',
  },
  {
    icon: KeyRound,
    title: 'x402 Agent Session Budgets',
    desc: 'Grant AI agents capped PHRS spend allowances tied to unix expiration timestamps without raw key custody.',
  },
  {
    icon: Timer,
    title: 'Rolling Window Rate Limiter',
    desc: 'Cap burst submissions per agent using 3600-second sliding counters tracked inside GuardianSponsor.',
  },
  {
    icon: Terminal,
    title: 'CLI Gas Profiler (npx guardian)',
    desc: 'Inspect ABI selectors against Atlantic RPC and automatically compute 1.15x calibrated ceiling configs.',
  },
  {
    icon: UserCheck,
    title: 'Native msg.sender Preservation',
    desc: 'Preserve exact caller identity on-chain without EIP-2771 trusted forwarders or smart-account proxies.',
  },
  {
    icon: ShieldCheck,
    title: 'Account A/B/C Boundary Harness',
    desc: 'Deterministic 5-check test suite validating Activated A, Unactivated Control B, and Griefer C scenarios.',
  },
  {
    icon: Activity,
    title: 'Real-Time Quota Burn Telemetry',
    desc: 'Monitor block-by-block sponsor pool PHRS burn, selector utilization ratios, and blocked gas savings.',
  },
  {
    icon: Layers,
    title: 'Zero-Bundler 0x53 Builder',
    desc: 'Construct native Pharos type 0x53 envelopes in TypeScript and submit directly to Atlantic JSON-RPC.',
  },
  {
    icon: FileCode2,
    title: 'PharosExamples-Ready Solidity',
    desc: 'Clean, auditable Solidity 0.8.24 reference contracts ready to drop into Foundry or Hardhat workflows.',
  },
];

export const FeaturesSection: React.FC = () => {
  return (
    <section className="bg-[#EAE7E1] text-[#141414] py-20 sm:py-28 border-b border-[#D8D4CC]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display font-semibold text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.12] tracking-[-0.03em] text-[#141414] [text-wrap:balance]">
            Built for Pharos dApps, RealFi protocols &amp; autonomous agents
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#D8D4CC] bg-white">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="p-7 border-r border-b border-[#D8D4CC] hover:bg-[#F4F2EE]/60 transition-colors"
              >
                <div className="w-9 h-9 rounded border border-[#D8D4CC] bg-[#F4F2EE] flex items-center justify-center mb-5 text-[#1A3BFF]">
                  <Icon className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <h3 className="font-display font-semibold text-base tracking-tight text-[#141414]">
                  {feat.title}
                </h3>
                <p className="text-[14px] leading-[1.6] text-[#57534E] mt-2">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
