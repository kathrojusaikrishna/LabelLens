import mongoose from 'mongoose';

const scanSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    productName: String,
    imageUrl: String,
    concerns: String,
    analysis: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

export default mongoose.model('Scan', scanSchema);
