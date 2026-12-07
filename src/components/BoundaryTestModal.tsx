import React, { useState } from 'react';
import { X, Play, AlertTriangle, ShieldCheck } from 'lucide-react';
import { AccountProfile, AccountRoleId, SelectorPolicy } from '../types/guardian';
import { DEMO_ACCOUNTS, SELECTOR_POLICIES } from '../data/guardianData';

interface BoundaryTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeAccount: AccountProfile;
  eip1193Address: string | null;
  onExecuteTest: (params: {
    accountId: AccountRoleId;
    address: string;
    accountRole: string;
    activated: boolean;
    windowTxCount: number;
    windowTxLimit: number;
    sessionExpired: boolean;
    policy: SelectorPolicy;
    submittedGasLimit: number;
  }) => void;
}

export const BoundaryTestModal: React.FC<BoundaryTestModalProps> = ({
  isOpen,
  onClose,
  activeAccount,
  eip1193Address,
  onExecuteTest,
}) => {
  const [selectedAccountId, setSelectedAccountId] = useState<AccountRoleId>(activeAccount.id);
  const [selectedSelector, setSelectedSelector] = useState<string>(SELECTOR_POLICIES[0].selector);
  const [gasLimit, setGasLimit] = useState<number>(82000);
  const [simulateBurstExhausted, setSimulateBurstExhausted] = useState<boolean>(false);
  const [simulateExpiredTtl, setSimulateExpiredTtl] = useState<boolean>(false);

  if (!isOpen) return null;

  const policy =
    SELECTOR_POLICIES.find((p) => p.selector === selectedSelector) || SELECTOR_POLICIES[0];

  const accountObj: AccountProfile =
    selectedAccountId === 'eip1193' && eip1193Address
      ? {
          ...activeAccount,
          id: 'eip1193',
          label: 'Connected Wallet (EIP-1193)',
          shortRole: 'Connected Wallet',
          address: eip1193Address,
        }
      : DEMO_ACCOUNTS[
          (selectedAccountId === 'eip1193' ? 'account_a' : selectedAccountId) as Exclude<
            AccountRoleId,
            'eip1193'
          >
        ];

  const exceedsCeiling = gasLimit > policy.maxGasLimit;

  const applyPreset = (preset: 'happy' | 'grief' | 'unactivated' | 'rate_limit') => {
    if (preset === 'happy') {
      setSelectedAccountId('account_a');
      setSelectedSelector(SELECTOR_POLICIES[0].selector);
      setGasLimit(82000);
      setSimulateBurstExhausted(false);
      setSimulateExpiredTtl(false);
    } else if (preset === 'grief') {
      setSelectedAccountId('account_c');
      setSelectedSelector(SELECTOR_POLICIES[0].selector);
      setGasLimit(450000);
      setSimulateBurstExhausted(false);
      setSimulateExpiredTtl(false);
    } else if (preset === 'unactivated') {
      setSelectedAccountId('account_b');
      setSelectedSelector(SELECTOR_POLICIES[1].selector);
      setGasLimit(110000);
      setSimulateBurstExhausted(false);
      setSimulateExpiredTtl(false);
    } else {
      setSelectedAccountId('account_c');
      setSelectedSelector(SELECTOR_POLICIES[2].selector);
      setGasLimit(152000);
      setSimulateBurstExhausted(true);
      setSimulateExpiredTtl(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onExecuteTest({
      accountId: accountObj.id,
      address: accountObj.address,
      accountRole: accountObj.shortRole,
      activated: accountObj.activated,
      windowTxCount: simulateBurstExhausted ? policy.maxTxPerHour : accountObj.windowTxCount,
      windowTxLimit: policy.maxTxPerHour,
      sessionExpired: simulateExpiredTtl,
      policy,
      submittedGasLimit: gasLimit,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="boundary-modal-title"
    >
      <div className="w-full max-w-2xl bg-white text-[#141414] border border-[#D8D4CC] rounded-lg overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-[#D8D4CC] bg-[#F4F2EE] flex items-center justify-between">
          <div>
            <h2 id="boundary-modal-title" className="font-display font-semibold text-lg tracking-tight">
              Run 0x53 Boundary Check
            </h2>
            <p className="text-xs text-[#57534E]">
              Test inclusion-time gas ceilings, rolling agent quotas, and activation gates
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close boundary test modal"
            className="w-9 h-9 inline-flex items-center justify-center rounded border border-[#D8D4CC] bg-white hover:bg-[#EAE7E1] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Quick Deterministic Presets */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              Deterministic Presets
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => applyPreset('happy')}
                className="px-3 py-2 rounded border border-[#D8D4CC] bg-[#F4F2EE] hover:border-[#1A3BFF] text-xs font-medium text-left cursor-pointer"
              >
                Happy Path (A)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('grief')}
                className="px-3 py-2 rounded border border-[#D8D4CC] bg-[#F4F2EE] hover:border-[#1A3BFF] text-xs font-medium text-left cursor-pointer"
              >
                Gas Griefing (C)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('unactivated')}
                className="px-3 py-2 rounded border border-[#D8D4CC] bg-[#F4F2EE] hover:border-[#1A3BFF] text-xs font-medium text-left cursor-pointer"
              >
                Unactivated (B)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('rate_limit')}
                className="px-3 py-2 rounded border border-[#D8D4CC] bg-[#F4F2EE] hover:border-[#1A3BFF] text-xs font-medium text-left cursor-pointer"
              >
                Rate Exhausted
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Caller Account */}
            <div>
              <label
                htmlFor="sim-account"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-1.5"
              >
                Caller Role (msg.sender)
              </label>
              <select
                id="sim-account"
                value={selectedAccountId}
                onChange={(e) => setSelectedAccountId(e.target.value as AccountRoleId)}
                className="w-full px-3 py-2.5 rounded border border-[#D8D4CC] bg-white text-sm text-[#141414] focus:outline-none focus:border-[#1A3BFF]"
              >
                <option value="account_a">Account A · Activated Agent</option>
                <option value="account_b">Account B · Unactivated Control</option>
                <option value="account_c">Account C · Griefing Adversary</option>
                {eip1193Address && (
                  <option value="eip1193">
                    Connected EIP-1193 ({eip1193Address.slice(0, 8)}...)
                  </option>
                )}
              </select>
            </div>

            {/* Target & Selector */}
            <div>
              <label
                htmlFor="sim-selector"
                className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-1.5"
              >
                Target &amp; Function Selector
              </label>
              <select
                id="sim-selector"
                value={selectedSelector}
                onChange={(e) => {
                  const next = SELECTOR_POLICIES.find((p) => p.selector === e.target.value);
                  setSelectedSelector(e.target.value);
                  if (next && gasLimit < next.maxGasLimit) {
                    setGasLimit(Math.round(next.estimatedGas * 1.12));
                  }
                }}
                className="w-full px-3 py-2.5 rounded border border-[#D8D4CC] bg-white text-sm font-mono text-[#141414] focus:outline-none focus:border-[#1A3BFF]"
              >
                {SELECTOR_POLICIES.map((p) => (
                  <option key={p.selector} value={p.selector}>
                    {p.signature} · {p.selector}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Gas Limit Slider */}
          <div className="p-4 rounded-md border border-[#D8D4CC] bg-[#F4F2EE]/60 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="sim-gas-limit" className="text-sm font-semibold text-[#141414]">
                Submitted <code className="font-mono">gas_limit</code>
              </label>
              <div className="font-mono text-sm tabular-nums">
                <span className={exceedsCeiling ? 'text-red-600 font-semibold' : 'text-[#1A3BFF] font-semibold'}>
                  {gasLimit.toLocaleString()}
                </span>
                <span className="text-[#57534E]"> / ceiling {policy.maxGasLimit.toLocaleString()}</span>
              </div>
            </div>

            <input
              id="sim-gas-limit"
              type="range"
              min={40000}
              max={500000}
              step={1000}
              value={gasLimit}
              onChange={(e) => setGasLimit(Number(e.target.value))}
              className="w-full accent-[#1A3BFF] cursor-pointer"
            />

            <div className="flex items-center justify-between text-[11px] font-mono text-[#57534E] tabular-nums">
              <span>40,000 gas</span>
              <span>Estimated: {policy.estimatedGas.toLocaleString()}</span>
              <span>500,000 gas</span>
            </div>
          </div>

          {/* Boundary Stress Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-2.5 p-3 rounded border border-[#D8D4CC] cursor-pointer hover:bg-[#F4F2EE]/50">
              <input
                type="checkbox"
                checked={simulateBurstExhausted}
                onChange={(e) => setSimulateBurstExhausted(e.target.checked)}
                className="w-4 h-4 accent-[#1A3BFF]"
              />
              <span className="text-xs font-medium text-[#141414]">
                Simulate rolling window exhaustion ({policy.maxTxPerHour}/{policy.maxTxPerHour} tx)
              </span>
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded border border-[#D8D4CC] cursor-pointer hover:bg-[#F4F2EE]/50">
              <input
                type="checkbox"
                checked={simulateExpiredTtl}
                onChange={(e) => setSimulateExpiredTtl(e.target.checked)}
                className="w-4 h-4 accent-[#1A3BFF]"
              />
              <span className="text-xs font-medium text-[#141414]">
                Simulate expired x402 session TTL
              </span>
            </label>
          </div>

          {/* Pre-flight Verdict Preview */}
          <div
            className={`flex items-start gap-2.5 p-3 rounded border text-xs ${
              !accountObj.activated || exceedsCeiling || simulateBurstExhausted || simulateExpiredTtl
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            {!accountObj.activated || exceedsCeiling || simulateBurstExhausted || simulateExpiredTtl ? (
              <>
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>
                  Pre-flight prediction: <strong>GuardianSponsor</strong> will reject this{' '}
                  <code>0x53</code> request prior to inclusion-time quota charge.
                </span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>
                  Pre-flight prediction: Within ceiling ({gasLimit.toLocaleString()} &le;{' '}
                  {policy.maxGasLimit.toLocaleString()}) and activated. Sponsored <code>0x53</code>{' '}
                  execution will preserve <code>msg.sender</code>.
                </span>
              </>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#D8D4CC]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-[#D8D4CC] text-xs font-medium text-[#141414] hover:bg-[#F4F2EE] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A3BFF] hover:bg-[#254EDB] text-white text-xs font-medium cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run 0x53 Simulation</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
