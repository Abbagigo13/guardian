# Guardian — willPay policy for Pharos sponsored transactions

Submission for **Build Gasless on Pharos: Developer Challenge** (Pharos Atlantic Testnet, chain ID 688689), **Track 1: Custom willPay Policy Contract**.

`GuardianSponsor` is a reusable Solidity sponsor contract for Pharos native `0x53` sponsored transactions. It implements the 8-field `willPay(PaymentContext)` interface and protects a sponsor's budget against unauthorized use, gas-limit inflation and quota draining: sender identity check, target and selector allowlist, per-selector gas cap, fee ceiling, fixed per-account quota and cooldown.

## Start here

| What | Where |
|---|---|
| Full documentation, policy checks, run commands | [`chain/README.md`](chain/README.md) |
| Contract | [`chain/contracts/GuardianSponsor.sol`](chain/contracts/GuardianSponsor.sol) |
| Unit tests (16) | [`chain/test/GuardianSponsor.test.js`](chain/test/GuardianSponsor.test.js) |
| Boundary verification script | [`chain/scripts/boundary.js`](chain/scripts/boundary.js) |
| On-chain evidence (hashes, snapshots) | [`chain/evidence/`](chain/evidence) |
| Fee-attribution write-up | [`chain/docs/FEE_ATTRIBUTION.md`](chain/docs/FEE_ATTRIBUTION.md) |
| Deployed addresses and setup transactions | [`chain/deployments/atlantic.json`](chain/deployments/atlantic.json) |

## Deployed on Atlantic

- GuardianSponsor: [`0xB54CE6a12D270e76c035175fBB659Ce6eFe4866B`](https://atlantic.pharosscan.xyz/address/0xB54CE6a12D270e76c035175fBB659Ce6eFe4866B)
- ReferenceTarget (test app): [`0x0cEF3089d813b16430De2cbEb978a53443334af4`](https://atlantic.pharosscan.xyz/address/0x0cEF3089d813b16430De2cbEb978a53443334af4)

## Reproduce

```bash
cd chain
npm install
npx hardhat test
```

To run the Atlantic scripts, copy `chain/.env.example` to `chain/.env` and add your own challenge keys (never commit `.env`). See [`chain/README.md`](chain/README.md) for the exact commands.

## Boundary verification result

Seven requests were sent on Atlantic from the assigned accounts: six that must be rejected and one successful control from Account B. All behaved as expected: the rejected requests mined as reverted receipts, A's quota stayed at 3, B's control used exactly one unit (3 to 2), and C stayed unauthorized. Details and transaction links are in the evidence folder and the fee-attribution document.

## Limitations

- The boundary runs are direct `willPay` calls with the PaymentContext the node would build. We have **not** yet sent a real `0x53` transaction through this contract, because the SponsorRegistry vault funding requirement is not met by our test accounts. The "application revert still consumes quota and charges the payer" rule is therefore not demonstrated on-chain here.
- Off-chain voucher verification through `payerData` is not implemented.
- The React/Vite app in `src/` is a **demo dashboard that currently uses simulated data**. It is not part of the verification evidence.
- Testnet reference code; not audited.
