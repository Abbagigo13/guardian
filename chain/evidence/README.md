# Evidence folders

| Path | What it is | Used as proof? |
|---|---|---|
| `challenge-sponsor/` | Starter-kit evidence JSON: real `0x53` transactions against ChallengeSponsor (exercise 1, exercise 2, B control, summary) | Yes: on-chain boundaries 1 and 2 |
| `decisions-*.json` / `.md` | Nine preflight decisions read from the deployed GuardianSponsor v2 (`scripts/decisions.js`) | Yes: boundary 3 |
| `boundary-*.json` / `.md` | **History.** Direct `willPay` calls against GuardianSponsor v1 (`0xB54CE6a12D270e76c035175fBB659Ce6eFe4866B`), a version that read block time and reverted to decline, so it was replaced | No |

No private keys are stored in any evidence file.
