import { Contract, Interface, JsonRpcProvider, ZeroAddress, getAddress, toBeHex, zeroPadValue } from 'ethers';

export const CHAIN_ID = 688689;
export const RPC_URL = 'https://atlantic.dplabs-internal.com';
export const EXPLORER = 'https://atlantic.pharosscan.xyz';
export const REPO_URL = 'https://github.com/Abbagigo13/guardian';

// ---- Saved, committed evidence (produced by chain/scripts/*.js) ---------------------------
export interface Deployments {
  guardianSponsor: string;
  owner: string;
  deployTx: string;
  deployBlock: number;
  cooldownSeconds: number;
  maxFeePerGasCapWei: string;
  referenceTarget: string;
  executeSelector: string;
  maxGasLimit: number;
  quotaPerAccount: number;
  setupTxs: Record<string, string>;
}

export interface AccountSnapshot {
  address: string;
  balanceWei: string;
  authorized: boolean;
  quotaRemaining: number;
}

export interface EvidenceRow {
  id: string;
  title: string;
  caller: 'A' | 'B' | 'C';
  expected: string;
  observed: string;
  txHash: string;
  block: number;
  status: number;
  gasUsed: string;
  feePaidWei: string;
  callerBalanceDeltaWei: string;
  explorer: string;
  pass: boolean;
}

export interface Evidence {
  sponsor: string;
  before: { block: number; accounts: Record<'A' | 'B' | 'C', AccountSnapshot> };
  after: { block: number; accounts: Record<'A' | 'B' | 'C', AccountSnapshot> };
  rows: EvidenceRow[];
  checks: Record<string, boolean>;
}

const depFiles = import.meta.glob('../../chain/deployments/atlantic.json', { eager: true, import: 'default' });
const evFiles = import.meta.glob('../../chain/evidence/boundary-*.json', { eager: true, import: 'default' });

export const deployments = Object.values(depFiles)[0] as Deployments;
const evKeys = Object.keys(evFiles).sort();
export const evidence = evFiles[evKeys[evKeys.length - 1]] as Evidence;

export const ROLES: Record<'A' | 'B' | 'C', { label: string; description: string; address: string }> = {
  A: { label: 'Account A', description: 'Authorized, fixed quota', address: evidence.before.accounts.A.address },
  B: { label: 'Account B', description: 'Authorized, control account', address: evidence.before.accounts.B.address },
  C: { label: 'Account C', description: 'Zero quota (also the contract owner)', address: evidence.before.accounts.C.address },
};

// ---- Contract access ---------------------------------------------------------------------
const CTX = '(uint256 chainId,address sender,uint64 nonce,uint64 gasLimit,uint256 maxFeePerGas,uint256 maxPriorityFeePerGas,(address to,uint256 value,bytes data)[] calls,bytes payerData)';

const ABI = [
  'function owner() view returns (address)',
  'function paused() view returns (bool)',
  'function cooldown() view returns (uint64)',
  'function maxFeePerGasCap() view returns (uint256)',
  'function accounts(address) view returns (bool authorized, uint32 remaining, uint64 lastAt)',
  'function policies(address,bytes4) view returns (bool allowed, uint64 maxGasLimit)',
  `function willPay(${CTX} ctx) returns (bool)`,
  'error NotOwner()',
  'error Paused()',
  'error SenderMismatch()',
  'error WrongChain()',
  'error BadCallShape()',
  'error ValueNotAllowed()',
  'error TargetNotAllowed()',
  'error GasLimitTooHigh()',
  'error GasLimitZero()',
  'error FeeTooHigh()',
  'error NotAuthorized()',
  'error QuotaExhausted()',
  'error CooldownActive()',
  'error ZeroAddress()',
];

const iface = new Interface(ABI);
const provider = new JsonRpcProvider(RPC_URL, CHAIN_ID, { staticNetwork: true });

function withTimeout<T>(p: Promise<T>, ms = 9000): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, rej) => setTimeout(() => rej(new Error('RPC request timed out')), ms)),
  ]);
}

export interface LiveState {
  blockNumber: number;
  owner: string;
  paused: boolean;
  cooldown: number;
  maxFeePerGasCapWei: bigint;
  policyAllowed: boolean;
  policyMaxGas: number;
  accounts: Record<'A' | 'B' | 'C', { authorized: boolean; remaining: number; balanceWei: bigint }>;
  fetchedAt: string;
}

