import React, { useState } from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    id: 0,
    tabLabel: 'Step 1: One-Time Activation',
    heading: 'Activate the EOA or agent address once on Pharos Atlantic',
    description:
      'Pharos requires a sender address to have prior on-chain state (nonce > 0) before validating type 0x53 sponsored envelopes. Guardian detects unactivated wallets (Account B) upfront and prevents wasted bundler or sponsor validation calls.',
    solidityNote: 'Nonce check & activation verification',
  },
  {
    id: 1,
    tabLabel: 'Step 2: Profile Selector Gas',
    heading: 'Calibrate deterministic per-selector gas_limit ceilings',
    description:
      'Use the Guardian CLI profiler to measure eth_estimateGas across target ABI selectors and apply a tight safety margin (e.g., 1.15x). Any type 0x53 submission exceeding maxGasLimit is rejected before inclusion-time quota deduction.',
    solidityNote: 'Selector ceiling calibration',
  },
  {
    id: 2,
    tabLabel: 'Step 3: Configure Agent Policy',
    heading: 'Bind x402 autonomous agents to rolling windows & TTL budgets',
    description:
      'Provision scoped session policies specifying maximum transactions per 3600-second rolling window, cumulative PHRS burn caps, and a strict validUntil unix timestamp so prompt-injected agents cannot drain the treasury.',
    solidityNote: 'x402 session quota binding',
  },
  {
    id: 3,
    tabLabel: 'Step 4: Sign & Submit 0x53',
    heading: 'Assemble type 0x53 transaction with native msg.sender preserved',
    description:
      'The Guardian SDK constructs the 8-field PaymentContext, requests sponsor policy endorsement, and broadcasts a native type 0x53 envelope directly to Pharos Atlantic RPC—zero smart-account proxy or target contract rewrite required.',
    solidityNote: '0x53 envelope broadcast',
  },
];

