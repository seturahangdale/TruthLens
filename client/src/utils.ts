import type { HistoryEntry } from './types'

export function getScoreColor(s: number): string {
  if (s >= 70) return '#14532d'
  if (s >= 40) return '#78350f'
  return '#7f1d1d'
}

export function timeAgo(iso: string): string {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (m < 1)  return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

export function loadHistory(): HistoryEntry[] {
  try { return JSON.parse(localStorage.getItem('tl_history') ?? '[]') as HistoryEntry[] } catch { return [] }
}

export function saveHistory(list: HistoryEntry[]): void {
  try { localStorage.setItem('tl_history', JSON.stringify(list)) } catch { /* ignore */ }
}
