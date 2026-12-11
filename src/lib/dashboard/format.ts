/**
 * Dashboard display formatting — three pure functions (spec sec8.4).
 * USDFC 2dp display (sec17.4) is a caller choice: pass fractionDigits=2
 * (see `fractionDigits` on USDFC rows in tokens.ts).
 *
 * @module lib/dashboard/format
 */

import { formatUnits } from 'viem'

export function formatTokenAmount(
  raw: bigint,
  decimals: number,
  fractionDigits: number = decimals === 18 ? 4 : 2
): string {
  const asString = formatUnits(raw, decimals)
  const [intPart, fracPart = ''] = asString.split('.')
  const padded = (fracPart + '0'.repeat(fractionDigits)).slice(0, fractionDigits)
  return fractionDigits > 0 ? `${intPart}.${padded}` : intPart
}

export function formatDuration(seconds: bigint): string {
  const total = Number(seconds)
  if (!Number.isFinite(total) || total <= 0) return '0s'
  const days = Math.floor(total / 86_400)
  const hours = Math.floor((total % 86_400) / 3_600)
  if (days >= 1) return `${days}d ${hours}h`
  if (hours >= 1) return `${hours}h`
  const minutes = Math.floor((total % 3_600) / 60)
  return `${minutes}m`
}

export function truncateAddress(addr: string, head = 6, tail = 4): string {
  if (!addr.startsWith('0x') || addr.length <= head + tail + 2) return addr
  return `${addr.slice(0, head)}…${addr.slice(-tail)}`
}
