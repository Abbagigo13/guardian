import React from 'react';
import {
  Play,
  RefreshCw,
  CheckCircle2,
  ShieldAlert,
  AlertTriangle,
  RotateCcw,
  ChevronRight,
} from 'lucide-react';
import { RpcTelemetry, SimulationCategory, SimulationRecord } from '../types/guardian';

interface LiveConsoleProps {
  simulations: SimulationRecord[];
  activeFilter: SimulationCategory;
  onFilterChange: (cat: SimulationCategory) => void;
  telemetry: RpcTelemetry;
  loadingTelemetry: boolean;
  onRefreshTelemetry: () => void;
  onOpenBoundaryModal: () => void;
  onSelectSimulation: (sim: SimulationRecord) => void;
  sponsorBalancePhrs: number;
  blockedGasSaved: number;
  lastBanner: { type: 'success' | 'error'; message: string } | null;
  onDismissBanner: () => void;
}

const FILTER_TABS: { id: SimulationCategory; label: string }[] = [
  { id: 'all', label: 'All Simulations' },
  { id: 'happy_path', label: 'Happy Path (Account A)' },
  { id: 'griefing_blocked', label: 'Gas-Limit Griefing Blocked' },
  { id: 'rate_limited', label: 'Agent Rate-Limit Exceeded' },
  { id: 'unactivated', label: 'Unactivated Control (Account B)' },
];

