// Recorded by the Pharos starter kit (v0.20.0) from real type-0x53 transactions against ChallengeSponsor
// (0xfa219F1493D5ee63cEbC266327E40F0A299D431B). Raw files: chain/evidence/challenge-sponsor/.
// Amounts in PROS. Effective gas price on every transaction: 1 gwei.

export const CHALLENGE_SPONSOR = '0xfa219F1493D5ee63cEbC266327E40F0A299D431B';

export interface Receipt {
  n: number;
  what: string;
  hash: string;
  block: number;
  type: string;
  status: 'success' | 'reverted';
  gasUsed: number;
  feePros: string;
  paidBy: string;
  budgetEffect: string;
  vaultLockedAfter: string;
}

export const RECEIPTS: Receipt[] = [
  {
    n: 1, what: 'C claims A’s identity through payerData', hash: '0x48d228ec89ba34336a0569ae1d81b78c36954f8d5587f572b9f718711a4dac26',
    block: 34309454, type: '0x53', status: 'reverted', gasUsed: 29120, feePros: '0.00002912',
    paidBy: 'Account C (its own wallet)', budgetEffect: 'None. No account’s budget moved.', vaultLockedAfter: '409.998047630',
  },
  {
    n: 2, what: 'A sends 1 wei of value', hash: '0x014057604fcc67b3b5a9abf0c9b585bc76ee1684b328db329baee29dea39d42c',
    block: 34309467, type: '0x53', status: 'reverted', gasUsed: 27399, feePros: '0.000027399',
    paidBy: 'Account A (its own wallet)', budgetEffect: 'None. A stays at 0.02.', vaultLockedAfter: '409.998047630',
  },
  {
    n: 3, what: 'Account B control: clean run(1)', hash: '0x180ca318853f96ef4dd402f79e7d344e8afa8e6d5b073459793deb2414e19fb2',
    block: 34309479, type: '0x53', status: 'success', gasUsed: 34266, feePros: '0.000034266',
    paidBy: 'Payer, via SponsorRegistry (B’s wallet change: 0)', budgetEffect: 'B: 0.01 to 0.00946523 (0.00053477 reserved).', vaultLockedAfter: '409.998013364',
  },
  {
    n: 4, what: 'A’s approved run(0) reverts in the app', hash: '0x2728544a84ee685e6d0ce29ece1dbd6d97f614eeb513ca3fc3b93e7dff47e3bb',
    block: 34309618, type: '0x53', status: 'reverted', gasUsed: 34233, feePros: '0.000034233',
    paidBy: 'Payer, via SponsorRegistry (A’s wallet change: 0)', budgetEffect: 'A: 0.02 to 0.0185. Quota spent despite the revert.', vaultLockedAfter: '409.997979131',
  },
  {
    n: 5, what: 'A calls willPay directly (normal self-paid tx)', hash: '0x30e12be25b8c0b6f56a1dfe6716fa7d09326e75fb373b15b1141381850707787',
    block: 34309629, type: '0x2', status: 'success', gasUsed: 29950, feePros: '0.00002995',
    paidBy: 'Account A (its own wallet)', budgetEffect: 'None. A stays at 0.0185.', vaultLockedAfter: '409.997979131',
  },
];
