# Fee attribution

Two sets of real type-`0x53` transactions on Pharos Atlantic, each reconciled from receipts, wallet balances, quotas and the sponsor's locked vault:

1. **Through GuardianSponsor v2** (`0xC08CD32E08C003510b6d26b94b636cA38dbd6Ce4`), sent with the Pharos starter kit's `send` command. This is the evidence for our own contract.
2. **Through ChallengeSponsor** (`0xfa219F1493D5ee63cEbC266327E40F0A299D431B`), the organizers' sponsor, with starter-kit challenges 01 and 02.

Explorer: `https://atlantic.pharosscan.xyz/tx/<hash>`. Amounts are PROS. Effective gas price on every transaction: 1 gwei.

Accounts: A `0x64d7a5CbC5350e5a510b5D7D82B8e74b8aBe2a54` (granted), B `0x6e9BFbC0b70Ac467De196F423C539f88081B2639` (granted, control), C `0xC462FE9e0021EFb98A2c8080fcB7318090516DDf` (no grant).

---

## 1. GuardianSponsor v2

### Initial snapshot (before the first probe)

| Account | Granted | Quota (requests) | Wallet balance |
|---|---|---|---|
| A | yes | 3 | 0.019800262 |
| B | yes | 3 | 0.019937033 |
| C | no | 0 | 0.017192853 |

Vault locked in SponsorRegistry for GuardianSponsor: **205.000000000** (locked by Pharos after code review; gas-price cap 10 gwei).

### Per-transaction attribution

