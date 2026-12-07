import {
  AccountProfile,
  AccountRoleId,
  PolicyVerdict,
  SelectorPolicy,
  SimulationRecord,
} from '../types/guardian';

export const GUARDIAN_SPONSOR_CONTRACT = '0x4E81dA309F184B6e7920C14A82f3B509A120E77A';

export const DEMO_ACCOUNTS: Record<Exclude<AccountRoleId, 'eip1193'>, AccountProfile> = {
  account_a: {
    id: 'account_a',
    label: 'Account A · Activated Agent',
    shortRole: 'Activated Agent A',
    address: '0xA1049c3E8B2107F452a9D44C1208bE73F1908F2C',
    activated: true,
    nonce: 27,
    sessionBudgetPhrs: 0.5,
    sessionSpentPhrs: 0.084,
    windowTxCount: 12,
    windowTxLimit: 60,
    sessionExpiresAt: '2026-12-08 04:00 UTC',
    description:
      'Completed one-time Pharos activation. Holds an active x402 session policy with bounded per-selector gas ceilings.',
  },
  account_b: {
    id: 'account_b',
    label: 'Account B · Unactivated Control',
    shortRole: 'Unactivated Control B',
    address: '0xB9027F120A441C98E31D0520B624aA19D4404E11',
    activated: false,
    nonce: 0,
    sessionBudgetPhrs: 0.0,
    sessionSpentPhrs: 0.0,
    windowTxCount: 0,
    windowTxLimit: 0,
    sessionExpiresAt: 'Not Provisioned',
    description:
      'Fresh EOA with nonce 0 and zero prior on-chain activation. Used as deterministic negative control for 0x53 sponsor validation.',
  },
  account_c: {
    id: 'account_c',
    label: 'Account C · Griefing Adversary',
    shortRole: 'Griefer C',
    address: '0xC77F3D192B80E41103A96722C41F8E55B0129D03',
    activated: true,
    nonce: 9,
    sessionBudgetPhrs: 0.25,
    sessionSpentPhrs: 0.241,
    windowTxCount: 59,
    windowTxLimit: 60,
    sessionExpiresAt: '2026-12-07 12:00 UTC',
    description:
      'Activated address attempting inclusion-time gas_limit inflation and rolling-window quota exhaustion attacks.',
  },
};

export const SELECTOR_POLICIES: SelectorPolicy[] = [
  {
    target: '0x71D48a20C59B14029E11F3389C04a2A71290B410',
    targetName: 'x402SettlementHub',
    signature: 'settleX402(bytes32)',
    selector: '0x8a29f1c4',
    estimatedGas: 72400,
    maxGasLimit: 85000,
    maxTxPerHour: 60,
  },
  {
    target: '0x93A21E08F4410B7285D90E1A423C8819F0142D88',
    targetName: 'RealFiReceiptVault',
    signature: 'mintReceipt(address,uint256)',
    selector: '0x40c10f19',
    estimatedGas: 98500,
    maxGasLimit: 115000,
    maxTxPerHour: 40,
  },
  {
    target: '0x32C09F84E1127A4409B82C15D718F0223A91C012',
    targetName: 'AgentTreasuryRouter',
    signature: 'rebalanceVault(uint256)',
    selector: '0x7b3e220a',
    estimatedGas: 138000,
    maxGasLimit: 160000,
    maxTxPerHour: 24,
  },
];

