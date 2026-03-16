import mongoose from 'mongoose';

const contractSchema = new mongoose.Schema({
  id: {
    type: String,
    unique: true,
    required: true
  },
  title: String,
  description: String,
  agency: String,
  contractingOffice: String,
  deadline: Date,
  amount: Number,
  status: {
    type: String,
    enum: ['open', 'closed', 'awarded'],
    default: 'open'
  },
  source: String,
  sourceUrl: String,
  naics: [String],
  setAsides: [String],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

export const Contract = mongoose.model('Contract', contractSchema);
