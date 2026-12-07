import { RpcTelemetry } from '../types/guardian';

export const PHAROS_ATLANTIC_CHAIN_ID = 688689;
export const PHAROS_ATLANTIC_CHAIN_HEX = '0xa8231';
export const PHAROS_ATLANTIC_RPC = 'https://atlantic.dplabs-internal.com';
export const PHAROS_ATLANTIC_EXPLORER = 'https://atlantic.pharosscan.xyz';

interface JsonRpcResponse<T> {
  jsonrpc: string;
  id: number;
  result?: T;
  error?: { code: number; message: string };
}

async function rpcCall<T>(method: string, params: unknown[] = [], timeoutMs = 3200): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(PHAROS_ATLANTIC_RPC, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: Date.now(),
        method,
        params,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as JsonRpcResponse<T>;
    if (data.error || data.result === undefined) {
      throw new Error(data.error?.message || 'Empty JSON-RPC result');
    }

    return data.result;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchPharosTelemetry(simulationMode: boolean): Promise<RpcTelemetry> {
  const started = performance.now();
  const baseSimBlock = 14_829_410 + Math.floor((Date.now() / 3000) % 240);

  if (simulationMode) {
    await new Promise((r) => setTimeout(r, 260));
    return {
      blockNumber: baseSimBlock,
      gasPriceGwei: 1.25,
      chainId: PHAROS_ATLANTIC_CHAIN_ID,
      source: 'deterministic-sim',
      latencyMs: Math.round(performance.now() - started),
      lastUpdated: new Date().toLocaleTimeString('en-US', { hour12: false }),
    };
  }

  try {
    const [blockHex, gasHex] = await Promise.all([
      rpcCall<string>('eth_blockNumber'),
      rpcCall<string>('eth_gasPrice'),
    ]);

    const blockNumber = parseInt(blockHex, 16);
    const gasWei = parseInt(gasHex, 16);
    const gasPriceGwei = Number((gasWei / 1e9).toFixed(3)) || 1.25;

    return {
      blockNumber: Number.isFinite(blockNumber) ? blockNumber : baseSimBlock,
      gasPriceGwei,
      chainId: PHAROS_ATLANTIC_CHAIN_ID,
      source: 'atlantic-rpc',
      latencyMs: Math.round(performance.now() - started),
      lastUpdated: new Date().toLocaleTimeString('en-US', { hour12: false }),
    };
  } catch {
    return {
      blockNumber: baseSimBlock,
      gasPriceGwei: 1.25,
      chainId: PHAROS_ATLANTIC_CHAIN_ID,
      source: 'deterministic-sim',
      latencyMs: Math.round(performance.now() - started),
      lastUpdated: new Date().toLocaleTimeString('en-US', { hour12: false }),
    };
  }
}

export async function checkAddressActivation(
  address: string,
  simulationMode: boolean
): Promise<{ activated: boolean; nonce: number }> {
  if (simulationMode) {
    const isUnactivated = address.toLowerCase().startsWith('0xb902');
    return { activated: !isUnactivated, nonce: isUnactivated ? 0 : 14 };
  }

  try {
    const nonceHex = await rpcCall<string>('eth_getTransactionCount', [address, 'latest']);
    const nonce = parseInt(nonceHex, 16);
    return { activated: nonce > 0, nonce: Number.isFinite(nonce) ? nonce : 0 };
  } catch {
    const isUnactivated = address.toLowerCase().startsWith('0xb902');
    return { activated: !isUnactivated, nonce: isUnactivated ? 0 : 14 };
  }
}

export interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  isMetaMask?: boolean;
  isRabby?: boolean;
  isOkxWallet?: boolean;
  isPhantom?: boolean;
  isCoinbaseWallet?: boolean;
}

export interface DiscoveredWalletProvider {
  info: {
    uuid: string;
    name: string;
    icon: string;
    rdns: string;
  };
  provider: Eip1193Provider;
}

export function discoverEip6963Providers(
  onDiscover: (providers: DiscoveredWalletProvider[]) => void
): () => void {
  const map = new Map<string, DiscoveredWalletProvider>();

  const handleAnnounce = (event: Event) => {
    const customEvent = event as CustomEvent<DiscoveredWalletProvider>;
    if (customEvent.detail?.info?.uuid && customEvent.detail?.provider) {
      map.set(customEvent.detail.info.uuid, customEvent.detail);
      onDiscover(Array.from(map.values()));
    }
  };

  window.addEventListener('eip6963:announceProvider', handleAnnounce);
  window.dispatchEvent(new Event('eip6963:requestProvider'));

  return () => {
    window.removeEventListener('eip6963:announceProvider', handleAnnounce);
  };
}

export async function connectEip1193Wallet(
  preferredProvider?: Eip1193Provider,
  walletLabel?: string
): Promise<{
  address: string;
  chainId: number;
  switched: boolean;
}> {
  const win = window as unknown as {
    ethereum?: Eip1193Provider;
    okxwallet?: Eip1193Provider;
    phantom?: { ethereum?: Eip1193Provider };
  };

  let eth = preferredProvider;

  if (!eth && walletLabel) {
    const lower = walletLabel.toLowerCase();
    if (lower.includes('okx') && win.okxwallet) {
      eth = win.okxwallet;
    } else if (lower.includes('phantom') && win.phantom?.ethereum) {
      eth = win.phantom.ethereum;
    } else if (win.ethereum) {
      eth = win.ethereum;
    }
  } else if (!eth) {
    eth = win.ethereum;
  }

  if (!eth) {
    throw new Error(
      `${walletLabel || 'Browser wallet'} extension not detected. Install the extension or switch to Demo Accounts (A / B / C) below.`
    );
  }

  const accounts = (await eth.request({ method: 'eth_requestAccounts' })) as string[];
  if (!accounts || accounts.length === 0) {
    throw new Error('Wallet connection rejected or no accounts available.');
  }

  let switched = false;
  const currentChainHex = (await eth.request({ method: 'eth_chainId' })) as string;
  if (parseInt(currentChainHex, 16) !== PHAROS_ATLANTIC_CHAIN_ID) {
    try {
      await eth.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: PHAROS_ATLANTIC_CHAIN_HEX }],
      });
      switched = true;
    } catch {
      await eth.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: PHAROS_ATLANTIC_CHAIN_HEX,
            chainName: 'Pharos Atlantic Testnet',
            nativeCurrency: { name: 'Pharos', symbol: 'PHRS', decimals: 18 },
            rpcUrls: [PHAROS_ATLANTIC_RPC],
            blockExplorerUrls: [PHAROS_ATLANTIC_EXPLORER],
          },
        ],
      });
      switched = true;
    }
  }

  const finalChainHex = (await eth.request({ method: 'eth_chainId' })) as string;
  return {
    address: accounts[0],
    chainId: parseInt(finalChainHex, 16) || PHAROS_ATLANTIC_CHAIN_ID,
    switched,
  };
}
