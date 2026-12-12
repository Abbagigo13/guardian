import React from 'react';
import { B, Callout, DocLayout, H2, IC, P, Table, type NavItem } from '../components/DocLayout';
import { EXPLORER, deployments } from '../lib/chain';
import { GUARDIAN_RECEIPTS } from '../lib/receipts';
import { TxLink } from '../components/ui';

const NAV: NavItem[] = [
  { id: 'path', title: 'The path of a request' },
  { id: 'checks', title: 'The checks, in order' },
  { id: 'costs', title: 'What each outcome costs' },
  { id: 'example', title: 'A request, annotated' },
  { id: 'why', title: 'Why it is built this way' },
];

const Step: React.FC<{ n: number; title: string; last?: boolean; children: React.ReactNode }> = ({ n, title, last, children }) => (
  <li className="relative pl-14 pb-8 last:pb-0">
    <span className="absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border border-[#1A3BFF]/60 bg-[#1A3BFF]/15 font-mono text-sm text-[#93C5FD]">{n}</span>
    {!last && <span className="absolute left-[17px] top-10 bottom-0 w-px bg-[#262626]" aria-hidden="true" />}
    <h3 className="font-display font-semibold text-[19px] text-white">{title}</h3>
    <div className="mt-1.5 text-[16px] leading-[1.7] text-[#A3A3A3]">{children}</div>
  </li>
);

const byN = (n: number) => GUARDIAN_RECEIPTS.find((r) => r.n === n)!;

