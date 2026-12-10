import React from 'react';
import { RefreshCw, Github } from 'lucide-react';
import { EXPLORER, REPO_URL, ROLES, decisions, deployments, type LiveState } from '../lib/chain';
import { CHALLENGE_SPONSOR, RECEIPTS } from '../lib/receipts';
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
        <a href="#receipts" className="hover:text-white">0x53 receipts</a>
        <a href="#decisions" className="hover:text-white">Decisions</a>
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
        This page reads the deployed contract on Pharos Atlantic and shows real transactions. Nothing is simulated: values
        come from the chain, from the evidence files in the repository, and from receipts recorded by the Pharos starter kit.
      </p>
      <div className="flex flex-wrap gap-3 text-sm">
        <span className="text-[#A3A3A3]">GuardianSponsor v2</span> <AddrLink address={deployments.guardianSponsor} full />
      </div>
    </div>
  </section>
);

export const ContractPanel: React.FC<{ live: LiveState | null; error: string | null; loading: boolean; onRefresh: () => void }> = ({
  live, error, loading, onRefresh,
}) => {
  const vaultFunded = live ? live.vaultLockedWei > 0n : null;
  const rows: [string, React.ReactNode][] = [
    ['Contract', <AddrLink key="c" address={deployments.guardianSponsor} full />],
    ['Owner', <AddrLink key="o" address={live?.owner ?? deployments.owner} full />],
    ['Paused', live ? (live.paused ? <Badge tone="warn">paused</Badge> : <Badge tone="ok">active</Badge>) : '—'],
    ['Fee ceiling (maxFeePerGas)', `${Number(live?.feeCapWei ?? BigInt(deployments.feeCapWei)) / 1e9} gwei`],
    [
      'Allowlisted call',
      <span key="p" className="font-mono text-[13px]">
        run(uint256) on the ReferenceApp <AddrLink address={deployments.referenceApp} /> · gas cap{' '}
        {(live ? live.policyMaxGas : deployments.gasCapPerCall).toLocaleString()}
        {live && !live.policyAllowed && ' · NOT allowed'}
      </span>,
    ],
    [
      'Vault (SponsorRegistry)',
      live ? (
        <span key="v">
          {vaultFunded ? <Badge tone="ok">funded</Badge> : <Badge tone="warn">not funded</Badge>}{' '}
          <span className="font-mono text-[13px]">
            {phrs(live.vaultLockedWei, 4)} PROS locked · gas-price cap {Number(live.vaultMaxGasPriceWei) / 1e9} gwei
          </span>
        </span>
      ) : '—',
    ],
    ['Deployed', <TxLink key="d" hash={deployments.txs.deploy ?? ''} />],
  ];
  return (
    <Section id="state" title="Live contract state" intro="Read directly from Pharos Atlantic with read-only calls.">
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
  <Section id="accounts" title="Accounts" intro={`Each granted account gets a fixed quota of ${deployments.quotaPerAccount} sponsored requests. Values are read live from GuardianSponsor.`}>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {(['A', 'B', 'C'] as const).map((k) => {
        const now = live?.accounts[k];
        return (
          <Card key={k}>
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-white">{ROLES[k].label}</h3>
              {now ? now.granted ? <Badge tone="ok">granted</Badge> : <Badge tone="bad">no grant</Badge> : <Badge tone="info">…</Badge>}
            </div>
            <p className="mt-1 text-sm text-[#A3A3A3]">{ROLES[k].description}</p>
            <div className="mt-2"><AddrLink address={ROLES[k].address} /></div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-[#A3A3A3]">Quota remaining (requests)</dt><dd className="font-mono tabular-nums">{now ? now.quota : '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-[#A3A3A3]">Wallet balance (PROS)</dt><dd className="font-mono tabular-nums">{now ? phrs(now.balanceWei, 6) : '—'}</dd></div>
            </dl>
          </Card>
        );
      })}
    </div>
  </Section>
);

export const ReceiptsPanel: React.FC = () => (
  <Section
    id="receipts"
    title="Real 0x53 receipts on Atlantic"
    intro="Sent with the Pharos starter kit against the organizers’ ChallengeSponsor, which is what the challenge uses for its on-chain requirement. They show the protocol rules our policy is built around: declines, the control, and what an application revert costs."
  >
    <Card className="p-0 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[#A3A3A3] border-b border-[#262626]">
            <th className="px-4 py-3 font-medium">#</th>
            <th className="px-4 py-3 font-medium">What</th>
            <th className="px-4 py-3 font-medium">Type</th>
            <th className="px-4 py-3 font-medium">Receipt</th>
            <th className="px-4 py-3 font-medium">Fee (PROS)</th>
            <th className="px-4 py-3 font-medium">Fee paid by</th>
            <th className="px-4 py-3 font-medium">Budget effect</th>
            <th className="px-4 py-3 font-medium">Tx</th>
          </tr>
        </thead>
        <tbody>
          {RECEIPTS.map((r) => (
            <tr key={r.n} className="border-b border-[#262626] last:border-0 align-top">
              <td className="px-4 py-3 font-mono text-[#93C5FD]">{r.n}</td>
              <td className="px-4 py-3">{r.what}</td>
              <td className="px-4 py-3 font-mono">{r.type}</td>
              <td className="px-4 py-3"><Badge tone={r.status === 'success' ? 'ok' : 'bad'}>{r.status}</Badge></td>
              <td className="px-4 py-3 font-mono tabular-nums">{r.feePros}</td>
              <td className="px-4 py-3">{r.paidBy}</td>
              <td className="px-4 py-3">{r.budgetEffect}</td>
              <td className="px-4 py-3"><TxLink hash={r.hash} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
    <p className="mt-4 text-sm text-[#A3A3A3] max-w-3xl">
      The sponsor’s locked vault ({' '}
      <a className="text-[#93C5FD] hover:underline" href={`${EXPLORER}/address/${CHALLENGE_SPONSOR}`} target="_blank" rel="noreferrer">ChallengeSponsor</a>
      ) fell from 409.998047630 to 409.997979131 PROS across the run: exactly the real fees of transactions 3 and 4. Full reconciliation is in{' '}
      <a className="text-[#93C5FD] hover:underline" href={`${REPO_URL}/blob/main/chain/docs/FEE_ATTRIBUTION.md`} target="_blank" rel="noreferrer">FEE_ATTRIBUTION.md</a>.
    </p>
  </Section>
);

export const DecisionsPanel: React.FC = () => (
  <Section
    id="decisions"
    title="GuardianSponsor decisions"
    intro="Read-only decisions from the deployed GuardianSponsor v2, recorded by chain/scripts/decisions.js. They can be reproduced at any time with that script or with the preflight below."
  >
    {!decisions ? (
      <Card><p className="text-sm text-[#A3A3A3]">No decisions file found in chain/evidence. Run <code>npx hardhat run scripts\decisions.js --network pharosAtlantic</code>.</p></Card>
    ) : (
      <Card className="p-0 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[#A3A3A3] border-b border-[#262626]">
              <th className="px-4 py-3 font-medium">Case</th>
              <th className="px-4 py-3 font-medium">Inputs</th>
              <th className="px-4 py-3 font-medium">Decision</th>
              <th className="px-4 py-3 font-medium">Reason</th>
            </tr>
          </thead>
          <tbody>
            {decisions.rows.map((r) => (
              <tr key={r.id} className="border-b border-[#262626] last:border-0 align-top">
                <td className="px-4 py-3"><span className="font-mono text-xs text-[#93C5FD]">{r.id}</span> {r.title}</td>
                <td className="px-4 py-3 font-mono text-[12px] text-[#A3A3A3]">
                  selector {r.inputs.selector} · value {r.inputs.value} · gas {r.inputs.gasLimit.toLocaleString()} · fee {r.inputs.maxFeePerGasGwei} gwei
                </td>
                <td className="px-4 py-3"><Badge tone={r.decision === 'Approved' ? 'ok' : 'bad'}>{r.decision}</Badge></td>
                <td className="px-4 py-3">{r.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="px-4 py-3 text-xs text-[#737373]">Recorded at block {decisions.block.toLocaleString()}.</p>
      </Card>
    )}
  </Section>
);

export const Limitations: React.FC = () => (
  <Section id="limits" title="What this does not show yet">
    <Card className="border-amber-500/30">
      <ul className="list-disc pl-5 space-y-2 text-[15px] text-[#EAE7E1]">
        <li>
          The real <code>0x53</code> receipts above went through <strong>ChallengeSponsor</strong>. No sponsored transaction
          has been sent through GuardianSponsor itself, because its vault is not funded to the registry water level.
          Funding was requested from Pharos.
        </li>
        <li>
          GuardianSponsor’s behavior is shown by its 21 unit tests and by the read-only decisions it returns on-chain.
        </li>
        <li>The preflight below is read-only and reflects the contract’s current on-chain state. It cannot change a protocol rule: an included application revert still consumes quota and charges the payer.</li>
        <li>Testnet reference code, not audited.</li>
      </ul>
      <p className="mt-4 text-sm text-[#A3A3A3]">
        <a className="text-[#93C5FD] hover:underline" href={`${REPO_URL}/blob/main/chain/README.md`} target="_blank" rel="noreferrer">chain README</a>
        {' · '}
        <a className="text-[#93C5FD] hover:underline" href={`${REPO_URL}/blob/main/SUBMISSION_PROOF.md`} target="_blank" rel="noreferrer">proof pack</a>
        {' · '}
        <a className="text-[#93C5FD] hover:underline" href={EXPLORER} target="_blank" rel="noreferrer">explorer</a>
      </p>
    </Card>
  </Section>
);
