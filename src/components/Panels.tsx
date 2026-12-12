import React from 'react';
import { RefreshCw } from 'lucide-react';
import { EXPLORER, REPO_URL, ROLES, decisions, deployments, type LiveState } from '../lib/chain';
import { CHALLENGE_RECEIPTS, CHALLENGE_SPONSOR, GUARDIAN_RECEIPTS, GUARDIAN_SPONSOR, GUARDIAN_STATE, type Receipt } from '../lib/receipts';
import { AddrLink, Badge, Card, Section, TxLink, phrs } from './ui';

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
      <div className="flex flex-wrap gap-3 pt-2">
        <a href="#/how-it-works" className="inline-flex items-center rounded-full bg-[#1A3BFF] hover:bg-[#254EDB] px-6 py-3 text-sm font-medium text-white">How it works</a>
        <a href="#/docs" className="inline-flex items-center rounded-full border border-[#333] hover:border-[#525252] px-6 py-3 text-sm font-medium text-white">Read the docs</a>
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

const ReceiptTable: React.FC<{ rows: Receipt[] }> = ({ rows }) => (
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
          <th className="px-4 py-3 font-medium">Effect</th>
          <th className="px-4 py-3 font-medium">Tx</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.n} className="border-b border-[#262626] last:border-0 align-top">
            <td className="px-4 py-3 font-mono text-[#93C5FD]">{r.n}</td>
            <td className="px-4 py-3">{r.what}</td>
            <td className="px-4 py-3 font-mono">{r.type}</td>
            <td className="px-4 py-3"><Badge tone={r.status === 'success' ? 'ok' : 'bad'}>{r.status}</Badge></td>
            <td className="px-4 py-3 font-mono tabular-nums">{r.feePros}</td>
            <td className="px-4 py-3">{r.paidBy}</td>
            <td className="px-4 py-3">{r.effect}</td>
            <td className="px-4 py-3"><TxLink hash={r.hash} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  </Card>
);

export const ReceiptsPanel: React.FC = () => (
  <>
    <Section
      id="receipts"
      title="Real 0x53 receipts through GuardianSponsor"
      intro="Sent on Pharos Atlantic with the Pharos starter kit, with GuardianSponsor as the payer. Two requests were approved and five were declined. The receipts, the contract’s Sponsored events, the quotas and the wallet balances all agree."
    >
      <ReceiptTable rows={GUARDIAN_RECEIPTS} />
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <div className="text-sm text-[#A3A3A3]">Sponsored events</div>
          <p className="mt-1 text-sm text-[#EAE7E1]">Exactly two: one for B’s control and one for A’s reverting call. None for the five declines.</p>
          {GUARDIAN_STATE.events.map((e) => (
            <div key={e.tx} className="mt-2 text-sm"><span className="font-mono">{e.sender}</span> · block {e.block.toLocaleString()} · <TxLink hash={e.tx} /></div>
          ))}
        </Card>
        <Card>
          <div className="text-sm text-[#A3A3A3]">Quota after the run</div>
          <p className="mt-1 font-mono text-[15px]">A {GUARDIAN_STATE.quotaAfter.A} · B {GUARDIAN_STATE.quotaAfter.B} · C {GUARDIAN_STATE.quotaAfter.C} (no grant)</p>
          <p className="mt-2 text-sm text-[#A3A3A3]">Each started at 3 (C at 0). Only the two approved requests used quota.</p>
        </Card>
        <Card>
          <div className="text-sm text-[#A3A3A3]">Vault, 205 funded by Pharos</div>
          <p className="mt-1 font-mono text-[15px]">{GUARDIAN_STATE.vaultBefore} to {GUARDIAN_STATE.vaultAfter} PROS</p>
          <p className="mt-2 text-sm text-[#A3A3A3]">The drop, 0.000083225, equals receipts 1 and 2 (0.000041629 + 0.000041596). The five declines cost the vault nothing.</p>
        </Card>
      </div>
      <p className="mt-4 text-sm text-[#A3A3A3] max-w-3xl">
        Contract:{' '}
        <a className="text-[#93C5FD] hover:underline" href={`${EXPLORER}/address/${GUARDIAN_SPONSOR}`} target="_blank" rel="noreferrer">GuardianSponsor v2</a>
        . Full reconciliation:{' '}
        <a className="text-[#93C5FD] hover:underline" href={`${REPO_URL}/blob/main/chain/docs/FEE_ATTRIBUTION.md`} target="_blank" rel="noreferrer">FEE_ATTRIBUTION.md</a>.
      </p>
    </Section>

    <Section
      id="challenge-receipts"
      title="Receipts against ChallengeSponsor"
      intro="The organizers’ reference sponsor, exercised with starter-kit challenges 01 and 02. They confirm the same protocol rules on a second payer."
    >
      <ReceiptTable rows={CHALLENGE_RECEIPTS} />
      <p className="mt-4 text-sm text-[#A3A3A3] max-w-3xl">
        <a className="text-[#93C5FD] hover:underline" href={`${EXPLORER}/address/${CHALLENGE_SPONSOR}`} target="_blank" rel="noreferrer">ChallengeSponsor</a>
        {' '}vault: 409.998047630 to 409.997979131 PROS, exactly the real fees of receipts 3 and 4.
      </p>
    </Section>
  </>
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
  <Section id="limits" title="Limits and scope">
    <Card className="border-amber-500/30">
      <ul className="list-disc pl-5 space-y-2 text-[15px] text-[#EAE7E1]">
        <li>The seven receipts through GuardianSponsor are a deliberate boundary set, not a stress test. They show each documented check being enforced once, with real fees and quotas.</li>
        <li>A preflight reads the contract’s current state. Another transaction in the same block can change the outcome, and it cannot change a protocol rule: an included application revert still consumes quota and charges the payer.</li>
        <li>Off-chain vouchers through <code>payerData</code> are not implemented. <code>payerData</code> is ignored by design.</li>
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
