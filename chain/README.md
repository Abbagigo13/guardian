# GuardianSponsor — chain package

A reusable `willPay` policy for Pharos Atlantic sponsored (`0x53`) transactions. Track 1 submission for **Build Gasless on Pharos**.

Interface source of truth: the Pharos starter kit (`ISponsor.sol`, Atlantic v0.19.0) and `PharosNetwork/pharos-proposal`, `proposals/sponsored_transaction.md`.

## How the policy works

`willPay` follows the Atlantic sponsor-policy rules:

- **Deterministic:** no `block.timestamp`, `block.number` or `blockhash`, and no external calls. (A unit test fails if the contract source ever reads them.)
- **Declines by returning `false`**, never by reverting. `checkPayment(ctx)` is a read-only preview that returns a `Decision` explaining why.
- **Parallel-friendly:** the only storage slot written in `willPay` is the sender's own `quota` entry.
- **Identity is `msg.sender`** (the node calls `willPay` as the recovered sender). `ctx.sender` must match it, and `payerData` is ignored, so it cannot be used to claim another account's identity.

Checks, in order: not paused, sender matches, chain ID, exactly one call, zero value and a 4-byte selector, `(target, selector)` allowlisted, gas limit non-zero and within the per-selector cap, `maxFeePerGas` within the fee ceiling, account granted, quota remaining. On approval one request is deducted from the sender's quota (fixed, no automatic top-up).

Worst-case exposure per account = quota × gas cap × fee ceiling, which is how the policy bounds what one account can cost the sponsor.

The owner can set policies, grant accounts, change the fee ceiling, pause, transfer ownership, and manage the SponsorRegistry vault (`setVaultMaxGasPrice`, `fundAndLock`, `requestVaultExit`, `claimVaultExit`, `sweep`). The contract deploys **paused**. The owner has no sponsorship privileges: Account C deployed and owns it and is still declined as a sender.

## Deployment (Atlantic, chain ID 688689)

| Item | Value |
|---|---|
| GuardianSponsor v2 | `0xC08CD32E08C003510b6d26b94b636cA38dbd6Ce4` |
| Owner / deployer (Account C) | `0xC462FE9e0021EFb98A2c8080fcB7318090516DDf` |
| SponsorRegistry | `0x6971878d08a820dcd2ac83a879752788ade4f6c5` |
| Allowlisted target | ReferenceApp `0x8C8bd92385A2945b1C9Dc3e6E33b4b24E09c0983`, `run(uint256)` = `0xa444f5e9`, gas cap 200000 |
| Fee ceiling / registry cap | 10 gwei |
| Account A (granted 3) | `0x64d7a5CbC5350e5a510b5D7D82B8e74b8aBe2a54` |
| Account B (granted 3, control) | `0x6e9BFbC0b70Ac467De196F423C539f88081B2639` |

Transactions (`https://atlantic.pharosscan.xyz/tx/<hash>`): deploy `0x0f2c934b2931f514b8ace39858e53a4544efe5890ef7929f85a6fabfa5e11409`, setPolicy `0x57c44db70c90ba8d71b8e2278dc872df3c0ff9eab4505945e380f94d6602c40c`, grant A `0xa553bfd41beac2f97b939614d405b15b185afd88843bd45670a5499a87f854b5`, grant B `0x8ae81c4dd93093e7150318cb4e0b352d4ab1ffed67a997330b57a804fa1f368f`, registry cap `0xd7ea6b75156ce0f36fd14cf0cfdc690e47d5b1bac6182847bd9e60d3b3dc2ad3`, unpause `0x8c45d4e0501b0ae0b29d2dc288f21a28acf6edeedbe0e50cade60f6e4d5d6b81`. Also in `deployments/atlantic-v2.json`.

## Reproduce

Requires Node.js 18+.

```powershell
cd chain
npm install
npx hardhat test                                                    # 21 unit tests (uses a mock registry)
```

Against Atlantic, copy `.env.example` to `.env` and add your own three challenge keys (`KEY_A`, `KEY_B`, `KEY_C`). Never commit `.env`.

```powershell
npx hardhat run scripts\check.js     --network pharosAtlantic        # addresses, balances (read-only)
npx hardhat run scripts\deploy2.js   --network pharosAtlantic        # deploy + configure from Account C
npx hardhat run scripts\decisions.js --network pharosAtlantic        # nine preflight decisions (read-only)
```

`deploy2.js` and `decisions.js` contain the challenge account addresses; change them to reproduce with other accounts.

**On-chain boundary evidence (real `0x53`, against ChallengeSponsor)** uses the official starter kit, v0.20.0:

```powershell
git clone https://github.com/code-tsao/pharos-sponsored-tx-challenge-starter-kit
cd pharos-sponsored-tx-challenge-starter-kit
npm ci
# copy .env.example to .env, add PRIVATE_KEY_A/B/C and PHAROS_CHALLENGE_SPONSOR=0xfa219F1493D5ee63cEbC266327E40F0A299D431B
npm run preflight
npm run challenge:01 -- --broadcast     # C spoof + A tamper declined, B control succeeds
npm run challenge:02 -- --broadcast     # A's approved call reverts but still spends quota
npm run proof:pack                      # secret scan + SUBMISSION_PROOF.md
```

## Boundaries demonstrated

| # | Boundary | Evidence |
|---|---|---|
| 1 | Identity and call isolation: a spoofed identity and a tampered call are declined without touching A's or B's budget | Receipts of real `0x53` transactions against ChallengeSponsor (see `docs/FEE_ATTRIBUTION.md`) |
| 2 | Fee attribution and quota accounting: an approved call that reverts still spends quota and is charged to the payer; a self-paid direct call is charged to the sender and spends no budget | Receipts, sender balances and the vault's locked balance before and after |
| 3 | GuardianSponsor's own decisions: identity, selector, target, value, gas cap and fee ceiling | `evidence/decisions-*.json` (nine cases with inputs, decision and reason) and the 21 unit tests |
| Control | A clean sponsored transaction from Account B | tx `0x180ca318853f96ef4dd402f79e7d344e8afa8e6d5b073459793deb2414e19fb2` |

## Limitations

- Real `0x53` receipts are from **ChallengeSponsor**. GuardianSponsor's vault is not funded to the registry water level, so no real sponsored transaction has gone through it. Funding was requested from Pharos.
- The unit tests use a mock registry and call `willPay` directly; they show the policy logic, not node behavior.
- Off-chain vouchers via `payerData` are not implemented. Testnet reference code, not audited.
