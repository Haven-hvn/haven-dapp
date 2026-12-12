/**
 * Shared MIME enum — mirrors ARKIV_FORMAT 2.0.0 §MIME enum and
 * `haven_cli.services.arkiv_sync.MIME_TO_ENUM`.
 *
 * The `mime` attribute stores the enum int (one word instead of a 128 B
 * string slot); readers map back to a MIME string for viewer dispatch.
 * Extend by appending — never renumber.
 *
 * @module lib/mime-enum
 */

export const MIME_TO_ENUM: Record<string, number> = {
  'video/mp4': 1,
  'video/webm': 2,
  'video/quicktime': 3,
  'audio/mpeg': 4,
  'audio/wav': 5,
  'audio/ogg': 6,
  'image/png': 7,
  'image/jpeg': 8,
  'image/webp': 9,
  'image/gif': 10,
  'image/svg+xml': 11,
  'text/plain': 12,
  'text/markdown': 13,
  'application/pdf': 14,
}

export const ENUM_TO_MIME: Record<number, string> = Object.fromEntries(
  Object.entries(MIME_TO_ENUM).map(([mime, id]) => [id, mime])
)

/** Map a MIME string (params stripped, case-insensitive) to the enum int. */
export function mimeToEnum(mimeType: string | null | undefined): number | undefined {
  if (!mimeType) return undefined
  return MIME_TO_ENUM[mimeType.split(';')[0].trim().toLowerCase()]
}

/** Map the enum int back to a MIME string for viewer dispatch. */
export function enumToMime(value: unknown): string | undefined {
  if (typeof value !== 'number' || !Number.isInteger(value)) return undefined
  return ENUM_TO_MIME[value]
}

/**
 * Content sniffing as a mime fallback (todo.md): metadata first, magic
 * bytes second. Sniff only DECRYPTED plaintext, only when the record mime
 * enum is absent/unknown. A miss changes nothing. Never sniff ciphertext.
 */
function asciiAt(b: Uint8Array, off: number, s: string): boolean {
  if (b.length < off + s.length) return false
  for (let i = 0; i < s.length; i++) if (b[off + i] !== s.charCodeAt(i)) return false
  return true
}

export function sniffMime(b: Uint8Array): string | undefined {
  if (!b || b.length === 0) return undefined
  if (asciiAt(b, 0, 'ID3')) return 'audio/mpeg'
  const b1 = b[1] ?? 0
  if (b.length >= 2 && b[0] === 0xff && (b1 & 0xe0) === 0xe0) {
    const version = (b1 >> 3) & 0x03
    const layer = (b1 >> 1) & 0x03
    if (version !== 1 && layer !== 0) return 'audio/mpeg'
  }
  if (asciiAt(b, 0, 'RIFF') && asciiAt(b, 8, 'WAVE')) return 'audio/wav'
  if (asciiAt(b, 0, 'OggS')) return 'audio/ogg'
  if (asciiAt(b, 0, 'fLaC')) return 'audio/flac'
  if (asciiAt(b, 4, 'ftyp') && b.length >= 12) {
    const brand = String.fromCharCode(b[8] ?? 0, b[9] ?? 0, b[10] ?? 0, b[11] ?? 0)
    if (brand === 'M4A ' || brand === 'M4B ' || brand === 'M4P ' || brand === 'mp41' || brand === 'mp42') return 'audio/mp4'
    if (brand === 'qt  ') return 'video/quicktime'
    return 'video/mp4'
  }
  if (b.length >= 4 && b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return 'video/webm'
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return 'image/png'
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg'
  if (asciiAt(b, 0, 'GIF8')) return 'image/gif'
  if (asciiAt(b, 0, '%PDF')) return 'application/pdf'
  if (b.length >= 4 && b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04) return 'application/zip'
  return undefined
}

/**
 * Effective presentation mime: known record enum always wins; sniff the
 * plaintext only when the enum is absent/unknown.
 */
export function resolveMime(
  recordMimeEnum: unknown,
  plaintext?: Uint8Array,
): string | undefined {
  const known = enumToMime(recordMimeEnum)
  if (known) return known
  return plaintext ? sniffMime(plaintext) : undefined
}
