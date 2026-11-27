import mongoose from 'mongoose';

const quotationSchema = new mongoose.Schema(
  {
    rfqCode: { type: String, required: true, unique: true },
    batchId: { type: String, default: '' },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    requestedQuantity: { type: Number, required: true, min: 1 },
    buyerExpectedPrice: { type: Number, required: true, min: 0 },
    requiredDate: { type: Date, required: true },
    deliveryLocation: { type: String, default: '', trim: true },
    buyerNotes: { type: String, default: '', trim: true },
    sellerQuotedPrice: { type: Number, default: null },
    sellerMinQty: { type: Number, default: null },
    estimatedDeliveryDays: { type: Number, default: null },
    sellerNotes: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['requested', 'quoted', 'negotiating', 'accepted', 'rejected', 'converted'],
      default: 'requested',
    },
    respondedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Quotation', quotationSchema);