export const LiveConsole: React.FC<LiveConsoleProps> = ({
  simulations,
  activeFilter,
  onFilterChange,
  telemetry,
  loadingTelemetry,
  onRefreshTelemetry,
  onOpenBoundaryModal,
  onSelectSimulation,
  sponsorBalancePhrs,
  blockedGasSaved,
  lastBanner,
  onDismissBanner,
}) => {
  const filteredRows =
    activeFilter === 'all'
      ? simulations
      : simulations.filter((row) => row.category === activeFilter);

  const renderVerdictBadge = (row: SimulationRecord) => {
    const ratio = row.submittedGasLimit / row.selectorCeiling;

    if (row.verdict === 'APPROVED 0x53') {
      if (ratio >= 0.85) {
        return (
          <div className="inline-flex flex-col items-end gap-0.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>SPONSORED (0x53)</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-700">
              <AlertTriangle className="w-3 h-3 text-amber-600" />
              <span>QUOTA WARNING ({Math.round(ratio * 100)}%)</span>
            </span>
          </div>
        );
      }

      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>APPROVED 0x53</span>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono font-medium bg-red-50 text-red-800 border border-red-200 whitespace-nowrap">
        <ShieldAlert className="w-3.5 h-3.5 text-red-600 shrink-0" />
        <span>{row.verdict}</span>
      </span>
    );
  };

  return (
    <section
      id="live-console"
      className="relative z-20 bg-[#EAE7E1] pb-16 sm:pb-20"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="-mt-32 sm:-mt-36 bg-white text-[#141414] border border-[#D8D4CC] rounded-lg shadow-[0_24px_60px_-24px_rgba(20,20,20,0.28)] overflow-hidden">
          {/* Console Top Header Strip */}
          <div className="px-5 sm:px-6 py-4 border-b border-[#D8D4CC] flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#FFFFFF]">
            <div className="flex flex-wrap items-center gap-2">
              {FILTER_TABS.map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onFilterChange(tab.id)}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#141414] text-white'
                        : 'bg-[#F4F2EE] text-[#57534E] hover:text-[#141414] hover:bg-[#EAE7E1]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {/* Live Block Height Telemetry */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-[#D8D4CC] bg-[#F4F2EE] text-xs font-mono tabular-nums">
                {loadingTelemetry ? (
                  <span className="inline-block w-36 h-4 rounded bg-[#D8D4CC] animate-pulse" />
                ) : (
                  <>
                    <span className="text-[#57534E]">
                      {telemetry.source === 'atlantic-rpc' ? 'Atlantic RPC' : 'Sim Mode'}
                    </span>
                    <span aria-hidden="true" className="text-[#A3A3A3]">·</span>
                    <span className="font-semibold text-[#141414]">
                      Block #{telemetry.blockNumber.toLocaleString()}
                    </span>
                    <span aria-hidden="true" className="text-[#A3A3A3]">·</span>
                    <span className="text-[#57534E]">{telemetry.gasPriceGwei} Gwei</span>
                  </>
                )}
                <button
                  type="button"
                  onClick={onRefreshTelemetry}
                  aria-label="Refresh Pharos Atlantic block telemetry"
                  className="ml-1 text-[#57534E] hover:text-[#1A3BFF] cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingTelemetry ? 'animate-spin' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenBoundaryModal}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A3BFF] hover:bg-[#254EDB] text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Run Boundary Test</span>
              </button>
            </div>
          </div>

          {/* Active Quota Telemetry Summary Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#D8D4CC] border-b border-[#D8D4CC] bg-[#F4F2EE]/50">
            <div className="px-6 py-3.5 flex items-baseline justify-between gap-4">
              <span className="text-xs font-medium text-[#57534E]">Sponsor Pool Balance</span>
              <span className="font-mono text-sm font-semibold text-[#141414] tabular-nums">
                {sponsorBalancePhrs.toFixed(6)} PHRS
              </span>
            </div>
            <div className="px-6 py-3.5 flex items-baseline justify-between gap-4">
              <span className="text-xs font-medium text-[#57534E]">Griefing Gas Blocked</span>
              <span className="font-mono text-sm font-semibold text-[#1A3BFF] tabular-nums">
                {blockedGasSaved.toLocaleString()} gas saved
              </span>
            </div>
            <div className="px-6 py-3.5 flex items-baseline justify-between gap-4">
              <span className="text-xs font-medium text-[#57534E]">Active Policy Rules</span>
              <span className="font-mono text-sm font-semibold text-[#141414] tabular-nums">
                3 Selectors · 8-Field Check
              </span>
            </div>
          </div>

          {/* Inline Error or Success Feedback Banner */}
          {lastBanner && (
            <div
              className={`px-6 py-3 border-b flex items-center justify-between gap-4 text-xs ${
                lastBanner.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
              role="status"
            >
              <div className="flex items-center gap-2 font-mono">
                {lastBanner.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span>{lastBanner.message}</span>
              </div>
              <button
                type="button"
                onClick={onDismissBanner}
                className="text-xs underline opacity-80 hover:opacity-100 cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Data Table or Skeleton / Empty State */}
          {loadingTelemetry && simulations.length === 0 ? (
            <div className="p-6 space-y-3">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="h-11 rounded bg-[#F4F2EE] animate-pulse" />
              ))}
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="px-6 py-14 text-center space-y-3">
              <p className="text-sm font-medium text-[#141414]">
                No simulation records match the selected boundary filter.
              </p>
              <p className="text-xs text-[#57534E]">
                Reset filters or run a new 0x53 boundary check to populate telemetry.
              </p>
              <button
                type="button"
                onClick={() => onFilterChange('all')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D8D4CC] bg-[#F4F2EE] hover:bg-[#EAE7E1] text-xs font-medium text-[#141414] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D8D4CC] bg-[#F4F2EE]/40 text-[11px] font-semibold uppercase tracking-wider text-[#57534E]">
                    <th className="py-3 pl-6 pr-4 sticky left-0 bg-[#FAF9F6] z-10 whitespace-nowrap">
                      Tx Hash / Sim ID
                    </th>
                    <th className="py-3 px-4 whitespace-nowrap">Account Role</th>
                    <th className="py-3 px-4 whitespace-nowrap">Target &amp; Selector</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Submitted gas_limit</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Selector Ceiling</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Quota Deducted</th>
                    <th className="py-3 pl-4 pr-6 text-right whitespace-nowrap">Policy Verdict</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE7E1] text-[13px]">
                  {filteredRows.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => onSelectSimulation(row)}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectSimulation(row);
                        }
                      }}
                      className="group hover:bg-[#F4F2EE]/75 transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-[#1A3BFF]/5"
                    >
                      <td className="py-3.5 pl-6 pr-4 sticky left-0 bg-white group-hover:bg-[#F7F6F2] transition-colors whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div>
                            <div className="font-mono text-xs font-semibold text-[#141414] tabular-nums">
                              {row.id}
                            </div>
                            <div className="font-mono text-[11px] text-[#57534E] tabular-nums">
                              {row.txHash.slice(0, 12)}...{row.txHash.slice(-6)}
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-[#A3A3A3] opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-medium text-[#141414]">{row.accountRole}</div>
                        <div className="font-mono text-[11px] text-[#57534E] tabular-nums">
                          {row.msgSenderPreserved.slice(0, 8)}...{row.msgSenderPreserved.slice(-4)}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-mono text-xs text-[#141414]">{row.signature}</div>
                        <div className="font-mono text-[11px] text-[#57534E]">
                          {row.targetName} · {row.selector}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        <span
                          className={
                            row.submittedGasLimit > row.selectorCeiling
                              ? 'text-red-700 font-semibold'
                              : 'text-[#141414]'
                          }
                        >
                          {row.submittedGasLimit.toLocaleString()}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-[#57534E] tabular-nums whitespace-nowrap">
                        {row.selectorCeiling.toLocaleString()}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        {row.quotaDeductedPhrs > 0
                          ? `${row.quotaDeductedPhrs.toFixed(6)} PHRS`
                          : '0.000000 PHRS'}
                      </td>

                      <td className="py-3.5 pl-4 pr-6 text-right whitespace-nowrap">
                        {renderVerdictBadge(row)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Subtle Footer Hint */}
          <div className="px-6 py-3 border-t border-[#D8D4CC] bg-[#F4F2EE]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#57534E]">
            <span>
              Click any transaction row to inspect all 8 fields of its <code className="font-mono">PaymentContext</code> struct.
            </span>
            <span className="font-mono tabular-nums">
              Showing {filteredRows.length} of {simulations.length} deterministic simulations
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
