import { Contract, Interface, JsonRpcProvider, ZeroAddress, getAddress, toBeHex, zeroPadValue } from 'ethers';

export const CHAIN_ID = 688689;
export const RPC_URL = 'https://atlantic.dplabs-internal.com';
export const EXPLORER = 'https://atlantic.pharosscan.xyz';
export const REPO_URL = 'https://github.com/Abbagigo13/guardian';

// ---- Committed deployment and evidence files (produced by chain/scripts/*.js) --------------
export interface Deployments {
  guardianSponsor: string;
  owner: string;
  registry: string;
  referenceApp: string;
  runSelector: string;
  feeCapWei: string;
  gasCapPerCall: number;
  quotaPerAccount: number;
  deployBlock: number;
  txs: Record<string, string | null>;
}

export interface DecisionRow {
  id: string;
  title: string;
  caller: string;
  inputs: { sender: string; to: string; selector: string; value: string; gasLimit: number; maxFeePerGasGwei: number };
  decision: string;
  reason: string;
}

export interface DecisionsFile {
  sponsor: string;
  block: number;
  rows: DecisionRow[];
}

const depFiles = import.meta.glob('../../chain/deployments/atlantic-v2.json', { eager: true, import: 'default' });
const decFiles = import.meta.glob('../../chain/evidence/decisions-*.json', { eager: true, import: 'default' });

export const deployments = Object.values(depFiles)[0] as Deployments;
const decKeys = Object.keys(decFiles).sort();
export const decisions: DecisionsFile | null = decKeys.length ? (decFiles[decKeys[decKeys.length - 1]] as DecisionsFile) : null;

export const ROLES: Record<'A' | 'B' | 'C', { label: string; description: string; address: string }> = {
  A: { label: 'Account A', description: 'Granted, fixed quota', address: '0x64d7a5CbC5350e5a510b5D7D82B8e74b8aBe2a54' },
  B: { label: 'Account B', description: 'Granted, control account', address: '0x6e9BFbC0b70Ac467De196F423C539f88081B2639' },
  C: { label: 'Account C', description: 'No grant (also the contract owner)', address: '0xC462FE9e0021EFb98A2c8080fcB7318090516DDf' },
};

// ---- Contract access -------------------------------------------------------------------------
const CTX =
  '(uint256 chainId,address sender,uint64 nonce,uint64 gasLimit,uint256 maxFeePerGas,uint256 effectivePriorityFeePerGas,(address to,uint256 value,bytes data)[] calls,bytes payerData)';

const ABI = [
  'function owner() view returns (address)',
  'function paused() view returns (bool)',
  'function maxFeePerGasCap() view returns (uint256)',
  'function granted(address) view returns (bool)',
  'function quota(address) view returns (uint256)',
  'function policies(address,bytes4) view returns (bool allowed, uint64 maxGasLimit)',
  `function checkPayment(${CTX} ctx) view returns (uint8 decision, uint256 remainingQuota)`,
  `function willPay(${CTX} ctx) returns (bool)`,
  'function vaultStatus() view returns (uint256 lockedWei, uint256 maxGasPriceWei, uint256 pendingExitWei, uint256 exitReadyBlock)',
];

export const DECISION_NAMES = [
  'Approved', 'Paused', 'WrongChain', 'SenderMismatch', 'BadCallShape', 'ValueNotAllowed',
  'TargetNotAllowed', 'GasLimitZero', 'GasLimitTooHigh', 'FeeTooHigh', 'NotAuthorized', 'QuotaExhausted',
];

export const DECISION_HELP: Record<string, string> = {
  Approved: 'All policy checks pass, so willPay would return true.',
  Paused: 'The sponsor is paused by its owner.',
  WrongChain: 'The context chain ID is not Pharos Atlantic (688689).',
  SenderMismatch: 'The sender named in the request is not the account making it, so a claimed identity is refused.',
  BadCallShape: 'The request must hold exactly one call with at least a 4-byte selector.',
  ValueNotAllowed: 'Sponsored calls may not carry value.',
  TargetNotAllowed: 'This target and function selector are not on the allowlist.',
  GasLimitZero: 'The gas limit must be greater than zero.',
  GasLimitTooHigh: 'The gas limit is above the per-selector cap, which stops inflated gas limits from locking up the budget.',
  FeeTooHigh: 'maxFeePerGas is above the sponsor’s fee ceiling.',
  NotAuthorized: 'This account has not been granted any sponsorship.',
  QuotaExhausted: 'This account has used all of its fixed quota.',
};

