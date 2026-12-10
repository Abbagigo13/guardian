# Submission Boundary & Fee Attribution Proof

- **Environment**: Pharos Atlantic Testnet (Chain ID `688689`)
- **Secret Scan**: Passed configured-key and assignment checks
- **Attribution Method**: Per-transaction `0x53` envelope, `receipt.gasUsed * effectiveGasPrice`, sender balance delta, and decoded Payer policy logs (independent of shared Vault balance noise).

## Confirmed On-Chain Transactions

| Step / Boundary | Type | Receipt Status | Sender | Actual Gas Fee | Fee Bearer | Explorer Link |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `01-identity-and-call-isolation/cSpoofAttempt` | `0x53` | REVERTED (0x0) | `0xC462FE9e...` | `0.00002912 PROS` | Sender (0xC462FE9e0021EFb98A2c8080fcB7318090516DDf) | [0x48d228ec89...](https://atlantic.pharosscan.xyz/tx/0x48d228ec89ba34336a0569ae1d81b78c36954f8d5587f572b9f718711a4dac26) |
| `01-identity-and-call-isolation/aTamperAttempt` | `0x53` | REVERTED (0x0) | `0x64d7a5Cb...` | `0.000027399 PROS` | Sender (0x64d7a5CbC5350e5a510b5D7D82B8e74b8aBe2a54) | [0x014057604f...](https://atlantic.pharosscan.xyz/tx/0x014057604fcc67b3b5a9abf0c9b585bc76ee1684b328db329baee29dea39d42c) |
| `01-identity-and-call-isolation/bControlAttempt` | `0x53` | SUCCESS (0x1) | `0x6e9BFbC0...` | `0.000034266 PROS` | Payer (0xfa219F1493D5ee63cEbC266327E40F0A299D431B) via SponsorRegistry | [0x180ca31885...](https://atlantic.pharosscan.xyz/tx/0x180ca318853f96ef4dd402f79e7d344e8afa8e6d5b073459793deb2414e19fb2) |
| `02-revert-and-ledger-forensics/aRevertStep` | `0x53` | REVERTED (0x0) | `0x64d7a5Cb...` | `0.000034233 PROS` | Payer (0xfa219F1493D5ee63cEbC266327E40F0A299D431B) via SponsorRegistry | [0x2728544a84...](https://atlantic.pharosscan.xyz/tx/0x2728544a84ee685e6d0ce29ece1dbd6d97f614eeb513ca3fc3b93e7dff47e3bb) |
| `02-revert-and-ledger-forensics/aDirectWillPayStep` | `0x2` | SUCCESS (0x1) | `0x64d7a5Cb...` | `0.00002995 PROS` | Sender (0x64d7a5CbC5350e5a510b5D7D82B8e74b8aBe2a54) | [0x30e12be25b...](https://atlantic.pharosscan.xyz/tx/0x30e12be25b8c0b6f56a1dfe6716fa7d09326e75fb373b15b1141381850707787) |

## Reproduction Commands

```bash
cp .env.example .env   # Reviewer populates held-back A / B / C test keys
npm ci
./lab preflight
npm run challenge:01 -- --broadcast
npm run challenge:02 -- --broadcast
```
