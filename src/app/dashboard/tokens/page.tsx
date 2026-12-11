'use client'

/**
 * Token dashboard page (spec sec8.5). Hosts a local QueryClientProvider
 * so the page does not depend on app-wide provider wiring. The optional
 * ETH row (sec17.2, included) renders only when
 * NEXT_PUBLIC_HAVEN_ETHEREUM_ADDRESS is set.
 *
 * @module app/dashboard/tokens/page
 */

import { useState } from 'react'
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query'
import type { Address } from 'viem'
import { ROWS, type RowConfig } from '@/lib/dashboard/tokens'
import { Row } from '@/components/dashboard/Row'
import { EmptyState } from '@/components/dashboard/EmptyState'
import { Button } from '@/components/ui/button'

const TREASURY_ADDRESS = process.env.NEXT_PUBLIC_HAVEN_TREASURY_ADDRESS?.trim()
const ETHEREUM_ADDRESS = process.env.NEXT_PUBLIC_HAVEN_ETHEREUM_ADDRESS?.trim()

const ETH_ROW: RowConfig = {
  kind: 'native-eth-mainnet',
  label: 'Haven ETH wallet (gate auth gas)',
  chainId: 1,
  symbol: 'ETH',
  decimals: 18,
  alertBelow: 0n,
  explorer: (a) => `https://etherscan.io/address/${a}`,
}

function Dashboard() {
  const queryClient = useQueryClient()

  if (!TREASURY_ADDRESS) return <EmptyState />

  const address = TREASURY_ADDRESS as Address

  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 p-4 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Haven Treasury</h1>
          <p className="text-sm text-muted-foreground">
            Public read-only view of the Haven project&apos;s monitored balances. Updates every
            30 seconds.
          </p>
        </div>
        <Button
          type="button"
          aria-label="Refresh all balances"
          onClick={() => queryClient.invalidateQueries({ queryKey: ['dashboard'] })}
        >
          Refresh all
        </Button>
      </header>
      {ROWS.map((row) => (
        <Row key={row.kind} row={row} address={address} />
      ))}
      {ETHEREUM_ADDRESS ? <Row row={ETH_ROW} address={ETHEREUM_ADDRESS as Address} /> : null}
    </main>
  )
}

export default function DashboardTokensPage() {
  const [queryClient] = useState(() => new QueryClient())
  return (
    <QueryClientProvider client={queryClient}>
      <Dashboard />
    </QueryClientProvider>
  )
}
