import React from 'react';
import { X, CheckCircle2, ShieldAlert, Copy, Check, ExternalLink } from 'lucide-react';
import { SimulationRecord } from '../types/guardian';
import { PHAROS_ATLANTIC_EXPLORER } from '../lib/pharosRpc';

interface ContextInspectorDrawerProps {
  record: SimulationRecord | null;
  onClose: () => void;
}

export const ContextInspectorDrawer: React.FC<ContextInspectorDrawerProps> = ({
  record,
  onClose,
}) => {
  const [copiedField, setCopiedField] = React.useState<string | null>(null);

  if (!record) return null;

  const isApproved = record.verdict === 'APPROVED 0x53';

  const copyValue = (key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 1600);
  };

  const fields = [
    { index: '01', name: 'sender', type: 'address', value: record.paymentContext.sender },
    { index: '02', name: 'target', type: 'address', value: record.paymentContext.target },
    { index: '03', name: 'selector', type: 'bytes4', value: record.paymentContext.selector },
    {
      index: '04',
      name: 'gasLimit',
      type: 'uint256',
      value: `${record.paymentContext.gasLimit.toLocaleString()} (ceiling: ${record.selectorCeiling.toLocaleString()})`,
    },
    {
      index: '05',
      name: 'maxFeePerGas',
      type: 'uint256',
      value: `${record.paymentContext.maxFeePerGasGwei} Gwei`,
    },
    {
      index: '06',
      name: 'windowNonce',
      type: 'uint64',
      value: String(record.paymentContext.windowNonce),
    },
    {
      index: '07',
      name: 'sessionExpiry',
      type: 'uint48',
      value:
        record.paymentContext.sessionExpiry === 0
          ? '0 (Unprovisioned)'
          : `${record.paymentContext.sessionExpiry} (Unix TTL)`,
    },
    {
      index: '08',
      name: 'policySignature',
      type: 'bytes',
      value: record.paymentContext.policySignature,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="relative z-10 w-full max-w-lg bg-white text-[#141414] h-full overflow-y-auto border-l border-[#D8D4CC] shadow-2xl flex flex-col"
        aria-label="8-Field PaymentContext Inspector"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#D8D4CC] bg-[#F4F2EE] flex items-start justify-between gap-4 sticky top-0 z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#57534E]">
              <span>{record.id}</span>
              <span aria-hidden="true">·</span>
              <span>Block #{record.blockNumber.toLocaleString()}</span>
            </div>
            <h3 className="font-display font-semibold text-lg tracking-tight mt-1">
              8-Field PaymentContext Inspector
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector drawer"
            className="w-9 h-9 inline-flex items-center justify-center rounded border border-[#D8D4CC] bg-white hover:bg-[#EAE7E1] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {/* Verdict Banner */}
          <div
            className={`p-4 rounded-md border ${
              isApproved
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <div className="flex items-center gap-2 font-mono text-xs font-semibold">
              {isApproved ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{record.verdict}</span>
            </div>
            <p className="text-xs mt-1.5 leading-relaxed">
              {isApproved
                ? `Sponsored execution approved under type 0x53. True caller ${record.msgSenderPreserved.slice(0, 10)}... preserved as msg.sender on ${record.targetName}.`
                : record.revertReason}
            </p>
          </div>

          {/* 8-Field Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                GuardianSponsor.PaymentContext Struct
              </span>
              <span className="text-[11px] font-mono text-[#57534E]">ABI-Encoded 8 Fields</span>
            </div>
            <div className="border border-[#D8D4CC] rounded-md divide-y divide-[#D8D4CC] overflow-hidden">
              {fields.map((f) => (
                <div key={f.name} className="px-3.5 py-2.5 bg-white hover:bg-[#F4F2EE]/50">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[#57534E]">{f.index}</span>
                      <span className="font-mono font-semibold text-[#141414]">{f.name}</span>
                      <span className="font-mono text-[11px] text-[#57534E]">{f.type}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue(f.name, f.value)}
                      className="inline-flex items-center gap-1 text-[11px] text-[#57534E] hover:text-[#1A3BFF] cursor-pointer"
                    >
                      {copiedField === f.name ? (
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
                  <div className="mt-1 font-mono text-xs text-[#292524] break-all tabular-nums">
                    {f.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 0x53 Envelope & msg.sender Trace */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              Type 0x53 Envelope &amp; Call Trace
            </span>
            <div className="p-3.5 rounded-md bg-[#141414] text-[#EAE7E1] font-mono text-xs space-y-1.5 overflow-x-auto">
              <div className="text-[#93C5FD]">envelopePrefix: {record.raw0x53Prefix}</div>
              <div>targetContract: {record.targetName}.{record.signature}</div>
              <div>msg.sender: {record.msgSenderPreserved}</div>
              <div>
                quotaDeducted: {record.quotaDeductedPhrs.toFixed(6)} PHRS (inclusion-time)
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#D8D4CC] bg-[#F4F2EE] flex items-center justify-between">
          <a
            href={`${PHAROS_ATLANTIC_EXPLORER}/tx/${record.txHash}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A3BFF] hover:underline"
          >
            <span>Inspect on PharosScan</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-[#141414] text-white text-xs font-medium hover:bg-[#262626] cursor-pointer"
          >
            Close Inspector
          </button>
        </div>
      </aside>
    </div>
  );
};
