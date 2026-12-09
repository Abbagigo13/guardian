# Fee attribution

Generated from `evidence/boundary-2026-12-09T12-30-04-908Z.json` by `scripts/report.js`. Sponsor: `0xB54CE6a12D270e76c035175fBB659Ce6eFe4866B`.

## Initial and final snapshot

| Account | Role | Authorized (before to after) | Quota (before to after) | Balance before (PHRS) | Balance after (PHRS) |
|---|---|---|---|---|---|
| A `0x64d7a5CbC5350e5a510b5D7D82B8e74b8aBe2a54` | authorized, quota 3 | true to true | 3 to 3 | 0.019979000 | 0.019857611 |
| B `0x6e9BFbC0b70Ac467De196F423C539f88081B2639` | authorized, control | true to true | 3 to 2 | 0.019979000 | 0.019937033 |
| C `0xC462FE9e0021EFb98A2c8080fcB7318090516DDf` | zero quota, owner | false to false | 0 to 0 | 0.018799924 | 0.018735245 |

## Per-transaction attribution

| Case | Caller | Receipt status | Gas used | Fee (PHRS) | Caller balance delta (PHRS) | Fee paid by | Reconciled |
|---|---|---|---|---|---|---|---|
| A1 | C | 0 | 28780 | 0.000028780 | -0.000028780 | C (own EOA) | yes |
| A2 | C | 0 | 35899 | 0.000035899 | -0.000035899 | C (own EOA) | yes |
| A3 | A | 0 | 30630 | 0.000030630 | -0.000030630 | A (own EOA) | yes |
| A4 | A | 0 | 30746 | 0.000030746 | -0.000030746 | A (own EOA) | yes |
| A5 | A | 0 | 28810 | 0.000028810 | -0.000028810 | A (own EOA) | yes |
| A6 | A | 0 | 31203 | 0.000031203 | -0.000031203 | A (own EOA) | yes |
| CTRL | B | 1 | 41967 | 0.000041967 | -0.000041967 | B (own EOA) | yes |

Transaction hashes and explorer links are in `evidence/boundary-2026-12-09T12-30-04-908Z.md`.

## What the evidence shows

- Every rejected request (A1 to A6) is a reverted receipt (status 0). The only account charged was the account that sent that transaction; no other account's balance or quota moved.
- A's quota is unchanged by all rejected requests, including those that named A as the sender (A1, A2).
- B's control request was approved (status 1). B's quota went from 3 to 2: exactly one unit consumed, and B's remaining quota is still usable.
- C stayed unauthorized (not authorized) and cannot consume anyone else's quota.

## What this does not show

These were direct `willPay` calls, so the caller's own EOA paid each fee. In a real `0x53` sponsored transaction the payer's SponsorRegistry vault would be charged instead, and per the spec a body revert after an accepted `willPay` still charges the payer and keeps the consumed quota. We have not yet sent a real `0x53` through this contract (the vault funding requirement is not met by our test accounts), so that behavior is **not demonstrated here**. Changes in a shared vault balance alone would not be sufficient attribution evidence; this report uses sender balances and receipts.