export const WorkflowSection: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [maxGasLimit, setMaxGasLimit] = useState(85000);
  const [maxTxPerHour, setMaxTxPerHour] = useState(60);
  const [sessionTtlHours, setSessionTtlHours] = useState(24);

  const current = WORKFLOW_STEPS[activeStep];
  const estimatedCostPhrs = (((maxGasLimit * 1.25) / 1e9) * maxTxPerHour).toFixed(5);

  const getCodeForStep = () => {
    if (activeStep === 0) {
      return `// Step 1: Verify one-time activation on Chain 688689
const status = await guardian.checkActivation({
  address: "0xA1049c3E8B2107F452a9D44C1208bE73F1908F2C",
  rpcUrl: "https://atlantic.dplabs-internal.com"
});
// status.activated === true (nonce: 27)
// Unactivated Account B (nonce: 0) -> rejected cleanly`;
    }
    if (activeStep === 1) {
      return `// Step 2: Enforce calibrated selector ceiling on-chain
await guardianSponsor.setSelectorPolicy(
  0x71D48a20C59B14029E11F3389C04a2A71290B410, // x402SettlementHub
  bytes4(0x8a29f1c4),                         // settleX402(bytes32)
  ${maxGasLimit},                             // maxGasLimit ceiling
  ${maxTxPerHour}                             // maxTxPerWindow (3600s)
);`;
    }
    if (activeStep === 2) {
      return `// Step 3: Bind x402 Agent session budget & TTL
uint48 validUntil = uint48(block.timestamp + ${sessionTtlHours} hours);
uint256 maxBudget = ${estimatedCostPhrs} ether; // Max hourly exposure

await guardianSponsor.createAgentSession(
  agentAddress,
  validUntil,
  maxBudget
);`;
    }
    return `// Step 4: Build & broadcast native Pharos type 0x53 tx
const txHash = await guardian.buildSponsored0x53Tx({
  sender: agentAddress,
  target: "0x71D48a20C59B14029E11F3389C04a2A71290B410",
  selector: "0x8a29f1c4",
  gasLimit: ${Math.min(maxGasLimit, Math.round(maxGasLimit * 0.94))}, // <= ${maxGasLimit} ceiling
  windowNonce: 13,
  sessionExpiryHours: ${sessionTtlHours}
});`;
  };

  return (
    <section
      id="how-it-works"
      className="bg-[#EAE7E1] text-[#141414] py-20 sm:py-28 border-b border-[#D8D4CC]"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="font-display font-semibold text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.12] tracking-[-0.03em] text-[#141414] [text-wrap:balance]">
            From wallet activation to bounded gasless execution
          </h2>
        </div>

        {/* Step Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {WORKFLOW_STEPS.map((step) => {
            const isActive = activeStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(step.id)}
                className={`px-4 py-2.5 rounded-full text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-white text-[#57534E] border-[#D8D4CC] hover:border-[#141414] hover:text-[#141414]'
                }`}
              >
                {step.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Split Interactive Showcase Card */}
        <div className="bg-white border border-[#D8D4CC] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Side: Visual State Diagram + Live Parameter Sliders */}
          <div className="lg:col-span-6 p-6 sm:p-8 bg-[#F4F2EE]/60 border-b lg:border-b-0 lg:border-r border-[#D8D4CC] space-y-6">
            {/* Visual State Pipeline */}
            <div className="p-4 rounded-md bg-white border border-[#D8D4CC] space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-[#57534E]">
                <span>Policy State Machine</span>
                <span className="text-[#1A3BFF] font-medium">{current.solidityNote}</span>
              </div>

              <div className="grid grid-cols-4 gap-2 items-center">
                {['Nonce > 0', 'Gas Ceiling', 'Rate Window', '0x53 Exec'].map((node, idx) => {
                  const reached = idx <= activeStep;
                  return (
                    <div
                      key={node}
                      className={`p-2.5 rounded border text-center transition-colors ${
                        reached
                          ? 'bg-[#1A3BFF]/[0.07] border-[#1A3BFF] text-[#141414]'
                          : 'bg-[#F4F2EE] border-[#D8D4CC] text-[#78716C]'
                      }`}
                    >
                      <div className="flex items-center justify-center mb-1">
                        {reached ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1A3BFF]" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5 text-[#A8A29E]" />
                        )}
                      </div>
                      <div className="font-mono text-[11px] font-medium truncate">{node}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Policy Sliders */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="wf-gas-slider" className="font-medium text-[#141414]">
                    Selector <code className="font-mono">maxGasLimit</code>
                  </label>
                  <span className="font-mono font-semibold text-[#1A3BFF] tabular-nums">
                    {maxGasLimit.toLocaleString()} gas
                  </span>
                </div>
                <input
                  id="wf-gas-slider"
                  type="range"
                  min={50000}
                  max={250000}
                  step={5000}
                  value={maxGasLimit}
                  onChange={(e) => setMaxGasLimit(Number(e.target.value))}
                  className="w-full accent-[#1A3BFF] cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="wf-rate-slider" className="font-medium text-[#141414]">
                    Rolling Rate Limit (<code className="font-mono">maxTxPerHour</code>)
                  </label>
                  <span className="font-mono font-semibold text-[#1A3BFF] tabular-nums">
                    {maxTxPerHour} tx / hr
                  </span>
                </div>
                <input
                  id="wf-rate-slider"
                  type="range"
                  min={10}
                  max={120}
                  step={5}
                  value={maxTxPerHour}
                  onChange={(e) => setMaxTxPerHour(Number(e.target.value))}
                  className="w-full accent-[#1A3BFF] cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="wf-ttl-slider" className="font-medium text-[#141414]">
                    Agent Session TTL (<code className="font-mono">sessionTTL</code>)
                  </label>
                  <span className="font-mono font-semibold text-[#1A3BFF] tabular-nums">
                    {sessionTtlHours} hours
                  </span>
                </div>
                <input
                  id="wf-ttl-slider"
                  type="range"
                  min={1}
                  max={72}
                  step={1}
                  value={sessionTtlHours}
                  onChange={(e) => setSessionTtlHours(Number(e.target.value))}
                  className="w-full accent-[#1A3BFF] cursor-pointer"
                />
              </div>

              <div className="pt-2 border-t border-[#D8D4CC] flex items-center justify-between text-xs">
                <span className="text-[#57534E]">Worst-case hourly sponsor exposure:</span>
                <span className="font-mono font-semibold text-[#141414] tabular-nums">
                  {estimatedCostPhrs} PHRS / hr
                </span>
              </div>
            </div>
          </div>

          {/* Right Side: Step Explanation + Live Code State Change */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="text-xs font-mono font-medium text-[#1A3BFF]">
                {current.tabLabel}
              </div>
              <h3 className="font-display font-semibold text-xl sm:text-2xl tracking-tight text-[#141414]">
                {current.heading}
              </h3>
              <p className="text-[15px] leading-[1.65] text-[#57534E]">
                {current.description}
              </p>
            </div>

            <div className="rounded-md bg-[#141414] text-[#EAE7E1] p-4 sm:p-5 overflow-x-auto border border-[#262626]">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#A3A3A3] mb-3 pb-2 border-b border-[#262626]">
                <span>Reactive Policy State</span>
                <span>Atlantic Chain ID 688689</span>
              </div>
              <pre className="font-mono text-xs leading-relaxed text-[#E5E5E5] whitespace-pre">
                <code>{getCodeForStep()}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
