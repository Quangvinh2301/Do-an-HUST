export interface Highlight {
  id: string
  paragraph: number
  start: number
  end: number
  note?: string
}

export interface TextSegment {
  text: string
  highlight?: Highlight
}

export function addHighlight(list: Highlight[], item: Omit<Highlight, 'id'>): Highlight[] {
  const clean = list.filter(
    (h) => !(h.paragraph === item.paragraph && h.start < item.end && h.end > item.start),
  )
  return [...clean, { ...item, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }]
}

export function segmentText(text: string, highlights: Highlight[], paragraph: number): TextSegment[] {
  const local = highlights
    .filter((h) => h.paragraph === paragraph && h.end > h.start)
    .sort((a, b) => a.start - b.start)

  if (!local.length) return [{ text }]

  const segments: TextSegment[] = []
  let cursor = 0
  for (const h of local) {
    const start = Math.max(cursor, h.start)
    const end = Math.min(text.length, h.end)
    if (start > cursor) segments.push({ text: text.slice(cursor, start) })
    if (end > start) segments.push({ text: text.slice(start, end), highlight: h })
    cursor = Math.max(cursor, end)
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) })
  return segments
}

export function selectionToOffsets(container: HTMLElement, range: Range): { start: number; end: number } | null {
  if (!container.contains(range.startContainer) || !container.contains(range.endContainer)) {
    return null
  }
  const preStart = document.createRange()
  preStart.selectNodeContents(container)
  preStart.setEnd(range.startContainer, range.startOffset)
  const start = preStart.toString().length

  const preEnd = document.createRange()
  preEnd.selectNodeContents(container)
  preEnd.setEnd(range.endContainer, range.endOffset)
  const end = preEnd.toString().length

  if (end <= start) return null
  return { start, end }
}
