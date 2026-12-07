import React from 'react';

const PROBLEM_ROWS = [
  {
    index: '01',
    title: 'Inclusion-Time Gas Risk',
    subtitle: 'Why naive gas sponsorship drains in two blocks',
    body: 'Pharos charges sponsored type 0x53 transactions by their declared gas_limit at inclusion rather than refunding unused gas. Without per-selector maxGasLimit ceilings, an adversary can submit a routine call with gas_limit: 5,000,000 and exhaust an entire dApp sponsor pool in two blocks.',
    metric: 'Up to 58x quota waste prevented',
  },
  {
    index: '02',
    title: 'Agent-Native Guardrails',
    subtitle: 'Bounded autonomy for x402 agent workflows',
    body: 'Autonomous x402 agents need to pay for settlement and API triggers without holding raw, unbounded PHRS private keys. Guardian binds every agent session to explicit contract allowlists, per-selector gas caps, rolling hourly tx limits, and hard block-timestamp TTL expiry.',
    metric: 'Contract + Selector + TTL isolation',
  },
  {
    index: '03',
    title: 'Native msg.sender Preserved',
    subtitle: 'Zero ERC-4337 bundler or EntryPoint bloat',
    body: 'Instead of routing calls through smart-account proxies or rewriting existing dApp contracts for meta-transactions, Pharos type 0x53 validates sponsorship natively while preserving the user or agent address directly in msg.sender.',
    metric: '0 ABI changes required on target',
  },
];

export const ProblemSection: React.FC = () => {
  return (
    <section className="bg-[#EAE7E1] bg-grid-light text-[#141414] py-20 sm:py-28 border-b border-[#D8D4CC]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <h2 className="font-display font-semibold text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.12] tracking-[-0.03em] text-[#141414] [text-wrap:balance]">
            Native sponsorship removes UX friction—unless an unguarded quota gets drained in two blocks.
          </h2>
        </div>

        <div className="border-t border-[#D8D4CC] divide-y divide-[#D8D4CC]">
          {PROBLEM_ROWS.map((row) => (
            <div
              key={row.index}
              className="py-9 sm:py-11 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
            >
              <div className="lg:col-span-5 flex items-baseline gap-4">
                <span className="font-mono text-sm font-semibold text-[#1A3BFF] tabular-nums shrink-0">
                  {row.index} /
                </span>
                <div>
                  <h3 className="font-display font-semibold text-xl sm:text-2xl tracking-tight text-[#141414]">
                    {row.title}
                  </h3>
                  <p className="text-sm text-[#57534E] mt-1">{row.subtitle}</p>
                </div>
              </div>

              <div className="lg:col-span-5">
                <p className="text-[15px] leading-[1.65] text-[#44403C]">
                  {row.body}
                </p>
              </div>

              <div className="lg:col-span-2 lg:text-right">
                <span className="font-mono text-xs font-medium text-[#141414] tabular-nums">
                  {row.metric}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
