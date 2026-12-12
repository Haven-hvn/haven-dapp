/**
 * Dashboard row configuration — single source of truth for labels,
 * thresholds, addresses, and explorer links (spec sec8.2, sec10).
 *
 * @module lib/dashboard/tokens
 */

import type { Address } from 'viem'
import { parseUnits } from 'viem'

// USDFC + Filecoin-Pay + Warm-Storage addresses from gap research
// (planning/gap-research/outputs/g2-g8-filecoin-addresses.json).
// Source of truth: @filoz/synapse-core@0.5.1 chains module.
export const USDFC_MAINNET: Address = '0x80B98d3aa09ffff255c3ba4A241111Ff1262F045'
export const USDFC_CALIBRATION: Address = '0xb3042734b608a1B16e9e86B374A3f3e389B4cDf0'
export const FILECOIN_PAY_V1_MAINNET: Address = '0x23b1e018F08BB982348b15a86ee926eEBf7F4DAa'
export const FILECOIN_PAY_V1_CALIBRATION: Address = '0x09a0fDc2723fAd1A7b8e3e00eE5DF73841df55a0'
export const FWSS_MAINNET: Address = '0x8408502033C418E1bbC97cE9ac48E5528F371A9f'
export const FWSS_CALIBRATION: Address = '0x02925630df557F957f70E112bA06e50965417CA0'

export type RowKind =
  | 'native-fil-mainnet'
  | 'native-fil-calibration'
  | 'erc20-usdfc-mainnet'
  | 'erc20-usdfc-calibration'
  | 'pay-deposit-usdfc-mainnet'
  | 'pay-approval-fwss-usdfc-mainnet'
  | 'native-eth-mainnet'

export interface RowConfig {
  kind: RowKind
  label: string
  chainId: 1 | 314 | 314159
  symbol: 'FIL' | 'tFIL' | 'USDFC' | 'ETH'
  decimals: 18 | 6 // USDFC = 6 if launched as USDC-equivalent? confirm in sec17.4
  /** Display fraction digits; USDFC rows render 2dp per sec17.4. */
  fractionDigits?: number
  alertBelow: bigint // raw units
  explorer: (addr: Address) => string
}

// NOTE re USDFC decimals: USDFC is an 18-decimal ERC-20 (synapse-core
// abi confirms standard 18). Set to 18 in row configs below.

export const ROWS: RowConfig[] = [
  {
    kind: 'native-fil-mainnet',
    label: 'Haven FIL wallet (mainnet)',
    chainId: 314,
    symbol: 'FIL',
    decimals: 18,
    alertBelow: parseUnits('1', 18),
    explorer: (a) => `https://filfox.info/en/address/${a}`,
  },
  {
    kind: 'native-fil-calibration',
    label: 'Haven tFIL wallet (Calibration)',
    chainId: 314159,
    symbol: 'tFIL',
    decimals: 18,
    alertBelow: parseUnits('5', 18),
    explorer: (a) => `https://calibration.filfox.info/en/address/${a}`,
  },
  {
    kind: 'erc20-usdfc-mainnet',
    label: 'Haven USDFC balance (mainnet)',
    chainId: 314,
    symbol: 'USDFC',
    decimals: 18,
    fractionDigits: 2,
    alertBelow: parseUnits('25', 18),
    explorer: (a) => `https://filfox.info/en/address/${a}`,
  },
  {
    kind: 'erc20-usdfc-calibration',
    label: 'Haven USDFC balance (Calibration)',
    chainId: 314159,
    symbol: 'USDFC',
    decimals: 18,
    fractionDigits: 2,
    alertBelow: parseUnits('25', 18),
    explorer: (a) => `https://calibration.filfox.info/en/address/${a}`,
  },
  {
    kind: 'pay-deposit-usdfc-mainnet',
    label: 'Filecoin-Pay deposit (USDFC, mainnet)',
    chainId: 314,
    symbol: 'USDFC',
    decimals: 18,
    fractionDigits: 2,
    alertBelow: parseUnits('2', 18),
    explorer: () => `https://filecoin-pay-explorer.vercel.app/mainnet`,
  },
  {
    kind: 'pay-approval-fwss-usdfc-mainnet',
    label: 'Warm-Storage operator approval (USDFC, mainnet)',
    chainId: 314,
    symbol: 'USDFC',
    decimals: 18,
    fractionDigits: 2,
    alertBelow: parseUnits('5', 18),
    explorer: () =>
      `https://filecoin-pay-explorer.vercel.app/mainnet/operators/${FWSS_MAINNET.toLowerCase()}`,
  },
]
