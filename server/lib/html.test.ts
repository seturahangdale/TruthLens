import { describe, it, expect } from 'vitest'
import { extractTextFromHTML } from './html'

describe('extractTextFromHTML', () => {
  it('strips HTML tags', () => {
    expect(extractTextFromHTML('<p>Hello world</p>')).toBe('Hello world')
  })

  it('removes script tags and their content', () => {
    const html = '<script>alert("xss")</script><p>Safe content</p>'
    const result = extractTextFromHTML(html)
    expect(result).not.toContain('alert')
    expect(result).toContain('Safe content')
  })

  it('removes style tags and their content', () => {
    const html = '<style>.foo { color: red; }</style><p>Visible</p>'
    const result = extractTextFromHTML(html)
    expect(result).not.toContain('color')
    expect(result).toContain('Visible')
  })

  it('decodes common HTML entities', () => {
    expect(extractTextFromHTML('a &amp; b &lt;c&gt;')).toBe('a & b <c>')
  })

  it('replaces &nbsp; with a space', () => {
    expect(extractTextFromHTML('word&nbsp;word')).toBe('word word')
  })

  it('collapses multiple whitespace into single spaces', () => {
    expect(extractTextFromHTML('<p>a   b</p>')).toBe('a b')
  })

  it('trims result to max 4000 characters', () => {
    const long = '<p>' + 'x'.repeat(5000) + '</p>'
    expect(extractTextFromHTML(long).length).toBeLessThanOrEqual(4000)
  })
})
