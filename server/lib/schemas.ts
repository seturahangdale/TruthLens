import { z } from 'zod'

export const analyzeTextSchema = z.object({
  text: z
    .string({ error: 'A "text" field is required.' })
    .min(10, 'Text is too short to analyze.')
    .max(5000, 'Text too long. Max 5000 characters.'),
})

export const analyzeUrlSchema = z.object({
  url: z
    .string({ error: 'A "url" field is required.' })
    .url('Invalid URL. Please enter a valid web address.')
    .refine(
      (url) => { try { return ['http:', 'https:'].includes(new URL(url).protocol) } catch { return false } },
      'Only http:// and https:// URLs are supported.'
    ),
})

export type AnalyzeTextInput = z.infer<typeof analyzeTextSchema>
export type AnalyzeUrlInput  = z.infer<typeof analyzeUrlSchema>