export async function fetchLiveState(): Promise<LiveState> {
  const c = new Contract(deployments.guardianSponsor, ABI, provider);
  const run = async () => {
    const [blockNumber, owner, paused, cooldown, cap, policy] = await Promise.all([
      provider.getBlockNumber(),
      c.owner(),
      c.paused(),
      c.cooldown(),
      c.maxFeePerGasCap(),
      c.policies(deployments.referenceTarget, deployments.executeSelector),
    ]);
    const keys = ['A', 'B', 'C'] as const;
    const accs = await Promise.all(
      keys.map(async (k) => {
        const [a, bal] = await Promise.all([c.accounts(ROLES[k].address), provider.getBalance(ROLES[k].address)]);
        return [k, { authorized: a.authorized as boolean, remaining: Number(a.remaining), balanceWei: bal as bigint }] as const;
      }),
    );
    return {
      blockNumber,
      owner,
      paused,
      cooldown: Number(cooldown),
      maxFeePerGasCapWei: cap as bigint,
      policyAllowed: policy.allowed as boolean,
      policyMaxGas: Number(policy.maxGasLimit),
      accounts: Object.fromEntries(accs) as LiveState['accounts'],
      fetchedAt: new Date().toLocaleTimeString('en-GB', { hour12: false }),
    } satisfies LiveState;
  };
  return withTimeout(run(), 12000);
}

// ---- Read-only preflight (eth_call of willPay as the chosen caller) -------------------------
export const ERROR_HELP: Record<string, string> = {
  SenderMismatch: 'The sender inside the PaymentContext is not the account making the request, so a claimed identity is refused.',
  WrongChain: 'The context chain ID does not match Pharos Atlantic (688689).',
  BadCallShape: 'The request must contain exactly one call with at least a 4-byte selector.',
  ValueNotAllowed: 'Sponsored calls may not carry value.',
  TargetNotAllowed: 'This target contract and function selector are not on the allowlist.',
  GasLimitZero: 'Gas limit must be greater than zero.',
  GasLimitTooHigh: 'The gas limit is above the per-selector cap, which protects the sponsor from inflated gas limits.',
  FeeTooHigh: 'maxFeePerGas is above the sponsor’s fee ceiling.',
  NotAuthorized: 'This account is not authorized for sponsorship.',
  QuotaExhausted: 'This account has used all of its fixed sponsorship quota.',
  CooldownActive: 'This account must wait for the cooldown to pass before its next sponsored request.',
  Paused: 'The sponsor is paused by its owner.',
};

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
  errorName?: string;
  detail: string;
}

export function encodeExecute(x: number): string {
  return deployments.executeSelector + zeroPadValue(toBeHex(x), 32).slice(2);
}

export async function runPreflight(inp: PreflightInput): Promise<PreflightResult> {
  const ctx = {
    chainId: CHAIN_ID,
    sender: getAddress(inp.claimedSender),
    nonce: 0,
    gasLimit: inp.gasLimit,
    maxFeePerGas: BigInt(Math.round(inp.maxFeeGwei * 1e9)),
    maxPriorityFeePerGas: 1n,
    calls: [{ to: getAddress(inp.target || ZeroAddress), value: inp.valueWei, data: inp.data }],
    payerData: '0x',
  };
  const calldata = iface.encodeFunctionData('willPay', [ctx]);
  try {
    const out = await withTimeout(
      provider.call({ to: deployments.guardianSponsor, from: getAddress(inp.from), data: calldata }),
    );
    const [ok] = iface.decodeFunctionResult('willPay', out);
    return ok
      ? { approved: true, detail: 'willPay would return true for this request, given the current on-chain quota and cooldown.' }
      : { approved: false, detail: 'willPay returned false.' };
  } catch (e) {
    const err = e as { data?: string; shortMessage?: string; message?: string };
    if (err.data && err.data !== '0x') {
      try {
        const parsed = iface.parseError(err.data);
        if (parsed) return { approved: false, errorName: parsed.name, detail: ERROR_HELP[parsed.name] ?? 'Rejected by the policy.' };
      } catch {
        /* fall through */
      }
    }
    return { approved: false, detail: `Could not complete the check: ${err.shortMessage ?? err.message ?? 'unknown error'}` };
  }
}
