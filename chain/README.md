# GuardianSponsor — a reusable willPay policy for Pharos sponsored transactions

Track 1 submission for **Build Gasless on Pharos** (Pharos Atlantic Testnet, chain ID 688689).

`GuardianSponsor` is a payer contract for Pharos native sponsored transactions (type `0x53`). It implements the 8-field `willPay(PaymentContext)` interface (selector / ERC-165 id `0x1e0cf379`) and protects a sponsor's budget against unauthorized use, gas-limit inflation and quota draining.

Interface source of truth: PharosNetwork/pharos-proposal, `proposals/sponsored_transaction.md`.

## What the policy checks

`willPay` runs these checks in order and reverts with a specific custom error at the first failure (the node treats a revert as an authorization failure):

| # | Check | Error |
|---|---|---|
| 1 | Sponsor is not paused | `Paused` |
| 2 | `ctx.sender == msg.sender` (nobody can claim another account's identity) | `SenderMismatch` |
| 3 | `ctx.chainId == block.chainid` | `WrongChain` |
| 4 | Exactly one call, zero value, calldata has a 4-byte selector | `BadCallShape`, `ValueNotAllowed` |
| 5 | `(target, selector)` is on the owner's allowlist | `TargetNotAllowed` |
| 6 | `gasLimit` is non-zero and at most the per-selector cap | `GasLimitZero`, `GasLimitTooHigh` |
| 7 | `maxFeePerGas` is at most the global fee ceiling | `FeeTooHigh` |
| 8 | Sender is authorized and has remaining (fixed) quota | `NotAuthorized`, `QuotaExhausted` |
| 9 | Per-account cooldown since the last accepted request has passed | `CooldownActive` |

On success one unit of quota is consumed and `Sponsored` is emitted. State written inside an accepted `willPay` survives a later body revert (per the spec), so an application revert still consumes quota. The owner can set policies, authorize accounts, change the cooldown and fee cap, pause, and transfer ownership. The owner has no sponsorship privileges: Account C deployed and owns the contract and is still rejected as an unauthorized sender.

## Deployment on Atlantic

| Item | Value |
|---|---|
| GuardianSponsor | `0xB54CE6a12D270e76c035175fBB659Ce6eFe4866B` |
| ReferenceTarget (test app: `execute(0)` reverts) | `0x0cEF3089d813b16430De2cbEb978a53443334af4` |
| Owner / deployer (Account C) | `0xC462FE9e0021EFb98A2c8080fcB7318090516DDf` |
| Account A (quota 3) | `0x64d7a5CbC5350e5a510b5D7D82B8e74b8aBe2a54` |
| Account B (quota 3, control) | `0x6e9BFbC0b70Ac467De196F423C539f88081B2639` |
| Policy | `execute(uint256)` allowed, gas cap 100000, cooldown 10 s, fee cap 50 gwei |

Setup transactions (explorer: https://atlantic.pharosscan.xyz/tx/<hash>):

- Deploy GuardianSponsor: `0xe9df36dc87f9aec97ba68ef41f4a2a8ddadb15411428411d545c1f675fe068df`
- Deploy ReferenceTarget: `0xe36091e5e49dcfbb01b1061d9c36f1f6132a081ee87a8e0dc45052c2356f1a60`
- setPolicy: `0x1887a4724457c35dff8e6725e0ed13913994631bf8f3022f7f1da484a94e0621`
- setAccount A: `0xdd8827348347cb73865d34e1a5c3dc7c6d796622d707c50267899f10164e587f`
- setAccount B: `0xd0d11253fa432917e1467e7c1a7f16cc24ad71209dc7c733dac13403ad10f58f`

Addresses and hashes are also in `deployments/atlantic.json`.

## Run it

Requires Node.js 18+.

```powershell
cd chain
npm install
npx hardhat test                  # 16 unit tests, local network
```

To run against Atlantic, copy `.env.example` to `.env` and put your three challenge keys in `KEY_A`, `KEY_B`, `KEY_C`. Never commit `.env`.

```powershell
npx hardhat run scripts\check.js    --network pharosAtlantic   # addresses, balances, nonces (read-only)
npx hardhat run scripts\deploy.js   --network pharosAtlantic   # deploys GuardianSponsor from Account C
npx hardhat run scripts\setup.js    --network pharosAtlantic   # target + policy + quotas for A and B
npx hardhat run scripts\boundary.js --network pharosAtlantic   # boundary verification, writes evidence\
node scripts\report.js                                         # fee-attribution write-up from the evidence
```

`check.js`, `deploy.js` and `setup.js` contain the challenge account addresses at the top. To reproduce with different accounts, change those constants first. Anyone can also verify our deployment read-only on the explorer or by reading `accounts(address)` on the contract.

## Boundary verification

`scripts/boundary.js` sends each case as a real transaction with a fixed gas limit, so a rejection is mined as a reverted receipt (status 0). It records a before and after snapshot of balances and quotas, the caller's fee and balance delta per transaction, and checks the invariants.

| Case | Caller | Expected |
|---|---|---|
| A1 C claims A's identity in `ctx.sender` | C | `SenderMismatch` |
| A2 C claims A's identity through `payerData` | C | `NotAuthorized` |
| A3 A uses a different selector | A | `TargetNotAllowed` |
| A4 A targets a different contract | A | `TargetNotAllowed` |
| A5 A sends non-zero value | A | `ValueNotAllowed` |
| A6 A inflates the gas limit above the cap | A | `GasLimitTooHigh` |
| CTRL B sends a valid request | B | approved, B quota 3 to 2 |

Invariants checked: A's quota unchanged, B's quota used exactly once, C still unauthorized. Results: `evidence/boundary-*.json` and `evidence/boundary-*.md` (with explorer links). The fee-attribution write-up is `docs/FEE_ATTRIBUTION.md`.

## Limitations (please read)

- **These runs are direct `willPay` calls**, sent by the account the case concerns, with the PaymentContext the node would build. They exercise the same policy code, but the node was not the caller inside a real `0x53` transaction.
- **No real sponsored (`0x53`) transaction through this contract yet.** That needs the sponsor's SponsorRegistry vault to meet the funding water level, which our test accounts' balances cannot cover. The fee rule "an included application revert still consumes quota and charges the payer" is therefore covered by the spec and by the unit-test design, not by an on-chain `0x53` receipt from this contract.
- The fee-attribution document only reports what was measured: for direct calls the caller's own EOA pays the gas.
- The contract has not been audited. It is a testnet reference policy.
- Not implemented: off-chain voucher verification through `payerData`; the policy ignores `payerData` (a test shows that claiming another identity there gets nothing).
