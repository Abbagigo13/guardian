# Fee attribution

Everything below comes from receipts and balance snapshots recorded by the Pharos starter kit (v0.20.0) while it sent real type-`0x53` transactions on Pharos Atlantic against **ChallengeSponsor** (`0xfa219F1493D5ee63cEbC266327E40F0A299D431B`). Raw data: `chain/evidence/challenge-sponsor/`. Explorer: `https://atlantic.pharosscan.xyz/tx/<hash>`.

Accounts: A `0x64d7a5CbC5350e5a510b5D7D82B8e74b8aBe2a54` (budget 0.02 PROS), B `0x6e9BFbC0b70Ac467De196F423C539f88081B2639` (budget 0.01 PROS, control), C `0xC462FE9e0021EFb98A2c8080fcB7318090516DDf` (no budget). Effective gas price on every transaction: 1 gwei. Amounts are PROS.

## Initial snapshot (before exercise 1)

| Account | Granted | Sponsor budget | Wallet balance |
|---|---|---|---|
| A | yes | 0.02 | 0.019857611 |
| B | yes | 0.01 | 0.019937033 |
| C | no | 0 | 0.017221973 |

ChallengeSponsor vault locked in SponsorRegistry: 409.998047630.

## Per-transaction attribution

| # | Transaction | Receipt | Gas used | Real fee | Fee paid by | Sponsor budget effect | Vault locked after |
|---|---|---|---|---|---|---|---|
| 1 | C spoofs A through `payerData` — [`0x48d228ec…ac26`](https://atlantic.pharosscan.xyz/tx/0x48d228ec89ba34336a0569ae1d81b78c36954f8d5587f572b9f718711a4dac26) | status 0 | 29,120 | 0.00002912 | **C** (wallet −0.00002912) | none; no one's budget moved | 409.998047630 (unchanged) |
| 2 | A sends 1 wei of value — [`0x01405760…d42c`](https://atlantic.pharosscan.xyz/tx/0x014057604fcc67b3b5a9abf0c9b585bc76ee1684b328db329baee29dea39d42c) | status 0 | 27,399 | 0.000027399 | **A** (wallet −0.000027399) | none; A stays at 0.02 | 409.998047630 (unchanged) |
| 3 | **B control**, `run(1)` — [`0x180ca318…19fb2`](https://atlantic.pharosscan.xyz/tx/0x180ca318853f96ef4dd402f79e7d344e8afa8e6d5b073459793deb2414e19fb2) | status 1 | 34,266 | 0.000034266 | **Payer, via SponsorRegistry** (B's wallet change 0) | B: 0.01 → 0.00946523 (reserved 0.00053477) | 409.998013364 |
| 4 | A `run(0)`, approved then reverted in the app — [`0x2728544a…e3bb`](https://atlantic.pharosscan.xyz/tx/0x2728544a84ee685e6d0ce29ece1dbd6d97f614eeb513ca3fc3b93e7dff47e3bb) | status 0 | 34,233 | 0.000034233 | **Payer, via SponsorRegistry** (A's wallet change 0) | A: 0.02 → 0.0185 (reserved 0.0015) | 409.997979131 |
| 5 | A calls ChallengeSponsor's `willPay` directly, a normal type-`0x2` transaction — [`0x30e12be2…7787`](https://atlantic.pharosscan.xyz/tx/0x30e12be25b8c0b6f56a1dfe6716fa7d09326e75fb373b15b1141381850707787) | status 1 | 29,950 | 0.00002995 | **A** (wallet −0.00002995) | none; A stays at 0.0185 | 409.997979131 (unchanged) |

## Reconciliation

- **Declined requests (1, 2):** mined as reverted `0x53` receipts. The sender's wallet fell by exactly `gasUsed × 1 gwei` and nothing else moved: neither the vault nor any budget. C's spoof, which named A in `payerData`, gave C nothing; A's budget was untouched.
- **B's control (3):** B's wallet change was 0. The vault fell by 0.000034266, which equals the receipt's fee exactly (409.998047630 → 409.998013364). B's budget fell by 0.00053477, the full up-front reservation (`gasLimit 53,477 × maxFeePerGas 10 gwei`), larger than the 0.000034266 actually spent. So a budget is charged the reservation, while the vault pays only the real gas.
- **An approved call that reverts (4):** the app reverted (status 0), yet the quota was spent (A 0.02 → 0.0185, the 0.0015 reservation) and the fee was charged to the payer, not to A. The vault fell by 0.000034233, equal to the receipt's fee (409.998013364 → 409.997979131).
- **A self-paid direct call (5):** A paid its own gas (wallet −0.00002995), the sponsor vault and A's budget did not change.
- **Reserved quota remains independent per account:** B's budget stayed 0.00946523 through transactions 4 and 5.

Vault arithmetic across the whole run: 409.998047630 − 0.000034266 − 0.000034233 = 409.997979131, matching the last snapshot. Attribution uses sender balances, receipts and settlement figures per transaction, not the shared vault balance alone.

## Expected protocol behavior vs. discrepancies

Nothing here is reported as a vulnerability. Using one's own budget, the quota reservation exceeding actual gas, and an included application revert still consuming quota and charging the payer are documented protocol behavior, and the runs match it. We did not observe any case where a declined or spoofed request affected another account.

## Scope

These receipts are from ChallengeSponsor, the organizers' sponsor. **No real sponsored transaction has been sent through GuardianSponsor** (its vault is not funded to the registry water level). GuardianSponsor's own decisions are shown by `chain/evidence/decisions-*.json` and its 21 unit tests, so the behaviors above are evidence about the protocol and the reference sponsor, and about our policy only through those preflight decisions.
