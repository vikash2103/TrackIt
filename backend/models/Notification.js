const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  message: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['budget_alert', 'budget_exceeded', 'info', 'warning'],
    default: 'info',
  },
  category: {
    type: String,
    default: null,
  },
  percentUsed: {
    type: Number,
    default: null,
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  sentAt: {
    type: Date,
    default: Date.now,
  },
});

notificationSchema.index({ userId: 1, sentAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
