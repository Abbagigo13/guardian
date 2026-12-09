import React from 'react';
import { RefreshCw, Github } from 'lucide-react';
import {
  EXPLORER,
  REPO_URL,
  ROLES,
  deployments,
  evidence,
  type LiveState,
} from '../lib/chain';
import { AddrLink, Badge, Card, Section, TxLink, phrs } from './ui';

export const Header: React.FC = () => (
  <header className="sticky top-0 z-40 bg-[#141414]/95 backdrop-blur-md border-b border-[#262626]">
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
      <a href="#top" className="flex items-center gap-2.5 font-display font-semibold text-white">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 2L21 7V17L12 22L3 17V7L12 2Z" fill="#1A3BFF" fillOpacity="0.18" stroke="#1A3BFF" strokeWidth="1.5" />
          <path d="M12 2V12M12 12L21 7M12 12L3 7M12 12V22" stroke="#1A3BFF" strokeWidth="1.4" />
        </svg>
        Guardian
        <span className="hidden sm:inline font-mono text-xs text-[#A3A3A3] font-normal">Pharos Atlantic · 688689</span>
      </a>
      <nav className="flex items-center gap-4 text-sm text-[#A3A3A3]">
        <a href="#state" className="hover:text-white">Live state</a>
        <a href="#evidence" className="hover:text-white">Evidence</a>
        <a href="#preflight" className="hover:text-white">Preflight</a>
        <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-white">
          <Github className="w-4 h-4" /> Repo
        </a>
      </nav>
    </div>
  </header>
);

export const Hero: React.FC = () => (
  <section id="top" className="bg-grid-dark border-b border-[#262626] py-14">
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 space-y-5">
      <div className="font-mono text-xs tracking-wide text-[#93C5FD]">BUILD GASLESS ON PHAROS · TRACK 1 · willPay POLICY</div>
      <h1 className="font-display font-semibold text-[clamp(2rem,4vw,3.25rem)] leading-[1.08] tracking-[-0.03em] text-white max-w-3xl">
        GuardianSponsor protects a sponsor’s budget from unauthorized use and quota draining.
      </h1>
      <p className="text-[16px] leading-relaxed text-[#A3A3A3] max-w-3xl">
        This page reads the deployed contract on Pharos Atlantic and shows the boundary-test transactions that were
        actually sent. Nothing here is simulated: the numbers come from the chain and from the evidence files in the repository.
      </p>
      <div className="flex flex-wrap gap-3 text-sm">
        <span className="text-[#A3A3A3]">Contract</span> <AddrLink address={deployments.guardianSponsor} full />
      </div>
    </div>
  </section>
);

