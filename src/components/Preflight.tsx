import React, { useState } from 'react';
import { ShieldCheck, ShieldX } from 'lucide-react';
import { ROLES, deployments, encodeRun, runPreflight, type PreflightResult } from '../lib/chain';
import { Card, Section } from './ui';

type Who = 'A' | 'B' | 'C';
type Fn = 'run1' | 'run0' | 'other';

const field = 'mt-1 w-full rounded-lg border border-[#333] bg-[#141414] px-3 py-2 text-sm text-[#EAE7E1] focus:outline-none focus:ring-2 focus:ring-[#1A3BFF]';

export const Preflight: React.FC = () => {
  const [caller, setCaller] = useState<Who>('A');
  const [claimed, setClaimed] = useState<'same' | Who>('same');
  const [target, setTarget] = useState(deployments.referenceApp);
  const [fn, setFn] = useState<Fn>('run1');
  const [gas, setGas] = useState(60000);
  const [valueWei, setValueWei] = useState('0');
  const [maxFee, setMaxFee] = useState(1);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PreflightResult | null>(null);

  const run = async () => {
    setBusy(true);
    setResult(null);
    let value = 0n;
    try { value = BigInt(valueWei || '0'); } catch { setResult({ approved: false, detail: 'Value must be a whole number of wei.' }); setBusy(false); return; }
    const data = fn === 'run1' ? encodeRun(1) : fn === 'run0' ? encodeRun(0) : '0xdeadbeef';
    try {
      setResult(
        await runPreflight({
          from: ROLES[caller].address,
          claimedSender: claimed === 'same' ? ROLES[caller].address : ROLES[claimed].address,
          target,
          data,
          gasLimit: gas,
          valueWei: value,
          maxFeeGwei: maxFee,
        }),
      );
    } catch (e) {
      setResult({ approved: false, detail: `Invalid input: ${(e as Error).message}` });
    }
    setBusy(false);
  };

  return (
    <Section
      id="preflight"
      title="Preflight check"
      intro="Ask the deployed GuardianSponsor whether it would approve a request before anyone sends it. This is a read-only eth_call: it costs nothing and changes no quota."
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="text-sm text-[#A3A3A3]">Calling account
              <select className={field} value={caller} onChange={(e) => setCaller(e.target.value as Who)}>
                {(['A', 'B', 'C'] as const).map((k) => <option key={k} value={k}>{ROLES[k].label} — {ROLES[k].description}</option>)}
              </select>
            </label>
            <label className="text-sm text-[#A3A3A3]">Sender claimed in the request
              <select className={field} value={claimed} onChange={(e) => setClaimed(e.target.value as 'same' | Who)}>
                <option value="same">Same as caller</option>
                {(['A', 'B', 'C'] as const).map((k) => <option key={k} value={k}>Claim to be {ROLES[k].label}</option>)}
              </select>
            </label>
            <label className="text-sm text-[#A3A3A3] sm:col-span-2">Target contract
              <input className={`${field} font-mono`} value={target} onChange={(e) => setTarget(e.target.value.trim())} />
            </label>
            <label className="text-sm text-[#A3A3A3]">Function
              <select className={field} value={fn} onChange={(e) => setFn(e.target.value as Fn)}>
                <option value="run1">run(1): allowlisted, succeeds in the app</option>
                <option value="run0">run(0): allowlisted, reverts in the app</option>
                <option value="other">0xdeadbeef: not allowlisted</option>
              </select>
            </label>
            <label className="text-sm text-[#A3A3A3]">Gas limit
              <input type="number" className={field} value={gas} onChange={(e) => setGas(Number(e.target.value))} />
            </label>
            <label className="text-sm text-[#A3A3A3]">Value (wei)
              <input className={`${field} font-mono`} value={valueWei} onChange={(e) => setValueWei(e.target.value.trim())} />
            </label>
            <label className="text-sm text-[#A3A3A3]">maxFeePerGas (gwei)
              <input type="number" className={field} value={maxFee} onChange={(e) => setMaxFee(Number(e.target.value))} />
            </label>
          </div>
          <button
            type="button"
            onClick={run}
            disabled={busy}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1A3BFF] hover:bg-[#254EDB] px-6 py-3 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy ? 'Checking…' : 'Run read-only check'}
          </button>
        </Card>

        <Card className={result ? (result.approved ? 'border-emerald-500/40' : 'border-rose-500/40') : ''}>
          {!result && <p className="text-sm text-[#A3A3A3]">The verdict appears here. It reflects the contract’s current grants and quota.</p>}
          {result && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 font-display font-semibold text-lg text-white">
                {result.approved ? <ShieldCheck className="w-5 h-5 text-emerald-400" /> : <ShieldX className="w-5 h-5 text-rose-400" />}
                {result.approved ? 'Would be approved' : 'Would be declined'}
                {result.decision && !result.approved && <span className="font-mono text-sm text-rose-300">{result.decision}</span>}
              </div>
              <p className="text-sm text-[#EAE7E1] leading-relaxed">{result.detail}</p>
              {typeof result.remainingQuota === 'number' && (
                <p className="text-sm text-[#A3A3A3]">Sender’s remaining quota: {result.remainingQuota}</p>
              )}
              {fn === 'run0' && result.approved && (
                <p className="text-sm text-amber-300 leading-relaxed">
                  The policy approves this request, but the app reverts on 0. As the receipts above show, an included
                  application revert still consumes quota and is charged to the payer. A preflight can warn you; it cannot change that rule.
                </p>
              )}
            </div>
          )}
        </Card>
      </div>
    </Section>
  );
};
