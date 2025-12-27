import { createPublicClient, http, createWalletClient, parseAbi } from 'viem';
import { baseSepolia } from 'viem/chains';

/**
 * 创建区块链客户端
 */
export function createBlockchainClients(rpcUrl: string) {
  const publicClient = createPublicClient({
    chain: baseSepolia,
    transport: http(rpcUrl),
  });

  const walletClient = createWalletClient({
    chain: baseSepolia,
    transport: http(rpcUrl),
  });

  return { publicClient, walletClient };
}

/**
 * 验证以太坊地址格式
 */
export function isValidEthereumAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * 格式化以太坊金额
 */
export function formatEtherAmount(wei: bigint, decimals: number = 4): string {
  const ether = Number(wei) / 1e18;
  return ether.toFixed(decimals);
}