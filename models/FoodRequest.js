const mongoose = require('mongoose');

const FoodRequestSchema = new mongoose.Schema(
  {
    requestId: { type: String, required: true, unique: true },
    venue: { type: String, required: true },
    mealCount: { type: Number, required: true },
    category: { type: String, enum: ['vegetarian', 'non-vegetarian', 'packaged'], required: true },
    prepTime: { type: String, default: 'Not specified' },
    storage: { type: String, default: 'Not specified' },
    pickupWindow: { type: String, default: 'Immediate' },
    organiserConsent: { type: Boolean, default: false },
    partnerId: { type: String, default: null },
    partnerName: { type: String, default: 'Pending Assignment' },
    status: {
      type: String,
      enum: ['Draft', 'Partner Asked', 'Accepted', 'Collected', 'Pending (Human)', 'Escalated'],
      default: 'Draft'
    },
    checks: {
      serviceAreaFit: Boolean,
      foodCategoryFit: Boolean,
      capacityFit: Boolean,
      pickupWindowFit: Boolean
    },
    notes: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('FoodRequest', FoodRequestSchema);
