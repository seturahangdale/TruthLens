import { describe, it, expect, beforeEach } from 'vitest'
import { getScoreColor, timeAgo, loadHistory, saveHistory } from './utils'
import type { HistoryEntry } from './types'

describe('getScoreColor', () => {
  it('returns green for score >= 70', () => {
    expect(getScoreColor(70)).toBe('#14532d')
    expect(getScoreColor(100)).toBe('#14532d')
  })
  it('returns amber for score 40–69', () => {
    expect(getScoreColor(40)).toBe('#78350f')
    expect(getScoreColor(69)).toBe('#78350f')
  })
  it('returns red for score < 40', () => {
    expect(getScoreColor(0)).toBe('#7f1d1d')
    expect(getScoreColor(39)).toBe('#7f1d1d')
  })
})

describe('timeAgo', () => {
  it('returns "just now" for times within the last minute', () => {
    expect(timeAgo(new Date().toISOString())).toBe('just now')
  })
  it('returns minutes ago', () => {
    expect(timeAgo(new Date(Date.now() - 5 * 60_000).toISOString())).toBe('5m ago')
  })
  it('returns hours ago', () => {
    expect(timeAgo(new Date(Date.now() - 3 * 3_600_000).toISOString())).toBe('3h ago')
  })
  it('returns days ago', () => {
    expect(timeAgo(new Date(Date.now() - 2 * 86_400_000).toISOString())).toBe('2d ago')
  })
})

describe('history persistence', () => {
  beforeEach(() => localStorage.clear())

  it('loadHistory returns empty array when nothing is stored', () => {
    expect(loadHistory()).toEqual([])
  })

  it('saveHistory and loadHistory round-trip correctly', () => {
    const entry: HistoryEntry = {
      id: 1,
      timestamp: '2024-01-01T00:00:00.000Z',
      inputText: 'test headline',
      inputType: 'text',
      verdict: 'LIKELY FALSE',
      credibility_score: 20,
      topic_category: 'Health',
    }
    saveHistory([entry])
    expect(loadHistory()).toEqual([entry])
  })

  it('loadHistory returns empty array on corrupt localStorage data', () => {
    localStorage.setItem('tl_history', 'not-json')
    expect(loadHistory()).toEqual([])
  })
})