| # | Transaction | Receipt | Gas used | Real fee | Fee paid by | Quota effect |
|---|---|---|---|---|---|---|
| 1 | **B control**, `run(1)` — [`0x78e1ac84…2086`](https://atlantic.pharosscan.xyz/tx/0x78e1ac8464a0a7fa3b3f575ac76d66bb82c09f916a0cffdbe1923ba0c15f2086) | status 1 | 41,629 | 0.000041629 | **Vault**, via SponsorRegistry (B's wallet change 0) | B 3 → 2 (`Sponsored` event) |
| 2 | A `run(0)`, approved then reverted in the app — [`0x4c7597d1…5ffd`](https://atlantic.pharosscan.xyz/tx/0x4c7597d183979e53b80edf7d64c99ee6b3d3481e1d17f48e0589ce02626c5ffd) | status 0 | 41,596 | 0.000041596 | **Vault**, via SponsorRegistry (A's wallet change 0) | A 3 → 2 (`Sponsored` event) |
| 3 | C, no grant, `run(1)` — [`0x93394554…0dcf`](https://atlantic.pharosscan.xyz/tx/0x93394554a76218531260197ca035005d7f0485cd22636e9ab8f76119fa5a0dcf) | status 0 | 32,732 | 0.000032732 | **C** (wallet −0.000032732) | none, no event |
| 4 | C claims A's identity in `payerData` — [`0xd0ae3edd…acf0`](https://atlantic.pharosscan.xyz/tx/0xd0ae3edd1bcbdf98d16f156ba92f15aae541dd114ac1cce342d3ef869266acf0) | status 0 | 33,100 | 0.0000331 | **C** (wallet −0.0000331) | none; A unchanged |
| 5 | A sends 1 wei of value — [`0x09819cbd…e2ff`](https://atlantic.pharosscan.xyz/tx/0x09819cbdd3bf01ac304c0a1d562f27014f8e199cf5aa6b3f2c6fe17aa12be2ff) | status 0 | 24,803 | 0.000024803 | **A** (wallet −0.000024803) | none, no event |
| 6 | A calls selector `0xdeadbeef` (not allowlisted) — [`0xa5cfc481…40d6`](https://atlantic.pharosscan.xyz/tx/0xa5cfc481f00e4e3911687bbaeb3d5d8e90bcb2428a6c77aa7a89fd77cdd140d6) | status 0 | 27,863 | 0.000027863 | **A** (wallet −0.000027863) | none, no event |
| 7 | A sets gas limit 200001 (cap 200000) — [`0x65009a6f…bcbb`](https://atlantic.pharosscan.xyz/tx/0x65009a6fbe692d786f3184d932413a113b2240d02519f2d88275de91bb4bcbcb) | status 0 | 28,388 | 0.000028388 | **A** (wallet −0.000028388) | none, no event |

Commands (kit folder, `$G = 0xC08CD32E08C003510b6d26b94b636cA38dbd6Ce4`; `$run0` is `0xa444f5e9` + 64 zeros; `$spoof` is `0x` + 24 zeros + A's address without `0x`): `npm run send -- --payer $G --account B --broadcast`; `--account A --data $run0 --gas-limit 150000`; `--account C`; `--account C --payer-data $spoof`; `--account A --value 1`; `--account A --data 0xdeadbeef`; `--account A --gas-limit 200001`, each with `--broadcast`. Raw results: `chain/evidence/guardian-0x53/guardian-0x53-probes.json`.

### Reconciliation

State read after the probes by `scripts/state.js` (`chain/evidence/guardian-state-*.json`, block 34482198):

| Check | Expected | Observed |
|---|---|---|
| Quotas A / B / C | 2 / 2 / 0 (only the two approved requests used quota) | **2 / 2 / 0** |
| `Sponsored` events | exactly two: B's control and A's reverting call | **two**, at blocks 34430283 (B) and 34430306 (A), each with remaining quota 2 |
| Vault locked | 205 − (0.000041629 + 0.000041596) = 204.999916775 | **204.999916775** |
| A wallet | 0.019800262 − (0.000024803 + 0.000027863 + 0.000028388) = 0.019719208 | **0.019719208** |
| B wallet | unchanged | **unchanged** (0.019937033) |
| C wallet | 0.017192853 − (0.000032732 + 0.0000331) = 0.017127021 | **0.017127021** |

- **Declined requests (3–7):** each was mined as a reverted `0x53` receipt. The sender's wallet fell by exactly `gasUsed × 1 gwei` and nothing else moved: no quota, no event, no vault change. C's spoof, naming A in `payerData`, got C nothing and left A's quota untouched.
- **B's control (1):** B's wallet change was 0 and the vault paid the real gas.
- **An approved call that reverts (2):** the app reverted (status 0), yet one unit of A's quota was spent (the `Sponsored` event shows it) and the vault, not A, paid the fee.
- **B's reserved quota** stayed intact through every probe except its own control.

Attribution uses sender balances, receipts, events and quotas per transaction, not the shared vault balance alone.

---

## 2. ChallengeSponsor (organizers' sponsor)

Raw data: `chain/evidence/challenge-sponsor/`. Starter-kit challenges 01 and 02. Budgets on ChallengeSponsor are in PROS (A 0.02, B 0.01, C 0); vault 409.998047630 at the start.

| # | Transaction | Receipt | Gas used | Real fee | Fee paid by | Budget effect | Vault after |
|---|---|---|---|---|---|---|---|
| 1 | C spoofs A through `payerData` — [`0x48d228ec…ac26`](https://atlantic.pharosscan.xyz/tx/0x48d228ec89ba34336a0569ae1d81b78c36954f8d5587f572b9f718711a4dac26) | 0 | 29,120 | 0.00002912 | **C** | none | 409.998047630 |
| 2 | A sends 1 wei — [`0x01405760…d42c`](https://atlantic.pharosscan.xyz/tx/0x014057604fcc67b3b5a9abf0c9b585bc76ee1684b328db329baee29dea39d42c) | 0 | 27,399 | 0.000027399 | **A** | none; A stays 0.02 | 409.998047630 |
| 3 | **B control** — [`0x180ca318…19fb2`](https://atlantic.pharosscan.xyz/tx/0x180ca318853f96ef4dd402f79e7d344e8afa8e6d5b073459793deb2414e19fb2) | 1 | 34,266 | 0.000034266 | **Vault** | B 0.01 → 0.00946523 (0.00053477 reserved) | 409.998013364 |
| 4 | A `run(0)`, approved then reverted — [`0x2728544a…e3bb`](https://atlantic.pharosscan.xyz/tx/0x2728544a84ee685e6d0ce29ece1dbd6d97f614eeb513ca3fc3b93e7dff47e3bb) | 0 | 34,233 | 0.000034233 | **Vault** | A 0.02 → 0.0185 (0.0015 reserved) | 409.997979131 |
| 5 | A calls `willPay` directly (type `0x2`) — [`0x30e12be2…7787`](https://atlantic.pharosscan.xyz/tx/0x30e12be25b8c0b6f56a1dfe6716fa7d09326e75fb373b15b1141381850707787) | 1 | 29,950 | 0.00002995 | **A** | none | 409.997979131 |

ChallengeSponsor charges a budget the up-front reservation (`gasLimit × maxFeePerGas`), larger than the gas actually spent, while the vault pays only the real gas: B's budget fell by 0.00053477 but the vault by 0.000034266. GuardianSponsor instead spends one request per approval. Vault arithmetic: 409.998047630 − 0.000034266 − 0.000034233 = 409.997979131, matching the last snapshot.

---

## Expected protocol behavior vs. discrepancies

Nothing here is reported as a vulnerability. Using one's own quota, a reservation larger than the gas spent, a declined request being mined with its sender paying, and an included application revert still consuming quota and charging the payer are documented or expected Atlantic behavior, and every run matches it. We observed no case where a declined or spoofed request affected another account's quota, balance or the vault.

## Scope

The seven receipts through GuardianSponsor are a deliberate boundary set. They are not a load test, and they do not exercise concurrent requests.
