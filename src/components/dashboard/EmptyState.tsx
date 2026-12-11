/**
 * Missing-config card for the token dashboard (spec sec6): rendered when
 * NEXT_PUBLIC_HAVEN_TREASURY_ADDRESS is not set at build time.
 *
 * @module components/dashboard/EmptyState
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function EmptyState() {
  return (
    <main className="mx-auto w-full max-w-3xl p-4 sm:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Haven Treasury</CardTitle>
          <CardDescription>
            Treasury address not configured — set{' '}
            <code>NEXT_PUBLIC_HAVEN_TREASURY_ADDRESS</code>.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Once the treasury address is configured, the monitored balances appear here.
        </CardContent>
      </Card>
    </main>
  )
}
