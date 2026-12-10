export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'

export function roundToHalfBand(raw: number): number {
  const clamped = Math.min(9, Math.max(0, raw))
  return Math.round(clamped * 2) / 2
}

export function estimateBand(correct: number, total: number): number {
  if (!total || total <= 0) return 0
  const ratio = correct / total
  if (ratio >= 0.97) return 9.0
  if (ratio >= 0.9) return 8.5
  if (ratio >= 0.82) return 8.0
  if (ratio >= 0.75) return 7.5
  if (ratio >= 0.67) return 7.0
  if (ratio >= 0.6) return 6.5
  if (ratio >= 0.52) return 6.0
  if (ratio >= 0.45) return 5.5
  if (ratio >= 0.37) return 5.0
  if (ratio >= 0.28) return 4.5
  if (ratio >= 0.2) return 4.0
  return 3.5
}

export function formatBand(band: number | null | undefined): string {
  if (band === null || band === undefined || Number.isNaN(band)) return '—'
  return band.toFixed(1)
}

export function bandTone(band: number): 'success' | 'info' | 'warning' | 'danger' {
  if (band >= 7.0) return 'success'
  if (band >= 5.5) return 'info'
  if (band >= 4.0) return 'warning'
  return 'danger'
}

export function bandToCefr(band: number): CefrLevel {
  if (band >= 8.5) return 'C2'
  if (band >= 7.0) return 'C1'
  if (band >= 5.5) return 'B2'
  if (band >= 4.0) return 'B1'
  if (band >= 3.0) return 'A2'
  return 'A1'
}
