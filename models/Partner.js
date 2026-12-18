const mongoose = require('mongoose');

const PartnerSchema = new mongoose.Schema({
  partnerId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  serviceAreas: [{ type: String }],
  openingHours: { type: String, required: true },
  acceptedCategories: [{ type: String, enum: ['vegetarian', 'non-vegetarian', 'packaged'] }],
  maxCapacity: { type: Number, required: true },
  availableCapacity: { type: Number, required: true },
  pickupSlots: [{ type: String }],
  contactRoute: { type: String, required: true },
  acceptanceRule: { type: String, required: true }
});

module.exports = mongoose.model('Partner', PartnerSchema);
