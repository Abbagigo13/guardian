import React from 'react';
import { B, Callout, Code, DocLayout, H2, IC, P, Table, type NavItem } from '../components/DocLayout';
import { DECISION_HELP, DECISION_NAMES, EXPLORER, REPO_URL, deployments } from '../lib/chain';

const NAV: NavItem[] = [
  { id: 'overview', title: 'Overview' },
  { id: 'quick-start', title: 'Quick start' },
  { id: 'accounts-and-quota', title: 'Accounts and quota' },
  { id: 'decision-outcomes', title: 'Decision outcomes' },
  { id: 'reading-a-response', title: 'Reading a response' },
  { id: 'contract-reference', title: 'Contract reference' },
  { id: 'vault-and-funding', title: 'Vault and funding' },
  { id: 'reproduce', title: 'Reproducing the evidence' },
  { id: 'security-and-limits', title: 'Security and limits' },
  { id: 'repository', title: 'GitHub repository' },
];

const G = deployments.guardianSponsor;

export const Docs: React.FC = () => (
  <DocLayout
    eyebrow="DOCS"
    title="Guardian, end to end."
    subtitle="How a sponsorship decision is made, what every field means, and how to run the policy for your own sponsor on Pharos Atlantic."
    nav={NAV}
  >
    <section>
      <H2 id="overview">Overview</H2>
      <P>
        Guardian is a <B>payer contract</B> for Pharos native sponsored transactions (type <IC>0x53</IC>). The user signs a
        transaction that names GuardianSponsor as the payer. The node then calls <IC>willPay(ctx)</IC> on it, as the
        transaction’s sender, and the contract answers <IC>true</IC> or <IC>false</IC>. Guardian never executes the
        transaction itself: it only decides whether its vault pays for it.
      </P>
      <P>
        <B>Two lanes, one rulebook.</B> <IC>willPay</IC> is the binding, on-chain decision. <IC>checkPayment</IC> is a
        read-only preview that runs the same checks and returns the reason, so a wallet or relayer can see a decline before
        paying for it. Both use the same internal function, so they cannot disagree about the rules.
      </P>
      <P>
        <B>Not a replacement for funding.</B> The sponsor’s vault in SponsorRegistry still has to be locked above the
        registry’s water level. Guardian bounds what each account can cost that vault: which calls, how much gas, at what fee,
        and for how many requests. See <button type="button" className="text-[#93C5FD] hover:underline" onClick={() => document.getElementById('vault-and-funding')?.scrollIntoView({ behavior: 'smooth' })}>Vault and funding</button>.
      </P>
      <Callout>
        Live deployment: <a className="underline" href={`${EXPLORER}/address/${G}`} target="_blank" rel="noreferrer">{G}</a> on Pharos Atlantic (chain ID 688689),
        unpaused and funded by Pharos after code review.
      </Callout>
    </section>

    <section>
      <H2 id="quick-start">Quick start</H2>
      <P><B>As a sponsor operator</B>, in this order:</P>
      <ol className="list-decimal pl-6 space-y-2 text-[16px] leading-[1.7] text-[#A3A3A3] mb-4">
        <li>Deploy <IC>GuardianSponsor(registry, maxFeePerGasCap)</IC>. It starts <B>paused</B>.</li>
        <li>Allowlist each call you will pay for: <IC>setPolicy(target, selector, true, maxGasLimit)</IC>.</li>
        <li>Grant each account a fixed number of requests: <IC>setAccount(account, true, requests)</IC>.</li>
        <li>Set the registry gas-price cap to match your fee ceiling: <IC>setVaultMaxGasPrice(capWei)</IC>.</li>
        <li>Lock funds for the vault above the water level (<IC>fundAndLock()</IC>, or ask the registry to lock for your contract).</li>
        <li>Unpause: <IC>setPaused(false)</IC>. Then preview requests with <IC>checkPayment</IC>.</li>
      </ol>
      <Code label="Hardhat (this repository)">{`cd chain
npm install
# .env with KEY_A, KEY_B, KEY_C (never commit it)
npx hardhat run scripts\\deploy2.js --network pharosAtlantic`}</Code>
      <P><B>As a user</B>, once your address is activated on Atlantic, sign a <IC>0x53</IC> transaction with GuardianSponsor as the payer. With the Pharos starter kit:</P>
      <Code label="Pharos starter kit">{`npm run send -- --payer ${G} --account A --broadcast`}</Code>
    </section>

    <section>
      <H2 id="accounts-and-quota">Accounts and quota</H2>
      <P>
        Each account has a <IC>granted</IC> flag and a <IC>quota</IC>: the number of sponsored requests it has left. Quota is
        <B> fixed</B>. There is no automatic top-up and no reset, and only the owner can change it. An approved request costs
        exactly one unit, whatever the transaction then does. That includes an application revert, which matches the protocol
        rule that an included revert still consumes quota.
      </P>
      <P>
        The only storage slot written during <IC>willPay</IC> is the sender’s own quota entry. That keeps sponsored
        transactions from different senders independent, and it means no one can spend another account’s quota.
      </P>
      <Callout>
        <B>Worst case per account</B> = quota × gas cap of the allowlisted call × fee ceiling. With our settings (3 requests × 200,000 gas × 10 gwei) one account can
        never reserve more than 0.006 PROS of exposure, however it behaves.
      </Callout>
    </section>

    <section>
      <H2 id="decision-outcomes">Decision outcomes</H2>
      <P>
        Checks run in this order and stop at the first failure. <IC>Approved</IC> is the only value that lets
        <IC> willPay</IC> return true.
      </P>
      <Table
        head={['#', 'Decision', 'Meaning']}
        rows={DECISION_NAMES.map((name, i) => [<span key={i} className="font-mono">{i}</span>, <IC key={name}>{name}</IC>, DECISION_HELP[name]])}
      />
    </section>

    <section>
      <H2 id="reading-a-response">Reading a response</H2>
      <P>
        <IC>checkPayment(ctx)</IC> returns two values: the decision number from the table above, and the sender’s remaining
        quota. <IC>willPay(ctx)</IC> returns <IC>true</IC> or <IC>false</IC>, and on approval emits one event.
      </P>
      <Code label="checkPayment for an allowed call by Account A">{`decision        0            // Approved
remainingQuota  2`}</Code>
      <Code label="Sponsored event (only on approval)">{`Sponsored(
  sender:         0x6e9BFbC0b70Ac467De196F423C539f88081B2639,
  target:         0x8C8bd92385A2945b1C9Dc3e6E33b4b24E09c0983,
  selector:       0xa444f5e9,
  gasLimit:       150000,
  remainingQuota: 2
)`}</Code>
      <P>
        The event above is real: it is Account B’s control transaction. A declined request emits nothing and changes nothing.
        On Atlantic a declined <IC>0x53</IC> transaction is still mined, with receipt status 0, and its sender pays the gas.
      </P>
      <Callout tone="warn">
        A preview reads the latest state. Another transaction in the same block can use up a quota before yours, so the
        preview is a strong hint, not a guarantee. Execution in the block is what binds.
      </Callout>
    </section>

    <section>
      <H2 id="contract-reference">Contract reference</H2>
      <Table
        head={['Function', 'Who', 'What it does']}
        rows={[
          [<IC key="1">willPay(ctx)</IC>, 'The node', 'Binding decision. Returns true and spends one quota unit, or returns false and writes nothing.'],
          [<IC key="2">checkPayment(ctx)</IC>, 'Anyone (view)', 'Same checks, read-only. Returns the decision and the sender’s remaining quota.'],
          [<IC key="3">setPolicy(target, selector, allowed, maxGasLimit)</IC>, 'Owner', 'Allowlists one call and sets its gas-limit cap.'],
          [<IC key="4">setAccount(account, granted, requests)</IC>, 'Owner', 'Grants or revokes an account and sets its fixed quota.'],
          [<IC key="5">setMaxFeePerGasCap(cap)</IC>, 'Owner', 'Ceiling for the request’s maxFeePerGas.'],
          [<IC key="6">setPaused(bool)</IC>, 'Owner', 'Pauses or resumes all sponsorship. Deploys paused.'],
          [<IC key="7">transferOwnership(address)</IC>, 'Owner', 'Hands the contract to a new owner.'],
          [<IC key="8">setVaultMaxGasPrice(wei)</IC>, 'Owner', 'Sets this sponsor’s gas-price cap in SponsorRegistry.'],
          [<IC key="9">fundAndLock()</IC>, 'Owner', 'Locks the sent value in the registry for this sponsor.'],
          [<IC key="10">requestVaultExit() / claimVaultExit() / sweep(to)</IC>, 'Owner', 'Withdraws from the vault and moves funds out.'],
          [<IC key="11">vaultStatus()</IC>, 'Anyone (view)', 'Locked balance, gas-price cap and any pending exit.'],
          [<IC key="12">policies(target, selector), granted(a), quota(a)</IC>, 'Anyone (view)', 'Reads the allowlist, grants and quota.'],
        ]}
      />
      <P>
        The request, <IC>PaymentContext</IC>, has eight fields: <IC>chainId</IC>, <IC>sender</IC>, <IC>nonce</IC>, <IC>gasLimit</IC>,
        <IC> maxFeePerGas</IC>, <IC>effectivePriorityFeePerGas</IC>, <IC>calls[]</IC> (target, value, data) and <IC>payerData</IC>. Guardian reads
        every field except <IC>nonce</IC>, <IC>effectivePriorityFeePerGas</IC> and <IC>payerData</IC>.
      </P>
    </section>

    <section>
      <H2 id="vault-and-funding">Vault and funding</H2>
      <P>
        Sponsored gas is paid from a vault locked in SponsorRegistry (<IC>{deployments.registry}</IC>). The registry will not
        let a sponsor pay unless the locked balance is above a water level that depends on the sponsor’s gas-price cap, so a
        lower cap means a lower floor. At a 10 gwei cap the floor is 200 PROS.
      </P>
      <P>
        Pharos reviewed our contract and locked <B>205 PROS</B> for it (the 200 PROS floor plus a 5 PROS gas buffer). After the
        seven test transactions, 204.999916775 PROS remain: the only vault movement was the fees of the two approved requests.
      </P>
    </section>

    <section>
      <H2 id="reproduce">Reproducing the evidence</H2>
      <P>Three independent ways, from cheapest to most thorough:</P>
      <Code label="1. Unit tests (local, free)">{`cd chain
npm install
npx hardhat test`}</Code>
      <Code label="2. Read-only decisions from the live contract (free)">{`cd chain
npx hardhat run scripts\\decisions.js --network pharosAtlantic
npx hardhat run scripts\\state.js --network pharosAtlantic`}</Code>
      <Code label="3. Real 0x53 transactions (spends a little gas)">{`git clone https://github.com/code-tsao/pharos-sponsored-tx-challenge-starter-kit
cd pharos-sponsored-tx-challenge-starter-kit
npm ci
# add PRIVATE_KEY_A/B/C to .env
npm run send -- --payer ${G} --account B --broadcast
npm run send -- --payer ${G} --account C --broadcast`}</Code>
      <P>
        Every transaction we sent is linked in <a className="text-[#93C5FD] hover:underline" href={`${REPO_URL}/blob/main/chain/docs/FEE_ATTRIBUTION.md`} target="_blank" rel="noreferrer">FEE_ATTRIBUTION.md</a>,
        with balances, receipts and the vault reconciled to the last digit.
      </P>
    </section>

    <section>
      <H2 id="security-and-limits">Security and limits</H2>
      <ul className="list-disc pl-6 space-y-2 text-[16px] leading-[1.7] text-[#A3A3A3]">
        <li><B>Deterministic.</B> <IC>willPay</IC> never reads block time, block number or block hash, and makes no external calls. A unit test fails if the source ever does.</li>
        <li><B>Identity is the caller.</B> The node calls <IC>willPay</IC> as the transaction’s sender, and <IC>ctx.sender</IC> must match it. <IC>payerData</IC> is ignored, so it cannot claim someone else’s identity.</li>
        <li><B>Declines return false.</B> They never revert, so previews can show the reason.</li>
        <li><B>The owner has no sponsorship privileges.</B> Account C deploys and owns the contract and is still declined as a sender.</li>
        <li><B>Not implemented:</B> off-chain vouchers through <IC>payerData</IC>, per-time-window rate limits (they need block time, which Atlantic forbids in <IC>willPay</IC>).</li>
        <li><B>Not audited.</B> Testnet reference code.</li>
      </ul>
    </section>

    <section>
      <H2 id="repository">GitHub repository</H2>
      <P>Everything is open source at <a className="text-[#93C5FD] hover:underline" href={REPO_URL} target="_blank" rel="noreferrer">{REPO_URL}</a>.</P>
      <Table
        head={['Path', 'What is there']}
        rows={[
          [<IC key="a">chain/contracts/GuardianSponsor.sol</IC>, 'The policy contract'],
          [<IC key="b">chain/test/GuardianSponsor.test.js</IC>, '21 unit tests'],
          [<IC key="c">chain/scripts/</IC>, 'deploy2, decisions and state scripts'],
          [<IC key="d">chain/evidence/</IC>, 'Receipts, decisions and state files, with a guide to each folder'],
          [<IC key="e">chain/docs/FEE_ATTRIBUTION.md</IC>, 'Fee write-up reconciled from receipts and balances'],
          [<IC key="f">src/</IC>, 'This site, which reads the chain live'],
        ]}
      />
    </section>
  </DocLayout>
);
