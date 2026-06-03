const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  month: {
    type: Number,
    required: true,
    min: 1,
    max: 12,
  },
  year: {
    type: Number,
    required: true,
  },
  categoryLimits: {
    food: { type: Number, default: 0, min: 0 },
    transport: { type: Number, default: 0, min: 0 },
    entertainment: { type: Number, default: 0, min: 0 },
    utilities: { type: Number, default: 0, min: 0 },
    shopping: { type: Number, default: 0, min: 0 },
    savings: { type: Number, default: 0, min: 0 },
    other: { type: Number, default: 0, min: 0 },
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// One budget per user per month/year
budgetSchema.index({ userId: 1, month: 1, year: 1 }, { unique: true });

budgetSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Budget', budgetSchema);
