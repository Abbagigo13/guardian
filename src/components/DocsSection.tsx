import React, { useState } from 'react';
import { Copy, Check, Terminal, BookOpen, Code2 } from 'lucide-react';

export type DocsTab = 'getting-started' | 'documentation' | 'api';

interface DocsSectionProps {
  activeTab: DocsTab;
  onTabChange: (tab: DocsTab) => void;
}

const CodeBlock: React.FC<{ title: string; code: string }> = ({ title, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="border border-[#D8D4CC] rounded-md overflow-hidden bg-white">
      <div className="px-4 py-2.5 bg-[#F4F2EE] border-b border-[#D8D4CC] flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-medium text-[#57534E]">{title}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#D8D4CC] bg-white hover:bg-[#EAE7E1] text-[11px] font-medium text-[#141414] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-600" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 bg-[#141414] text-[#EAE7E1] font-mono text-xs leading-relaxed overflow-x-auto">
        <code>{code}</code>
      </pre>
    </div>
  );
};

export const DocsSection: React.FC<DocsSectionProps> = ({ activeTab, onTabChange }) => {
  const tabs: { id: DocsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'getting-started', label: 'Getting Started', icon: Terminal },
    { id: 'documentation', label: 'Documentation', icon: BookOpen },
    { id: 'api', label: 'API & Contract Reference', icon: Code2 },
  ];

  return (
    <section
      id="docs"
      className="bg-[#EAE7E1] bg-grid-light text-[#141414] py-20 sm:py-28 border-b border-[#D8D4CC]"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display font-semibold text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.12] tracking-[-0.03em] text-[#141414] [text-wrap:balance]">
              Developer portal &amp; deterministic integration guide
            </h2>
            <p className="text-[15px] text-[#57534E] mt-2">
              Deploy GuardianSponsor.sol on Pharos Atlantic (Chain ID 688689), profile selector ceilings, and verify all 5 boundary checks.
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg bg-white border border-[#D8D4CC]">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#141414] text-white'
                      : 'text-[#57534E] hover:text-[#141414] hover:bg-[#F4F2EE]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Getting Started */}
        {activeTab === 'getting-started' && (
          <div id="getting-started" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-6">
              <div className="bg-white border border-[#D8D4CC] rounded-lg p-6 space-y-4">
                <div className="text-xs font-mono text-[#1A3BFF] font-medium">
                  01. SDK Installation
                </div>
                <h3 className="font-display font-semibold text-lg text-[#141414]">
                  Install Guardian SDK &amp; CLI Profiler
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Install the TypeScript SDK and deterministic boundary test harness in your Hardhat or Foundry workspace.
                </p>
                <CodeBlock
                  title="Terminal"
                  code={`npm install @guardian-pharos/sdk ethers@^6.13.0
npx guardian init --network pharos-atlantic`}
                />
              </div>

              <div className="bg-white border border-[#D8D4CC] rounded-lg p-6 space-y-4">
                <div className="text-xs font-mono text-[#1A3BFF] font-medium">
                  02. Pharos Atlantic Environment
                </div>
                <h3 className="font-display font-semibold text-lg text-[#141414]">
                  Configure Chain ID 688689 &amp; RPC
                </h3>
                <CodeBlock
                  title=".env"
                  code={`PHAROS_RPC_URL="https://atlantic.dplabs-internal.com"
PHAROS_CHAIN_ID=688689
PHAROS_EXPLORER="https://atlantic.pharosscan.xyz"
SPONSOR_PRIVATE_KEY="0x..."
GUARDIAN_SPONSOR_ADDRESS="0x4E81dA309F184B6e7920C14A82f3B509A120E77A"`}
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="bg-white border border-[#D8D4CC] rounded-lg p-6 space-y-4">
                <div className="text-xs font-mono text-[#1A3BFF] font-medium">
                  03. Deploy GuardianSponsor.sol
                </div>
                <h3 className="font-display font-semibold text-lg text-[#141414]">
                  Deploy Vault &amp; Seed Sponsor Quota
                </h3>
                <CodeBlock
                  title="scripts/deploy.ts"
                  code={`forge create src/GuardianSponsor.sol:GuardianSponsor \\
  --rpc-url $PHAROS_RPC_URL \\
  --private-key $SPONSOR_PRIVATE_KEY \\
  --value 2ether`}
                />
              </div>

              <div className="bg-white border border-[#D8D4CC] rounded-lg p-6 space-y-4">
                <div className="text-xs font-mono text-[#1A3BFF] font-medium">
                  04. Execute 5 Deterministic Boundary Checks
                </div>
                <h3 className="font-display font-semibold text-lg text-[#141414]">
                  Run Account A / B / C Verification Harness
                </h3>
                <CodeBlock
                  title="npm run test:boundaries"
                  code={`$ npm run test:boundaries
  [PASS] Check 1: Account A (Activated) settleX402 @ 82,000 gas -> APPROVED 0x53
  [PASS] Check 2: Account C (Griefer) settleX402 @ 450,000 gas -> REJECTED: GAS_CEILING
  [PASS] Check 3: Account B (Unactivated, nonce=0) -> REJECTED: UNACTIVATED
  [PASS] Check 4: Account C burst 61st tx in 3600s window -> REJECTED: RATE_LIMIT
  [PASS] Check 5: Expired x402 session TTL -> REJECTED: SESSION_EXPIRED`}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Documentation */}
        {activeTab === 'documentation' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white border border-[#D8D4CC] rounded-lg p-6 space-y-3">
              <div className="font-mono text-xs text-[#1A3BFF]">Guide 01</div>
              <h3 className="font-display font-semibold text-lg">
                Zero-ABI Target Integration
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Pharos type <code className="font-mono">0x53</code> executes sponsorship natively at the protocol layer. Target contracts like <code className="font-mono">x402SettlementHub</code> do not need <code className="font-mono">ERC2771Context</code> or <code className="font-mono">_msgSender()</code> overrides—<code className="font-mono">msg.sender</code> remains the exact EOA or AI agent address.
              </p>
              <CodeBlock
                title="Target Contract (Unmodified)"
                code={`function settleX402(bytes32 orderId) external {
  // msg.sender is Account A directly
  require(authorizedAgents[msg.sender], "Unauthorized");
  _markSettled(orderId, msg.sender);
}`}
              />
            </div>

            <div className="lg:col-span-4 bg-white border border-[#D8D4CC] rounded-lg p-6 space-y-3">
              <div className="font-mono text-xs text-[#1A3BFF]">Guide 02</div>
              <h3 className="font-display font-semibold text-lg">
                Calibrating gas_limit Margins
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Because Pharos deducts sponsor quota based on declared <code className="font-mono">gas_limit</code> at inclusion, never set ceilings to arbitrary constants like <code className="font-mono">1,000,000</code>. Profile real calldata and multiply by <code className="font-mono">1.15</code>.
              </p>
              <CodeBlock
                title="CLI Gas Profiler"
                code={`const profile = await profileSelectorGas({
  target: "0x71D4...B410",
  signature: "settleX402(bytes32)",
  safetyFactor: 1.15
});
// estimated: 72,400 -> recommended ceiling: 85,000`}
              />
            </div>

            <div className="lg:col-span-4 bg-white border border-[#D8D4CC] rounded-lg p-6 space-y-3">
              <div className="font-mono text-xs text-[#1A3BFF]">Guide 03</div>
              <h3 className="font-display font-semibold text-lg">
                One-Time Account Activation
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Every sender address must execute at least one standard transaction (<code className="font-mono">nonce &gt; 0</code>) on Pharos Atlantic before submitting type <code className="font-mono">0x53</code> envelopes. Guardian validates nonce state upfront to isolate unactivated Account B wallets cleanly.
              </p>
              <CodeBlock
                title="Activation Gate Check"
                code={`const nonce = await provider.getTransactionCount(sender);
if (nonce === 0) {
  throw new Error("UnactivatedSponsorCaller");
}`}
              />
            </div>
          </div>
        )}

        {/* Tab 3: API & Contract Reference */}
        {activeTab === 'api' && (
          <div className="space-y-6">
            {/* Solidity Reference Table */}
            <div className="bg-white border border-[#D8D4CC] rounded-lg overflow-hidden">
              <div className="px-6 py-4 bg-[#F4F2EE] border-b border-[#D8D4CC] flex items-center justify-between">
                <h3 className="font-display font-semibold text-base">
                  GuardianSponsor.sol — Contract Methods
                </h3>
                <span className="font-mono text-xs text-[#57534E]">Solidity ^0.8.24</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#D8D4CC] text-xs font-semibold uppercase tracking-wider text-[#57534E] bg-[#FAF9F6]">
                      <th className="py-3 px-6 whitespace-nowrap">Method Signature</th>
                      <th className="py-3 px-6 whitespace-nowrap">Access</th>
                      <th className="py-3 px-6">Behavior &amp; Invariants</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE7E1]">
                    <tr>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#1A3BFF] whitespace-nowrap">
                        validateSponsoredTx(PaymentContext ctx)
                      </td>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#57534E] whitespace-nowrap">
                        external view/nonpayable
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[#44403C]">
                        Validates all 8 context fields, checks sender activation, enforces <code className="font-mono">ctx.gasLimit &lt;= policy.maxGasLimit</code>, increments rolling window counter, and deducts session budget.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#1A3BFF] whitespace-nowrap">
                        setSelectorPolicy(address target, bytes4 selector, uint256 maxGasLimit, uint32 maxTxPerWindow)
                      </td>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#57534E] whitespace-nowrap">
                        onlySponsorAdmin
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[#44403C]">
                        Registers or updates an allowlisted <code className="font-mono">(target, selector)</code> gas ceiling and 3600-second burst cap.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#1A3BFF] whitespace-nowrap">
                        createAgentSession(address agent, uint48 validUntil, uint256 maxBudget)
                      </td>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#57534E] whitespace-nowrap">
                        onlySponsorAdmin
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[#44403C]">
                        Binds an x402 agent key to a hard expiration timestamp and maximum cumulative PHRS quota allocation.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#1A3BFF] whitespace-nowrap">
                        depositSponsorQuota() payable
                      </td>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#57534E] whitespace-nowrap">
                        external payable
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[#44403C]">
                        Credits native PHRS into the Guardian sponsor pool used to underwrite verified type <code className="font-mono">0x53</code> transactions.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* TypeScript SDK & Pharos Atlantic JSON-RPC Reference */}
            <div className="bg-white border border-[#D8D4CC] rounded-lg overflow-hidden">
              <div className="px-6 py-4 bg-[#F4F2EE] border-b border-[#D8D4CC] flex items-center justify-between">
                <h3 className="font-display font-semibold text-base">
                  TypeScript SDK &amp; Pharos Atlantic JSON-RPC
                </h3>
                <span className="font-mono text-xs text-[#57534E]">
                  https://atlantic.dplabs-internal.com
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#D8D4CC] text-xs font-semibold uppercase tracking-wider text-[#57534E] bg-[#FAF9F6]">
                      <th className="py-3 px-6 whitespace-nowrap">API / Endpoint</th>
                      <th className="py-3 px-6 whitespace-nowrap">Parameters</th>
                      <th className="py-3 px-6">Return Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE7E1]">
                    <tr>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#1A3BFF] whitespace-nowrap">
                        buildSponsored0x53Tx(opts)
                      </td>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#57534E]">
                        sender, target, selector, gasLimit, windowNonce
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[#44403C]">
                        Returns RLP-encoded native type <code className="font-mono">0x53</code> transaction envelope and 8-field <code className="font-mono">PaymentContext</code> payload.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#1A3BFF] whitespace-nowrap">
                        profileSelectorGas(opts)
                      </td>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#57534E]">
                        target, signature, sampleArgs, safetyFactor
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[#44403C]">
                        Executes <code className="font-mono">eth_estimateGas</code> against Atlantic RPC and outputs calibrated <code className="font-mono">maxGasLimit</code> ceiling.
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#1A3BFF] whitespace-nowrap">
                        simulateBoundaryChecks(cfg)
                      </td>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#57534E]">
                        accountA, accountB, accountC, rpcUrl
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[#44403C]">
                        Runs the 5 deterministic boundary assertions (Happy Path, Gas Griefing, Unactivated B, Rate Limit, Expired TTL).
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#141414] whitespace-nowrap">
                        JSON-RPC: eth_blockNumber / eth_getTransactionCount
                      </td>
                      <td className="py-3.5 px-6 font-mono text-xs text-[#57534E]">
                        Chain ID 688689 (0xa8231)
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[#44403C]">
                        Live Atlantic Testnet block height, gas price, and one-time activation nonce verification.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
