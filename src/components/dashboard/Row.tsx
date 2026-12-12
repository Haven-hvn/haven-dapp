'use client'

/**
 * One dashboard row (spec sec8.6): reader by row.kind, formatted number,
 * truncated address + explorer link, loading/ok/low/error states
 * (sec12.2), section aria-label + aria-busy (sec12.4).
 *
 * @module components/dashboard/Row
 */

import { useQuery } from '@tanstack/react-query'
import type { Address } from 'viem'
import {
  USDFC_CALIBRATION,
  USDFC_MAINNET,
  type RowConfig,
} from '@/lib/dashboard/tokens'
import {
  getErc20Balance,
  getFwssApproval,
  getNativeBalance,
  getPayDepositFree,
  type RowFetchResult,
} from '@/lib/dashboard/reads'
import { formatDuration, formatTokenAmount, truncateAddress } from '@/lib/dashboard/format'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

interface RowProps {
  row: RowConfig
  address: Address
}

function fetchByKind(row: RowConfig, address: Address): Promise<RowFetchResult> {
  switch (row.kind) {
    case 'native-fil-mainnet':
    case 'native-fil-calibration':
    case 'native-eth-mainnet':
      return getNativeBalance(row.chainId, address)
    case 'erc20-usdfc-mainnet':
      return getErc20Balance(314, USDFC_MAINNET, address)
    case 'erc20-usdfc-calibration':
      return getErc20Balance(314159, USDFC_CALIBRATION, address)
    case 'pay-deposit-usdfc-mainnet':
      return getPayDepositFree(314, address)
    case 'pay-approval-fwss-usdfc-mainnet':
      return getFwssApproval(address)
  }
}

function explorerLabel(row: RowConfig): string {
  if (row.kind.startsWith('pay-')) return 'Pay explorer'
  if (row.chainId === 1) return 'Etherscan'
  if (row.chainId === 314159) return 'Filfox Calibration'
  return 'Filfox'
}

export function Row({ row, address }: RowProps) {
  const { data, error, isLoading } = useQuery({
    queryKey: ['dashboard', row.kind, address],
    queryFn: () => fetchByKind(row, address),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    staleTime: 25_000,
  })

  const isLow = data != null && data.primary < row.alertBelow
  const errorMessage = error != null ? (error instanceof Error ? error.message : String(error)) : null

  const cardClass = errorMessage
    ? 'border-red-400/70 dark:border-red-500/50'
    : isLow
      ? 'border-amber-400 dark:border-amber-500'
      : undefined
  const numberClass = isLow && !errorMessage ? 'text-amber-600 dark:text-amber-400' : undefined

  return (
    <section aria-label={row.label} aria-busy={isLoading}>
      <Card className={cardClass}>
        <CardContent className="space-y-1 py-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="text-sm font-medium">{row.label}</span>
            {isLoading ? (
              <Skeleton className="h-6 w-40" />
            ) : errorMessage ? (
              <span className="flex items-center gap-2 tabular-nums">
                <span aria-hidden="true">—</span>
                <span
                  className="rounded border border-red-400/70 px-1.5 py-0.5 text-xs text-red-600 dark:border-red-500/50 dark:text-red-400"
                  title={errorMessage}
                >
                  error<span className="sr-only">{errorMessage}</span>
                </span>
              </span>
            ) : data ? (
              <span className={`flex items-center gap-2 tabular-nums ${numberClass ?? ''}`}>
                {formatTokenAmount(data.primary, row.decimals, row.fractionDigits)} {row.symbol}
                {isLow ? (
                  <span className="rounded border border-amber-400 px-1.5 py-0.5 text-xs text-amber-600 dark:border-amber-500 dark:text-amber-400">
                    ⚠ low
                  </span>
                ) : null}
              </span>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            <span className="tabular-nums">{truncateAddress(address)}</span>
            <span aria-hidden="true">•</span>
            <a
              href={row.explorer(address)}
              target="_blank"
              rel="noreferrer"
              className="underline-offset-4 hover:underline"
            >
              {explorerLabel(row)} ↗
            </a>
            {row.kind === 'pay-approval-fwss-usdfc-mainnet' && data?.secondarySeconds != null ? (
              <>
                <span aria-hidden="true">•</span>
                <span>
                  {data.isApproved ? 'Approved' : 'Not approved'} • max lockup:{' '}
                  {formatDuration(data.secondarySeconds)}
                </span>
              </>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