export const INITIAL_SIMULATIONS: SimulationRecord[] = [
  {
    id: 'SIM-9041',
    txHash: '0x53f8a19c4b02e7d190441a829c3f01b7e8442a109c7d5e81f23a90c11b44821e',
    timestamp: '04:11:42 UTC',
    blockNumber: 14829408,
    category: 'happy_path',
    accountRole: 'Activated Agent A',
    accountId: 'account_a',
    targetName: 'x402SettlementHub',
    signature: 'settleX402(bytes32)',
    selector: '0x8a29f1c4',
    submittedGasLimit: 82000,
    selectorCeiling: 85000,
    quotaDeductedPhrs: 0.000103,
    verdict: 'APPROVED 0x53',
    msgSenderPreserved: DEMO_ACCOUNTS.account_a.address,
    raw0x53Prefix: '0x53f904a18a29f1c400014050',
    paymentContext: {
      sender: DEMO_ACCOUNTS.account_a.address,
      target: SELECTOR_POLICIES[0].target,
      selector: '0x8a29f1c4',
      gasLimit: 82000,
      maxFeePerGasGwei: 1.25,
      windowNonce: 12,
      sessionExpiry: 1796702400,
      policySignature: '0x94c2e118ab03f99104d2c7718802ae44c1900b21a8e41f0039d72b1184031c1b',
    },
  },
  {
    id: 'SIM-9040',
    txHash: '0x53b4108d22e91f0047a1c8b39104e2a17739b801c2d4e5f61108293a4b5c6d12',
    timestamp: '04:10:19 UTC',
    blockNumber: 14829394,
    category: 'griefing_blocked',
    accountRole: 'Griefer C',
    accountId: 'account_c',
    targetName: 'x402SettlementHub',
    signature: 'settleX402(bytes32)',
    selector: '0x8a29f1c4',
    submittedGasLimit: 450000,
    selectorCeiling: 85000,
    quotaDeductedPhrs: 0,
    verdict: 'REJECTED: GAS_CEILING',
    revertReason: 'QuotaExceeded: gas_limit 450,000 exceeds selector ceiling 85,000',
    msgSenderPreserved: DEMO_ACCOUNTS.account_c.address,
    raw0x53Prefix: '0x53f904a18a29f1c40006ddd0',
    paymentContext: {
      sender: DEMO_ACCOUNTS.account_c.address,
      target: SELECTOR_POLICIES[0].target,
      selector: '0x8a29f1c4',
      gasLimit: 450000,
      maxFeePerGasGwei: 1.25,
      windowNonce: 59,
      sessionExpiry: 1796644800,
      policySignature: '0x11829a04ff8231c009128b7741a20e8891b03c4421a90f88712c3041b99a1801',
    },
  },
  {
    id: 'SIM-9039',
    txHash: '0x5371c209f8441e0029a8c3b1904d2e881a73b490c1e2d3f40091827a6b5c4d21',
    timestamp: '04:08:51 UTC',
    blockNumber: 14829377,
    category: 'unactivated',
    accountRole: 'Unactivated Control B',
    accountId: 'account_b',
    targetName: 'RealFiReceiptVault',
    signature: 'mintReceipt(address,uint256)',
    selector: '0x40c10f19',
    submittedGasLimit: 110000,
    selectorCeiling: 115000,
    quotaDeductedPhrs: 0,
    verdict: 'REJECTED: UNACTIVATED',
    revertReason: 'UnactivatedSponsorCaller: sender nonce == 0; submit 1 standard activation tx first',
    msgSenderPreserved: DEMO_ACCOUNTS.account_b.address,
    raw0x53Prefix: '0x53f904a140c10f190001adb0',
    paymentContext: {
      sender: DEMO_ACCOUNTS.account_b.address,
      target: SELECTOR_POLICIES[1].target,
      selector: '0x40c10f19',
      gasLimit: 110000,
      maxFeePerGasGwei: 1.25,
      windowNonce: 0,
      sessionExpiry: 0,
      policySignature: '0x0000000000000000000000000000000000000000000000000000000000000000',
    },
  },
  {
    id: 'SIM-9038',
    txHash: '0x5399a014d8821c039a7b4c2109e8f1a2334b5c6d7e8f9a0b1c2d3e4f5a6b7c33',
    timestamp: '04:06:14 UTC',
    blockNumber: 14829350,
    category: 'rate_limited',
    accountRole: 'Griefer C',
    accountId: 'account_c',
    targetName: 'AgentTreasuryRouter',
    signature: 'rebalanceVault(uint256)',
    selector: '0x7b3e220a',
    submittedGasLimit: 152000,
    selectorCeiling: 160000,
    quotaDeductedPhrs: 0,
    verdict: 'REJECTED: RATE_LIMIT',
    revertReason: 'AgentWindowRateExceeded: 60/60 tx burst cap exhausted for current 3600s window',
    msgSenderPreserved: DEMO_ACCOUNTS.account_c.address,
    raw0x53Prefix: '0x53f904a17b3e220a000251c0',
    paymentContext: {
      sender: DEMO_ACCOUNTS.account_c.address,
      target: SELECTOR_POLICIES[2].target,
      selector: '0x7b3e220a',
      gasLimit: 152000,
      maxFeePerGasGwei: 1.25,
      windowNonce: 60,
      sessionExpiry: 1796644800,
      policySignature: '0x44f1c209b87712e400a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abc02',
    },
  },
  {
    id: 'SIM-9037',
    txHash: '0x5321e890a441b7209c1d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a44',
    timestamp: '04:03:05 UTC',
    blockNumber: 14829319,
    category: 'happy_path',
    accountRole: 'Activated Agent A',
    accountId: 'account_a',
    targetName: 'RealFiReceiptVault',
    signature: 'mintReceipt(address,uint256)',
    selector: '0x40c10f19',
    submittedGasLimit: 112000,
    selectorCeiling: 115000,
    quotaDeductedPhrs: 0.00014,
    verdict: 'APPROVED 0x53',
    msgSenderPreserved: DEMO_ACCOUNTS.account_a.address,
    raw0x53Prefix: '0x53f904a140c10f190001b580',
    paymentContext: {
      sender: DEMO_ACCOUNTS.account_a.address,
      target: SELECTOR_POLICIES[1].target,
      selector: '0x40c10f19',
      gasLimit: 112000,
      maxFeePerGasGwei: 1.25,
      windowNonce: 11,
      sessionExpiry: 1796702400,
      policySignature: '0x77b104c92a8e11d305f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c719',
    },
  },
];

