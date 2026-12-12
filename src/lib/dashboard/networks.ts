/**
 * Dashboard chains + memoised viem public clients (spec sec8.1, sec11).
 * Filecoin mainnet/Calibration are declared inline; Ethereum reuses
 * viem's mainnet. RPC URLs default to the sec11 public endpoints and
 * can be overridden by env at build time.
 *
 * @module lib/dashboard/networks
 */

import { createPublicClient, http, type PublicClient } from 'viem'
import { mainnet } from 'viem/chains'

export const FILECOIN_MAINNET = {
  id: 314,
  name: 'Filecoin',
  nativeCurrency: { name: 'Filecoin', symbol: 'FIL', decimals: 18 },
  rpcUrls: {
    default: {
      http: [
        process.env.NEXT_PUBLIC_FILECOIN_RPC_URL_MAINNET ??
          'https://api.node.glif.io/rpc/v1',
      ],
    },
  },
  blockExplorers: {
    default: { name: 'Filfox', url: 'https://filfox.info/en' },
  },
} as const

export const FILECOIN_CALIBRATION = {
  id: 314159,
  name: 'Filecoin Calibration',
  nativeCurrency: { name: 'testFIL', symbol: 'tFIL', decimals: 18 },
  rpcUrls: {
    default: {
      http: [
        process.env.NEXT_PUBLIC_FILECOIN_RPC_URL_CALIBRATION ??
          'https://api.calibration.node.glif.io/rpc/v1',
      ],
    },
  },
  blockExplorers: {
    default: { name: 'Filfox Calibration', url: 'https://calibration.filfox.info/en' },
  },
} as const

export type DashboardChainId = 1 | 314 | 314159

const clients = new Map<DashboardChainId, PublicClient>()

export function getPublicClient(chainId: DashboardChainId): PublicClient {
  const cached = clients.get(chainId)
  if (cached) return cached

  const client = (() => {
    switch (chainId) {
      case 1:
        return createPublicClient({
          chain: mainnet,
          transport: http(process.env.NEXT_PUBLIC_ETHEREUM_RPC_URL ?? 'https://cloudflare-eth.com'),
        })
      case 314:
        return createPublicClient({ chain: FILECOIN_MAINNET, transport: http() })
      case 314159:
        return createPublicClient({ chain: FILECOIN_CALIBRATION, transport: http() })
    }
  })()

  clients.set(chainId, client)
  return client
}