const iface = new Interface(ABI);
const provider = new JsonRpcProvider(RPC_URL, CHAIN_ID, { staticNetwork: true });

function withTimeout<T>(p: Promise<T>, ms = 9000): Promise<T> {
  return Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error('RPC request timed out')), ms))]);
}

export interface LiveState {
  blockNumber: number;
  owner: string;
  paused: boolean;
  feeCapWei: bigint;
  policyAllowed: boolean;
  policyMaxGas: number;
  vaultLockedWei: bigint;
  vaultMaxGasPriceWei: bigint;
  accounts: Record<'A' | 'B' | 'C', { granted: boolean; quota: number; balanceWei: bigint }>;
  fetchedAt: string;
}

export async function fetchLiveState(): Promise<LiveState> {
  const c = new Contract(deployments.guardianSponsor, ABI, provider);
  const run = async (): Promise<LiveState> => {
    const [blockNumber, owner, paused, cap, policy, vault] = await Promise.all([
      provider.getBlockNumber(),
      c.owner(),
      c.paused(),
      c.maxFeePerGasCap(),
      c.policies(deployments.referenceApp, deployments.runSelector),
      c.vaultStatus(),
    ]);
    const keys = ['A', 'B', 'C'] as const;
    const accs = await Promise.all(
      keys.map(async (k) => {
        const [g, q, bal] = await Promise.all([c.granted(ROLES[k].address), c.quota(ROLES[k].address), provider.getBalance(ROLES[k].address)]);
        return [k, { granted: g as boolean, quota: Number(q), balanceWei: bal as bigint }] as const;
      }),
    );
    return {
      blockNumber,
      owner,
      paused,
      feeCapWei: cap as bigint,
      policyAllowed: policy.allowed as boolean,
      policyMaxGas: Number(policy.maxGasLimit),
      vaultLockedWei: vault.lockedWei as bigint,
      vaultMaxGasPriceWei: vault.maxGasPriceWei as bigint,
      accounts: Object.fromEntries(accs) as LiveState['accounts'],
      fetchedAt: new Date().toLocaleTimeString('en-GB', { hour12: false }),
    };
  };
  return withTimeout(run(), 12000);
}

// ---- Read-only preflight -------------------------------------------------------------------
export interface PreflightInput {
  from: string;
  claimedSender: string;
  target: string;
  data: string;
  gasLimit: number;
  valueWei: bigint;
  maxFeeGwei: number;
}

export interface PreflightResult {
  approved: boolean;
  decision?: string;
  detail: string;
  remainingQuota?: number;
}

export function encodeRun(x: number): string {
  return deployments.runSelector + zeroPadValue(toBeHex(x), 32).slice(2);
}

export async function runPreflight(inp: PreflightInput): Promise<PreflightResult> {
  const ctx = {
    chainId: CHAIN_ID,
    sender: getAddress(inp.claimedSender),
    nonce: 0,
    gasLimit: inp.gasLimit,
    maxFeePerGas: BigInt(Math.round(inp.maxFeeGwei * 1e9)),
    effectivePriorityFeePerGas: 0n,
    calls: [{ to: getAddress(inp.target || ZeroAddress), value: inp.valueWei, data: inp.data }],
    payerData: '0x',
  };
  try {
    if (inp.claimedSender.toLowerCase() !== inp.from.toLowerCase()) {
      // A caller naming someone else: ask willPay itself, called as the real caller.
      const out = await withTimeout(
        provider.call({ to: deployments.guardianSponsor, from: getAddress(inp.from), data: iface.encodeFunctionData('willPay', [ctx]) }),
      );
      const [ok] = iface.decodeFunctionResult('willPay', out);
      return ok
        ? { approved: true, decision: 'Approved', detail: DECISION_HELP.Approved }
        : { approved: false, decision: 'SenderMismatch', detail: DECISION_HELP.SenderMismatch };
    }
    const out = await withTimeout(
      provider.call({ to: deployments.guardianSponsor, data: iface.encodeFunctionData('checkPayment', [ctx]) }),
    );
    const [d, remaining] = iface.decodeFunctionResult('checkPayment', out);
    const name = DECISION_NAMES[Number(d)] ?? `Unknown(${d})`;
    return { approved: name === 'Approved', decision: name, detail: DECISION_HELP[name] ?? 'See contract.', remainingQuota: Number(remaining) };
  } catch (e) {
    const err = e as { shortMessage?: string; message?: string };
    return { approved: false, detail: `Could not complete the check: ${err.shortMessage ?? err.message ?? 'unknown error'}` };
  }
}
