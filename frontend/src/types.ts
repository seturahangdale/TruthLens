export type Verdict  = 'LIKELY TRUE' | 'LIKELY FALSE' | 'MISLEADING' | 'UNVERIFIED'
export type InputTab = 'text' | 'url'

export interface Analysis {
  verdict: Verdict
  credibility_score: number
  reasoning: string
  red_flags: string[]
  suggestions: string
  detected_language?: string
  topic_category?: string
}

export interface HistoryEntry {
  id: string
  timestamp: string
  inputText: string
  inputType: InputTab
  verdict: Verdict
  credibility_score: number
  topic_category: string
}

export interface VerdictMeta {
  cls: string
  icon: string
  label: string
  color: string
}
