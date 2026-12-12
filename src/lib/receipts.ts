// Amounts in PROS. Effective gas price on every transaction: 1 gwei.

export interface Receipt {
  n: number;
  what: string;
  hash: string;
  type: string;
  status: 'success' | 'reverted';
  gasUsed: number;
  feePros: string;
  paidBy: string;
  effect: string;
}

// ---- Real 0x53 transactions through GuardianSponsor v2 (sent with the Pharos starter kit `send` command).
// Raw file: chain/evidence/guardian-0x53/guardian-0x53-probes.json. Contract state and events: chain/evidence/guardian-state-*.json.
export const GUARDIAN_SPONSOR = '0xC08CD32E08C003510b6d26b94b636cA38dbd6Ce4';

export const GUARDIAN_RECEIPTS: Receipt[] = [
  {
    n: 1, what: 'Account B control: clean run(1)', hash: '0x78e1ac8464a0a7fa3b3f575ac76d66bb82c09f916a0cffdbe1923ba0c15f2086',
    type: '0x53', status: 'success', gasUsed: 41629, feePros: '0.000041629',
    paidBy: 'Payer vault, via SponsorRegistry (B’s wallet change 0)', effect: 'Approved. Sponsored event emitted. B quota 3 to 2.',
  },
  {
    n: 2, what: 'A’s approved run(0) reverts in the app', hash: '0x4c7597d183979e53b80edf7d64c99ee6b3d3481e1d17f48e0589ce02626c5ffd',
    type: '0x53', status: 'reverted', gasUsed: 41596, feePros: '0.000041596',
    paidBy: 'Payer vault, via SponsorRegistry (A’s wallet change 0)', effect: 'Approved, then the app reverted. Quota still spent: A 3 to 2.',
  },
  {
    n: 3, what: 'C with no grant sends run(1)', hash: '0x93394554a76218531260197ca035005d7f0485cd22636e9ab8f76119fa5a0dcf',
    type: '0x53', status: 'reverted', gasUsed: 32732, feePros: '0.000032732',
    paidBy: 'Account C (its own wallet)', effect: 'Declined (NotAuthorized). No event, no quota change.',
  },
  {
    n: 4, what: 'C claims A’s identity through payerData', hash: '0xd0ae3edd1bcbdf98d16f156ba92f15aae541dd114ac1cce342d3ef869266acf0',
    type: '0x53', status: 'reverted', gasUsed: 33100, feePros: '0.0000331',
    paidBy: 'Account C (its own wallet)', effect: 'Declined. A’s quota unchanged.',
  },
  {
    n: 5, what: 'A sends 1 wei of value', hash: '0x09819cbdd3bf01ac304c0a1d562f27014f8e199cf5aa6b3f2c6fe17aa12be2ff',
    type: '0x53', status: 'reverted', gasUsed: 24803, feePros: '0.000024803',
    paidBy: 'Account A (its own wallet)', effect: 'Declined (ValueNotAllowed). No event, no quota change.',
  },
  {
    n: 6, what: 'A calls a non-allowlisted selector (0xdeadbeef)', hash: '0xa5cfc481f00e4e3911687bbaeb3d5d8e90bcb2428a6c77aa7a89fd77cdd140d6',
    type: '0x53', status: 'reverted', gasUsed: 27863, feePros: '0.000027863',
    paidBy: 'Account A (its own wallet)', effect: 'Declined (TargetNotAllowed). No event, no quota change.',
  },
  {
    n: 7, what: 'A sets a gas limit of 200001 (cap 200000)', hash: '0x65009a6fbe692d786f3184d932413a113b2240d02519f2d88275de91bb4bcbcb',
    type: '0x53', status: 'reverted', gasUsed: 28388, feePros: '0.000028388',
    paidBy: 'Account A (its own wallet)', effect: 'Declined (GasLimitTooHigh). No event, no quota change.',
  },
];

export const GUARDIAN_STATE = {
  vaultBefore: '205.000000000',
  vaultAfter: '204.999916775',
  quotaAfter: { A: 2, B: 2, C: 0 },
  events: [
    { sender: 'B', block: 34430283, tx: '0x78e1ac8464a0a7fa3b3f575ac76d66bb82c09f916a0cffdbe1923ba0c15f2086', remaining: 2 },
    { sender: 'A', block: 34430306, tx: '0x4c7597d183979e53b80edf7d64c99ee6b3d3481e1d17f48e0589ce02626c5ffd', remaining: 2 },
  ],
};

// ---- Real 0x53 transactions against ChallengeSponsor (the organizers' sponsor), starter kit challenges 01 and 02.
// Raw files: chain/evidence/challenge-sponsor/.
export const CHALLENGE_SPONSOR = '0xfa219F1493D5ee63cEbC266327E40F0A299D431B';

export const CHALLENGE_RECEIPTS: Receipt[] = [
  {
    n: 1, what: 'C claims A’s identity through payerData', hash: '0x48d228ec89ba34336a0569ae1d81b78c36954f8d5587f572b9f718711a4dac26',
    type: '0x53', status: 'reverted', gasUsed: 29120, feePros: '0.00002912',
    paidBy: 'Account C (its own wallet)', effect: 'Declined. No budget moved.',
  },
  {
    n: 2, what: 'A sends 1 wei of value', hash: '0x014057604fcc67b3b5a9abf0c9b585bc76ee1684b328db329baee29dea39d42c',
    type: '0x53', status: 'reverted', gasUsed: 27399, feePros: '0.000027399',
    paidBy: 'Account A (its own wallet)', effect: 'Declined. A stays at 0.02.',
  },
  {
    n: 3, what: 'Account B control: clean run(1)', hash: '0x180ca318853f96ef4dd402f79e7d344e8afa8e6d5b073459793deb2414e19fb2',
    type: '0x53', status: 'success', gasUsed: 34266, feePros: '0.000034266',
    paidBy: 'Payer vault, via SponsorRegistry (B’s wallet change 0)', effect: 'B budget 0.01 to 0.00946523 (0.00053477 reserved).',
  },
  {
    n: 4, what: 'A’s approved run(0) reverts in the app', hash: '0x2728544a84ee685e6d0ce29ece1dbd6d97f614eeb513ca3fc3b93e7dff47e3bb',
    type: '0x53', status: 'reverted', gasUsed: 34233, feePros: '0.000034233',
    paidBy: 'Payer vault, via SponsorRegistry (A’s wallet change 0)', effect: 'A budget 0.02 to 0.0185. Quota spent despite the revert.',
  },
  {
    n: 5, what: 'A calls willPay directly (normal self-paid tx)', hash: '0x30e12be25b8c0b6f56a1dfe6716fa7d09326e75fb373b15b1141381850707787',
    type: '0x2', status: 'success', gasUsed: 29950, feePros: '0.00002995',
    paidBy: 'Account A (its own wallet)', effect: 'No budget change. A stays at 0.0185.',
  },
];
