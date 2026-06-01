import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import App from './App'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

const MOCK_ANALYSIS = {
  verdict: 'LIKELY FALSE' as const,
  credibility_score: 12,
  reasoning: 'This claim is not supported by any credible scientific sources.',
  red_flags: ['Extraordinary claim', 'No source cited'],
  suggestions: 'Check Reuters or AP News for verified reporting.',
  detected_language: 'English',
  topic_category: 'Health',
}

describe('TruthLens App', () => {
  beforeEach(() => {
    mockFetch.mockReset()
    localStorage.clear()
  })

  it('renders the TruthLens logo', () => {
    render(<App />)
    expect(screen.getAllByText(/TruthLens/).length).toBeGreaterThan(0)
  })

  it('renders both analysis tabs', () => {
    render(<App />)
    expect(screen.getByText('Text Analysis')).toBeInTheDocument()
    expect(screen.getByText('URL Analysis')).toBeInTheDocument()
  })

  it('shows example chips on the text tab by default', () => {
    render(<App />)
    expect(screen.getByText('Health')).toBeInTheDocument()
    expect(screen.getByText('Science')).toBeInTheDocument()
    expect(screen.getByText('Politics')).toBeInTheDocument()
  })

  it('clicking a chip populates the textarea', () => {
    render(<App />)
    fireEvent.click(screen.getByText('Health'))
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement
    expect(textarea.value).toContain('bleach')
  })

  it('Analyze button is disabled when the textarea is empty', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: /Analyze Now/i })).toBeDisabled()
  })

  it('Analyze button is disabled when text is fewer than 10 characters', () => {
    render(<App />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'short' } })
    expect(screen.getByRole('button', { name: /Analyze Now/i })).toBeDisabled()
  })

  it('Analyze button enables once enough text is entered', () => {
    render(<App />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'This headline is long enough' } })
    expect(screen.getByRole('button', { name: /Analyze Now/i })).toBeEnabled()
  })

  it('switches to URL tab and shows URL input', () => {
    render(<App />)
    fireEvent.click(screen.getByText('URL Analysis'))
    expect(screen.getByPlaceholderText(/https:\/\/example\.com/i)).toBeInTheDocument()
  })

  it('shows an error card when the API returns an error', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      json: async () => ({ success: false, error: 'Rate limit reached.' }),
    })
    render(<App />)
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'This is a long enough test headline for analysis' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Analyze Now/i }))
    await waitFor(() => expect(screen.getByText('Rate limit reached.')).toBeInTheDocument())
  })

  it('shows result card with verdict on successful analysis', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, analysis: MOCK_ANALYSIS }),
    })
    render(<App />)
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Scientists discover that drinking bleach cures cancer' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Analyze Now/i }))
    await waitFor(() => expect(screen.getByText('Likely False')).toBeInTheDocument())
    // score appears in both the gauge SVG and history sidebar after analysis
    expect(screen.getAllByText('12').length).toBeGreaterThan(0)
  })

  it('shows red flags from the analysis', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, analysis: MOCK_ANALYSIS }),
    })
    render(<App />)
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Scientists discover that drinking bleach cures cancer' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Analyze Now/i }))
    await waitFor(() => expect(screen.getByText('Extraordinary claim')).toBeInTheDocument())
    expect(screen.getByText('No source cited')).toBeInTheDocument()
  })

  it('shows server unreachable error on network failure', async () => {
    mockFetch.mockRejectedValue(new TypeError('Failed to fetch'))
    render(<App />)
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'This is a long enough test headline for analysis' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Analyze Now/i }))
    await waitFor(() =>
      expect(screen.getByText(/Cannot reach server/i)).toBeInTheDocument()
    )
  })
})
