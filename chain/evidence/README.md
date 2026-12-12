# Evidence folders

| Path | What it is | Used as proof? |
|---|---|---|
| `guardian-0x53/guardian-0x53-probes.json` | Seven real `0x53` transactions with GuardianSponsor v2 as the payer (starter-kit `send`): status, gas, fee, sender balance delta, who paid | Yes: boundaries 1 and 2 |
| `guardian-state-*.json` | Contract state read after the probes: quotas, vault, and the `Sponsored` events (exactly two) | Yes: confirms which requests were approved |
| `decisions-*.json` / `.md` | Nine preflight decisions read from the deployed GuardianSponsor v2 (`scripts/decisions.js`) | Yes: reproducible decisions |
| `challenge-sponsor/` | Starter-kit evidence: real `0x53` transactions against the organizers' ChallengeSponsor (challenges 01 and 02, B control, summary) | Yes: same rules on a second payer |
| `boundary-*.json` / `.md` | **History.** Direct `willPay` calls against GuardianSponsor v1 (`0xB54CE6a12D270e76c035175fBB659Ce6eFe4866B`), a version that read block time and reverted to decline, so it was replaced | No |

No private keys are stored in any evidence file.