export function evaluateBoundarySimulation(params: {
  accountId: AccountRoleId;
  address: string;
  accountRole: string;
  activated: boolean;
  windowTxCount: number;
  windowTxLimit: number;
  sessionExpired: boolean;
  policy: SelectorPolicy;
  submittedGasLimit: number;
  gasPriceGwei: number;
  blockNumber: number;
  simIndex: number;
}): SimulationRecord {
  const {
    accountId,
    address,
    accountRole,
    activated,
    windowTxCount,
    windowTxLimit,
    sessionExpired,
    policy,
    submittedGasLimit,
    gasPriceGwei,
    blockNumber,
    simIndex,
  } = params;

  let verdict: PolicyVerdict = 'APPROVED 0x53';
  let category: SimulationRecord['category'] = 'happy_path';
  let revertReason: string | undefined;
  let quotaDeductedPhrs = Number(((submittedGasLimit * gasPriceGwei) / 1e9).toFixed(6));

  if (!activated) {
    verdict = 'REJECTED: UNACTIVATED';
    category = 'unactivated';
    revertReason =
      'UnactivatedSponsorCaller: sender nonce == 0; submit 1 standard activation tx on Pharos Atlantic first';
    quotaDeductedPhrs = 0;
  } else if (sessionExpired) {
    verdict = 'REJECTED: SESSION_EXPIRED';
    category = 'rate_limited';
    revertReason = 'AgentSessionExpired: block.timestamp exceeds configured validUntil TTL';
    quotaDeductedPhrs = 0;
  } else if (submittedGasLimit > policy.maxGasLimit) {
    verdict = 'REJECTED: GAS_CEILING';
    category = 'griefing_blocked';
    revertReason = `QuotaExceeded: gas_limit ${submittedGasLimit.toLocaleString()} exceeds selector ceiling ${policy.maxGasLimit.toLocaleString()}`;
    quotaDeductedPhrs = 0;
  } else if (windowTxCount >= windowTxLimit) {
    verdict = 'REJECTED: RATE_LIMIT';
    category = 'rate_limited';
    revertReason = `AgentWindowRateExceeded: ${windowTxCount}/${windowTxLimit} tx cap exhausted in rolling 3600s window`;
    quotaDeductedPhrs = 0;
  }

  const randHex = Array.from({ length: 58 }, (_, i) =>
    ((simIndex * 17 + submittedGasLimit + i * 31) % 16).toString(16)
  ).join('');

  return {
    id: `SIM-${9042 + simIndex}`,
    txHash: `0x53${randHex.slice(0, 62)}`,
    timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }) + ' UTC',
    blockNumber,
    category,
    accountRole,
    accountId,
    targetName: policy.targetName,
    signature: policy.signature,
    selector: policy.selector,
    submittedGasLimit,
    selectorCeiling: policy.maxGasLimit,
    quotaDeductedPhrs,
    verdict,
    revertReason,
    msgSenderPreserved: address,
    raw0x53Prefix: `0x53f904a1${policy.selector.slice(2)}${submittedGasLimit
      .toString(16)
      .padStart(8, '0')}`,
    paymentContext: {
      sender: address,
      target: policy.target,
      selector: policy.selector,
      gasLimit: submittedGasLimit,
      maxFeePerGasGwei: gasPriceGwei,
      windowNonce: windowTxCount + (verdict === 'APPROVED 0x53' ? 1 : 0),
      sessionExpiry: sessionExpired ? 1765000000 : 1796702400,
      policySignature: `0x${randHex.slice(0, 64)}`,
    },
  };
}
