/**
 * Token dashboard row state — computed from row config + query result
 * inside the Row component; no global state object (spec sec9).
 *
 * @module types/dashboard
 */

import type { Address } from 'viem'
import type { RowKind } from '@/lib/dashboard/tokens'

export interface DashboardRowState {
  kind: RowKind
  label: string
  chainId: 1 | 314 | 314159
  symbol: string
  decimals: number
  address: Address
  alertBelow: bigint
  primary: bigint | null
  secondarySeconds?: bigint
  isApproved?: boolean
  fetchedAt: number | null
  status: 'loading' | 'ok' | 'low' | 'error'
  errorMessage?: string
  explorerUrl: string
}
