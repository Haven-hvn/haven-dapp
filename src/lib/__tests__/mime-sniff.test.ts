import { describe, expect, it } from 'vitest'
import { resolveMime, sniffMime } from '../mime-enum'

const enc = (s: string) => new TextEncoder().encode(s)
const bytes = (...n: number[]) => new Uint8Array(n)

describe('mime sniff fallback', () => {
  it('ID3 bytes with mime 0 -> audio/mpeg', () => {
    expect(resolveMime(0, enc('ID3xxxx'))).toBe('audio/mpeg')
    expect(sniffMime(enc('ID3xxxx'))).toBe('audio/mpeg')
  })
  it('raw frame-sync bytes with mime 0 -> audio/mpeg', () => {
    expect(resolveMime(0, bytes(0xff, 0xfb, 0x90, 0x00))).toBe('audio/mpeg')
  })
  it('reserved version/layer frame bits do not false-positive', () => {
    expect(sniffMime(bytes(0xff, 0xe9, 0x00))).toBeUndefined()
    expect(sniffMime(bytes(0xff, 0xf8, 0x00))).toBeUndefined()
  })
  it('known record mime + contradictory magic -> record mime wins', () => {
    expect(resolveMime(7, enc('ID3xxxx'))).toBe('image/png') // 7 = image/png
    expect(resolveMime(1, enc('ID3xxxx'))).toBe('video/mp4') // 1 = video/mp4
  })
  it('random/unknown bytes with mime 0 -> undefined (stays file)', () => {
    expect(resolveMime(0, bytes(0x01, 0x23, 0x45, 0x67))).toBeUndefined()
  })
  it('truncated inputs (0-2 bytes) -> no crash, no classification', () => {
    expect(sniffMime(new Uint8Array(0))).toBeUndefined()
    expect(sniffMime(bytes(0x49))).toBeUndefined()
    expect(resolveMime(0, enc('ID'))).toBeUndefined()
    expect(resolveMime(undefined, bytes(0xff))).toBeUndefined()
  })
  it('ftyp brands: M4A audio, isom video, EBML webm', () => {
    const mk = (brand: string) => new Uint8Array([...enc('\x00\x00\x00\x18ftyp'), ...enc(brand)])
    expect(sniffMime(mk('M4A '))).toBe('audio/mp4')
    expect(sniffMime(mk('isom'))).toBe('video/mp4')
    expect(sniffMime(bytes(0x1a, 0x45, 0xdf, 0xa3))).toBe('video/webm')
  })
})
