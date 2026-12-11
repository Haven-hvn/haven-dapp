/**
 * Dashboard layout (spec sec17.3): server-side metadata — robots
 * noindex/nofollow. Page.tsx is a client component, so metadata lives here.
 *
 * @module app/dashboard/tokens/layout
 */

import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Haven Treasury',
  robots: { index: false, googleBot: { index: false } },
}

export default function DashboardTokensLayout({ children }: { children: ReactNode }) {
  return children
}
