import { describe, it, expect } from 'vitest'
import { analyzeTextSchema, analyzeUrlSchema } from './schemas'

describe('analyzeTextSchema', () => {
  it('accepts valid text', () => {
    expect(analyzeTextSchema.safeParse({ text: 'This is a valid headline to analyze' }).success).toBe(true)
  })

  it('rejects text shorter than 10 characters', () => {
    expect(analyzeTextSchema.safeParse({ text: 'short' }).success).toBe(false)
  })

  it('rejects text longer than 5000 characters', () => {
    const result = analyzeTextSchema.safeParse({ text: 'a'.repeat(5001) })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Text too long. Max 5000 characters.')
    }
  })

  it('accepts text exactly 5000 characters', () => {
    expect(analyzeTextSchema.safeParse({ text: 'a'.repeat(5000) }).success).toBe(true)
  })

  it('rejects missing text field', () => {
    expect(analyzeTextSchema.safeParse({}).success).toBe(false)
  })

  it('rejects non-string text field', () => {
    expect(analyzeTextSchema.safeParse({ text: 123 }).success).toBe(false)
  })
})

describe('analyzeUrlSchema', () => {
  it('accepts a valid http URL', () => {
    expect(analyzeUrlSchema.safeParse({ url: 'http://example.com/article' }).success).toBe(true)
  })

  it('accepts a valid https URL', () => {
    expect(analyzeUrlSchema.safeParse({ url: 'https://reuters.com/news/story' }).success).toBe(true)
  })

  it('rejects a plain string that is not a URL', () => {
    expect(analyzeUrlSchema.safeParse({ url: 'not-a-url' }).success).toBe(false)
  })

  it('rejects an ftp:// URL', () => {
    expect(analyzeUrlSchema.safeParse({ url: 'ftp://example.com/file' }).success).toBe(false)
  })

  it('rejects missing url field', () => {
    expect(analyzeUrlSchema.safeParse({}).success).toBe(false)
  })
})
