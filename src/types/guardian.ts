export type AccountRoleId = 'account_a' | 'account_b' | 'account_c' | 'eip1193';

export type SimulationCategory =
  | 'all'
  | 'happy_path'
  | 'griefing_blocked'
  | 'rate_limited'
  | 'unactivated';

export type PolicyVerdict =
  | 'APPROVED 0x53'
  | 'REJECTED: GAS_CEILING'
  | 'REJECTED: RATE_LIMIT'
  | 'REJECTED: UNACTIVATED'
  | 'REJECTED: SESSION_EXPIRED';

export interface AccountProfile {
  id: AccountRoleId;
  label: string;
  shortRole: string;
  address: string;
  activated: boolean;
  nonce: number;
  sessionBudgetPhrs: number;
  sessionSpentPhrs: number;
  windowTxCount: number;
  windowTxLimit: number;
  sessionExpiresAt: string;
  description: string;
}

export interface SelectorPolicy {
  target: string;
  targetName: string;
  signature: string;
  selector: string;
  estimatedGas: number;
  maxGasLimit: number;
  maxTxPerHour: number;
}

export interface PaymentContext8 {
  sender: string;
  target: string;
  selector: string;
  gasLimit: number;
  maxFeePerGasGwei: number;
  windowNonce: number;
  sessionExpiry: number;
  policySignature: string;
}

export interface SimulationRecord {
  id: string;
  txHash: string;
  timestamp: string;
  blockNumber: number;
  category: Exclude<SimulationCategory, 'all'>;
  accountRole: string;
  accountId: AccountRoleId;
  targetName: string;
  signature: string;
  selector: string;
  submittedGasLimit: number;
  selectorCeiling: number;
  quotaDeductedPhrs: number;
  verdict: PolicyVerdict;
  revertReason?: string;
  msgSenderPreserved: string;
  raw0x53Prefix: string;
  paymentContext: PaymentContext8;
}

export interface RpcTelemetry {
  blockNumber: number;
  gasPriceGwei: number;
  chainId: number;
  source: 'atlantic-rpc' | 'deterministic-sim';
  latencyMs: number;
  lastUpdated: string;
}