export const ContractPanel: React.FC<{
  live: LiveState | null;
  error: string | null;
  loading: boolean;
  onRefresh: () => void;
}> = ({ live, error, loading, onRefresh }) => {
  const rows: [string, React.ReactNode][] = [
    ['Contract', <AddrLink key="c" address={deployments.guardianSponsor} full />],
    ['Owner', <AddrLink key="o" address={live?.owner ?? deployments.owner} full />],
    ['Paused', live ? (live.paused ? <Badge tone="warn">paused</Badge> : <Badge tone="ok">active</Badge>) : '—'],
    ['Cooldown per account', `${live?.cooldown ?? deployments.cooldownSeconds} s`],
    ['Fee ceiling (maxFeePerGas)', `${Number(live?.maxFeePerGasCapWei ?? BigInt(deployments.maxFeePerGasCapWei)) / 1e9} gwei`],
    [
      'Allowlisted call',
      <span key="p" className="font-mono text-[13px]">
        execute(uint256) on <AddrLink address={deployments.referenceTarget} /> · gas cap{' '}
        {live ? live.policyMaxGas.toLocaleString() : deployments.maxGasLimit.toLocaleString()}
        {live && !live.policyAllowed && ' · NOT allowed'}
      </span>,
    ],
    ['Deployed', <TxLink key="d" hash={deployments.deployTx} />],
  ];
  return (
    <Section
      id="state"
      title="Live contract state"
      intro="Read directly from Pharos Atlantic with read-only calls."
    >
      <Card>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="text-sm">
            {live ? (
              <Badge tone="ok">live · block {live.blockNumber.toLocaleString()} · {live.fetchedAt}</Badge>
            ) : error ? (
              <Badge tone="warn">RPC unavailable, showing saved deployment data</Badge>
            ) : (
              <Badge tone="info">loading…</Badge>
            )}
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-[#333] bg-[#141414] px-4 py-2 text-sm hover:border-[#525252] disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
        {error && <p className="mb-3 text-sm text-amber-300">Could not reach the RPC from this browser ({error}). Values below come from the committed deployment file.</p>}
        <dl className="divide-y divide-[#262626]">
          {rows.map(([k, v]) => (
            <div key={k} className="py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-sm text-[#A3A3A3]">{k}</dt>
              <dd className="sm:col-span-2 text-sm text-[#EAE7E1]">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </Section>
  );
};

export const AccountsPanel: React.FC<{ live: LiveState | null }> = ({ live }) => (
  <Section
    id="accounts"
    title="Accounts and quotas"
    intro="The three challenge accounts. “Before” and “after” are the snapshots taken around the boundary run; “now” is read live from the chain."
  >
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {(['A', 'B', 'C'] as const).map((k) => {
        const b = evidence.before.accounts[k];
        const a = evidence.after.accounts[k];
        const now = live?.accounts[k];
        return (
          <Card key={k}>
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-white">{ROLES[k].label}</h3>
              {(now ? now.authorized : a.authorized) ? <Badge tone="ok">authorized</Badge> : <Badge tone="bad">not authorized</Badge>}
            </div>
            <p className="mt-1 text-sm text-[#A3A3A3]">{ROLES[k].description}</p>
            <div className="mt-2"><AddrLink address={ROLES[k].address} /></div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-[#A3A3A3]">Quota before run</dt><dd className="font-mono tabular-nums">{b.quotaRemaining}</dd></div>
              <div className="flex justify-between"><dt className="text-[#A3A3A3]">Quota after run</dt><dd className="font-mono tabular-nums">{a.quotaRemaining}</dd></div>
              <div className="flex justify-between"><dt className="text-[#A3A3A3]">Quota now (live)</dt><dd className="font-mono tabular-nums">{now ? now.remaining : '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-[#A3A3A3]">Balance now (PHRS)</dt><dd className="font-mono tabular-nums">{now ? phrs(now.balanceWei, 6) : phrs(a.balanceWei, 6)}</dd></div>
            </dl>
          </Card>
        );
      })}
    </div>
  </Section>
);

export const EvidencePanel: React.FC = () => (
  <Section
    id="evidence"
    title="Boundary evidence on Atlantic"
    intro="Each case was sent as a real transaction by the account named. A rejected request is mined as a reverted receipt (status 0); the control from Account B succeeded."
  >
    <Card className="p-0 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[#A3A3A3] border-b border-[#262626]">
            <th className="px-4 py-3 font-medium">Case</th>
            <th className="px-4 py-3 font-medium">Caller</th>
            <th className="px-4 py-3 font-medium">Expected</th>
            <th className="px-4 py-3 font-medium">Observed</th>
            <th className="px-4 py-3 font-medium">Receipt</th>
            <th className="px-4 py-3 font-medium">Fee paid by caller</th>
            <th className="px-4 py-3 font-medium">Tx</th>
          </tr>
        </thead>
        <tbody>
          {evidence.rows.map((r) => (
            <tr key={r.id} className="border-b border-[#262626] last:border-0">
              <td className="px-4 py-3"><span className="font-mono text-xs text-[#93C5FD]">{r.id}</span> {r.title}</td>
              <td className="px-4 py-3 font-mono">{r.caller}</td>
              <td className="px-4 py-3 font-mono text-[13px]">{r.expected}</td>
              <td className="px-4 py-3 font-mono text-[13px]">
                <Badge tone={r.pass ? 'ok' : 'bad'}>{r.observed}</Badge>
              </td>
              <td className="px-4 py-3 font-mono">{r.status === 1 ? 'success' : 'reverted'}</td>
              <td className="px-4 py-3 font-mono tabular-nums">{phrs(r.feePaidWei, 9)} PHRS</td>
              <td className="px-4 py-3"><TxLink hash={r.txHash} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
    <div className="mt-4 flex flex-wrap gap-2">
      {Object.entries(evidence.checks).map(([k, v]) => (
        <Badge key={k} tone={v ? 'ok' : 'bad'}>{k.replace(/_/g, ' ')}: {String(v)}</Badge>
      ))}
    </div>
    <p className="mt-4 text-sm text-[#A3A3A3]">
      Setup transactions:{' '}
      {Object.entries(deployments.setupTxs).map(([k, h]) => (
        <span key={k} className="mr-3 inline-block">{k} <TxLink hash={h} /></span>
      ))}
    </p>
  </Section>
);

export const Limitations: React.FC = () => (
  <Section id="limits" title="What this does not show yet">
    <Card className="border-amber-500/30">
      <ul className="list-disc pl-5 space-y-2 text-[15px] text-[#EAE7E1]">
        <li>
          The boundary runs are <strong>direct <code>willPay</code> calls</strong> with the PaymentContext the node would
          build. No real type-0x53 sponsored transaction has been sent through this contract yet, because the sponsor
          vault funding requirement is not met by the test accounts.
        </li>
        <li>
          So the rule that an included application revert still consumes quota and charges the payer is not demonstrated
          on-chain here. In these runs the calling account paid each fee itself.
        </li>
        <li>The preflight below is read-only and reflects current on-chain state. It does not change any protocol rule.</li>
        <li>Testnet reference code, not audited.</li>
      </ul>
      <p className="mt-4 text-sm text-[#A3A3A3]">
        Full write-up: <a className="text-[#93C5FD] hover:underline" href={`${REPO_URL}/blob/main/chain/docs/FEE_ATTRIBUTION.md`} target="_blank" rel="noreferrer">fee attribution</a>
        {' · '}
        <a className="text-[#93C5FD] hover:underline" href={`${REPO_URL}/blob/main/chain/README.md`} target="_blank" rel="noreferrer">chain README</a>
        {' · '}
        <a className="text-[#93C5FD] hover:underline" href={EXPLORER} target="_blank" rel="noreferrer">explorer</a>
      </p>
    </Card>
  </Section>
);
