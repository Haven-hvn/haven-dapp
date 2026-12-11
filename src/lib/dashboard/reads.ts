/**
 * Dashboard on-chain reads (spec sec8.3, sec10). All functions are
 * async, return a normalised RowFetchResult, and throw on contract
 * revert (TanStack Query turns the throw into row error state).
 *
 * @module lib/dashboard/reads
 */

import type { Address } from 'viem'
import { erc20Abi } from 'viem'
import { getPublicClient, type DashboardChainId } from './networks'
import {
  FILECOIN_PAY_V1_MAINNET,
  FILECOIN_PAY_V1_CALIBRATION,
  USDFC_MAINNET,
  USDFC_CALIBRATION,
  FWSS_MAINNET,
} from './tokens'

export interface RowFetchResult {
  /** Primary number we show. Native balance for getBalance rows; raw
   *  ERC-20 units for balanceOf rows; `funds - lockupCurrent` for the
   *  pay-deposit row; `lockupAllowance - lockupUsage` for the
   *  approval row. */
  primary: bigint
  /** Optional secondary fact for the approval row only (max lockup
   *  period in seconds). */
  secondarySeconds?: bigint
  /** isApproved boolean for the approval row only. */
  isApproved?: boolean
  /** Unix millis when this fetch resolved. */
  fetchedAt: number
}

const FILECOIN_PAY_ACCOUNTS_ABI = [
  {
    type: 'function',
    name: 'accounts',
    stateMutability: 'view',
    inputs: [
      { name: 'token', type: 'address' },
      { name: 'owner', type: 'address' },
    ],
    outputs: [
      { name: 'funds', type: 'uint256' },
      { name: 'lockupCurrent', type: 'uint256' },
      { name: 'lockupRate', type: 'uint256' },
      { name: 'lockupLastSettledAt', type: 'uint256' },
    ],
  },
  {
    type: 'function',
    name: 'operatorApprovals',
    stateMutability: 'view',
    inputs: [
      { name: 'token', type: 'address' },
      { name: 'payer', type: 'address' },
      { name: 'operator', type: 'address' },
    ],
    outputs: [
      { name: 'isApproved', type: 'bool' },
      { name: 'rateAllowance', type: 'uint256' },
      { name: 'lockupAllowance', type: 'uint256' },
      { name: 'rateUsage', type: 'uint256' },
      { name: 'lockupUsage', type: 'uint256' },
      { name: 'maxLockupPeriod', type: 'uint256' },
    ],
  },
] as const

export async function getNativeBalance(
  chainId: DashboardChainId,
  address: Address
): Promise<RowFetchResult> {
  const balance = await getPublicClient(chainId).getBalance({ address })
  return { primary: balance, fetchedAt: Date.now() }
}

export async function getErc20Balance(
  chainId: DashboardChainId,
  token: Address,
  owner: Address
): Promise<RowFetchResult> {
  const balance = await getPublicClient(chainId).readContract({
    address: token,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: [owner],
  })
  return { primary: balance, fetchedAt: Date.now() }
}

export async function getPayDepositFree(
  chainId: 314 | 314159,
  owner: Address
): Promise<RowFetchResult> {
  const payAddress = chainId === 314 ? FILECOIN_PAY_V1_MAINNET : FILECOIN_PAY_V1_CALIBRATION
  const usdfc = chainId === 314 ? USDFC_MAINNET : USDFC_CALIBRATION
  const [funds, lockupCurrent] = await getPublicClient(chainId).readContract({
    address: payAddress,
    abi: FILECOIN_PAY_ACCOUNTS_ABI,
    functionName: 'accounts',
    args: [usdfc, owner],
  })
  const free = funds > lockupCurrent ? funds - lockupCurrent : 0n
  return { primary: free, fetchedAt: Date.now() }
}

export async function getFwssApproval(owner: Address): Promise<RowFetchResult> {
  const [isApproved, , lockupAllowance, , lockupUsage, maxLockupPeriod] =
    await getPublicClient(314).readContract({
      address: FILECOIN_PAY_V1_MAINNET,
      abi: FILECOIN_PAY_ACCOUNTS_ABI,
      functionName: 'operatorApprovals',
      args: [USDFC_MAINNET, owner, FWSS_MAINNET],
    })
  const headroom = lockupAllowance > lockupUsage ? lockupAllowance - lockupUsage : 0n
  return {
    primary: headroom,
    secondarySeconds: maxLockupPeriod,
    isApproved,
    fetchedAt: Date.now(),
  }
}