export const HowItWorks: React.FC = () => (
  <DocLayout
    eyebrow="HOW IT WORKS"
    title="From signed request to bounded gasless execution."
    subtitle="What happens between a user signing a sponsored transaction and the sponsor’s vault paying for it, and what it costs when the answer is no."
    nav={NAV}
  >
    <section>
      <H2 id="path">The path of a request</H2>
      <ol className="mt-6">
        <Step n={1} title="Activate once">
          An address must be activated on-chain once before it can send sponsored transactions. After that, eligible transactions can have
          their gas covered by a sponsor. The challenge accounts A, B and C came pre-activated.
        </Step>
        <Step n={2} title="Sign a 0x53 transaction that names the payer">
          The user signs a <IC>0x53</IC> transaction with GuardianSponsor (<IC>{deployments.guardianSponsor.slice(0, 10)}…</IC>) as the payer. Before sending,
          a wallet or relayer can ask <IC>checkPayment</IC> what Guardian would say. It is a free, read-only call.
        </Step>
        <Step n={3} title="The node asks Guardian: willPay?">
          When the transaction is included, the node calls <IC>willPay(ctx)</IC> on the payer <B>as the sender</B>. The context carries eight fields: chain
          ID, sender, nonce, gas limit, fee fields, the single call, and <IC>payerData</IC>.
        </Step>
        <Step n={4} title="Guardian approves or declines">
          Guardian runs its checks in a fixed order and stops at the first failure. If all pass it spends one unit of the sender’s quota,
          emits a <IC>Sponsored</IC> event and returns <IC>true</IC>. Otherwise it returns <IC>false</IC> and writes nothing.
        </Step>
        <Step n={5} title="Settlement" last>
          If approved, the sponsor’s locked vault in SponsorRegistry pays the real gas, whether or not the application call then succeeds. If declined,
          the transaction is still mined with status 0 and the <B>sender</B> pays its own gas.
        </Step>
      </ol>
      <Callout>
        Guardian never executes the call. It decides only whether the vault pays. Anything the call does afterwards is the target contract’s business.
      </Callout>
    </section>

    <section>
      <H2 id="checks">The checks, in order</H2>
      <P>
        Each check guards one specific abuse. They run cheapest and most fundamental first, and the same function serves <IC>willPay</IC> and <IC>checkPayment</IC>.
      </P>
      <Table
        head={['#', 'Check', 'Stops', 'Decision on failure']}
        rows={[
          [1, 'Sponsor not paused', 'Spending while the owner has stopped sponsorship', <IC key="1">Paused</IC>],
          [2, <span key="2"><IC>ctx.sender</IC> equals the caller</span>, 'One account claiming another’s identity', <IC key="2b">SenderMismatch</IC>],
          [3, 'Chain ID is Atlantic', 'Replaying a context from another chain', <IC key="3">WrongChain</IC>],
          [4, 'One call, with a selector', 'Bundled or malformed calls', <IC key="4">BadCallShape</IC>],
          [5, 'Zero value', 'Using the sponsor to move funds', <IC key="5">ValueNotAllowed</IC>],
          [6, '(target, selector) allowlisted', 'Sponsoring calls the owner never approved', <IC key="6">TargetNotAllowed</IC>],
          [7, 'Gas limit non-zero and within the cap', 'Inflated gas limits that lock up the budget', <span key="7"><IC>GasLimitZero</IC> / <IC>GasLimitTooHigh</IC></span>],
          [8, 'maxFeePerGas within the ceiling', 'Fee padding beyond what the vault allows', <IC key="8">FeeTooHigh</IC>],
          [9, 'Account granted', 'Strangers using the sponsor', <IC key="9">NotAuthorized</IC>],
          [10, 'Quota remaining', 'One account draining the budget', <IC key="10">QuotaExhausted</IC>],
        ]}
      />
      <P>The full list of outcomes and what each one means is in the <a className="text-[#93C5FD] hover:underline" href="#/docs">docs</a>.</P>
    </section>

    <section>
      <H2 id="costs">What each outcome costs</H2>
      <P>These are real transactions through GuardianSponsor on Atlantic. The fee is gas used at an effective price of 1 gwei.</P>
      <Table
        head={['Case', 'Result', 'Who paid', 'Quota', 'Tx']}
        rows={[
          ['Allowed call from a granted account', 'Success', 'Sponsor vault (0.000041629)', 'One unit spent', <TxLink key="1" hash={byN(1).hash} />],
          ['Allowed call that reverts in the app', 'Reverted', 'Sponsor vault (0.000041596)', 'One unit spent anyway', <TxLink key="2" hash={byN(2).hash} />],
          ['No grant (Account C)', 'Declined', 'The sender (0.000032732)', 'None', <TxLink key="3" hash={byN(3).hash} />],
          ['Claiming another identity', 'Declined', 'The sender (0.0000331)', 'None', <TxLink key="4" hash={byN(4).hash} />],
          ['Value sent', 'Declined', 'The sender (0.000024803)', 'None', <TxLink key="5" hash={byN(5).hash} />],
          ['Non-allowlisted selector', 'Declined', 'The sender (0.000027863)', 'None', <TxLink key="6" hash={byN(6).hash} />],
          ['Gas limit above the cap', 'Declined', 'The sender (0.000028388)', 'None', <TxLink key="7" hash={byN(7).hash} />],
        ]}
      />
      <Callout>
        The takeaway for sponsors: a bad request costs the <B>sender</B>, not the vault, and cannot touch another account’s quota. The one case that does cost the
        vault is a request Guardian approved, which is bounded by quota × gas cap × fee ceiling. Across all seven, the vault fell by exactly the two sponsored
        fees: 205 to 204.999916775 PROS. See the <a className="underline" href={`${EXPLORER}/address/${deployments.guardianSponsor}`} target="_blank" rel="noreferrer">contract on the explorer</a>.
      </Callout>
    </section>

    <section>
      <H2 id="example">A request, annotated</H2>
      <P>This is the context for Account A’s <IC>run(0)</IC> call, the one the sponsor approved and the application then reverted.</P>
      <div className="my-4 overflow-x-auto rounded-xl border border-[#262626] bg-[#0F0F0F]">
        <table className="w-full text-sm font-mono">
          <tbody>
            {[
              ['chainId', '688689', 'Atlantic. Anything else is WrongChain.'],
              ['sender', '0x64d7…2a54 (Account A)', 'Must equal the caller. Otherwise SenderMismatch.'],
              ['gasLimit', '150000', 'At most 200000 for this call. Above it is GasLimitTooHigh.'],
              ['maxFeePerGas', '10 gwei', 'At most the 10 gwei ceiling. Above it is FeeTooHigh.'],
              ['calls[0].to', '0x8C8b…0983 (ReferenceApp)', 'With the selector, must be allowlisted.'],
              ['calls[0].data', '0xa444f5e9 + 32 zero bytes', 'run(0). The selector is allowlisted. The app reverts on 0.'],
              ['calls[0].value', '0', 'Anything above zero is ValueNotAllowed.'],
              ['payerData', '0x', 'Ignored. It cannot change who is being sponsored.'],
            ].map(([f, v, note]) => (
              <tr key={f} className="border-b border-[#1F1F1F] last:border-0 align-top">
                <td className="px-4 py-2.5 text-[#93C5FD] whitespace-nowrap">{f}</td>
                <td className="px-4 py-2.5 text-[#EAE7E1] whitespace-nowrap">{v}</td>
                <td className="px-4 py-2.5 text-[#A3A3A3] font-sans">{note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <P>Guardian approved it and spent one of A’s three quota units. The app then reverted, and the vault still paid 0.000041596 PROS. The quota stayed spent, as the protocol requires.</P>
    </section>

    <section>
      <H2 id="why">Why it is built this way</H2>
      <ul className="list-disc pl-6 space-y-2 text-[16px] leading-[1.7] text-[#A3A3A3]">
        <li><B>Fixed quota, not time windows.</B> Atlantic requires <IC>willPay</IC> to be deterministic, so it cannot read block time. A count that only the owner can change is deterministic and still caps exposure.</li>
        <li><B>Gas cap per call, not one global number.</B> A cheap call and an expensive one need different ceilings, and the cap is what stops a user from inflating a gas limit to lock up the budget.</li>
        <li><B>False instead of revert.</B> A decline that returns <IC>false</IC> can be previewed with a read-only call, with a reason attached.</li>
        <li><B>One storage write.</B> Only the sender’s own quota entry changes, so sponsored transactions from different senders do not contend with each other.</li>
      </ul>
    </section>
  </DocLayout>
);
