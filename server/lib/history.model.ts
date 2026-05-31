import mongoose, { Schema, Document } from 'mongoose'

export interface IHistoryEntry extends Document {
  timestamp:        string
  inputText:        string
  inputType:        'text' | 'url'
  verdict:          'LIKELY TRUE' | 'LIKELY FALSE' | 'MISLEADING' | 'UNVERIFIED'
  credibility_score: number
  topic_category:   string
}

const HistorySchema = new Schema<IHistoryEntry>({
  timestamp:        { type: String,  required: true },
  inputText:        { type: String,  required: true, maxlength: 100 },
  inputType:        { type: String,  required: true, enum: ['text', 'url'] },
  verdict:          { type: String,  required: true },
  credibility_score:{ type: Number,  required: true, min: 0, max: 100 },
  topic_category:   { type: String,  default: '' },
}, { timestamps: false })

export const HistoryModel = mongoose.model<IHistoryEntry>('History', HistorySchema)
