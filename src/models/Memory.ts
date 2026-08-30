import mongoose from 'mongoose';

const MemorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  type: { type: String, enum: ['fact', 'preference', 'goal'], required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Memory || mongoose.model('Memory', MemorySchema);
