/**
 * Dashboard format tests — the sec8.4 unit-test contract table (8 cases).
 *
 * @module lib/dashboard/__tests__/format
 */

import { describe, it, expect } from 'vitest'
import { formatDuration, formatTokenAmount, truncateAddress } from '../format'

describe('formatTokenAmount', () => {
  it('renders 4 fraction digits by default at 18 decimals', () => {
    expect(formatTokenAmount(1_000_000_000_000_000_000n, 18)).toBe('1.0000')
  })

  it('truncates (never rounds) to the requested fraction digits', () => {
    expect(formatTokenAmount(123456n, 18, 6)).toBe('0.000000')
  })

  it('renders 2 fraction digits when asked (USDFC display, sec17.4)', () => {
    expect(formatTokenAmount(25_500_000_000_000_000_000n, 18, 2)).toBe('25.50')
  })
})

describe('formatDuration', () => {
  it('renders 0s for zero', () => {
    expect(formatDuration(0n)).toBe('0s')
  })

  it('renders whole hours', () => {
    expect(formatDuration(3600n)).toBe('1h')
  })

  it('renders days plus remaining hours', () => {
    expect(formatDuration(86400n * 7n + 3600n * 5n)).toBe('7d 5h')
  })
})

describe('truncateAddress', () => {
  it('shortens a full address to head…tail', () => {
    expect(truncateAddress('0x1234567890abcdef1234567890abcdef12345678')).toBe('0x1234…5678')
  })

  it('leaves a short input untouched', () => {
    expect(truncateAddress('0x123')).toBe('0x123')
  })
})
