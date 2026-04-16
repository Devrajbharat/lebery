const mongoose = require('mongoose');

const fineSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    issuedBook: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'IssuedBook',
      default: null,
    },
    amount: {
      type: Number,
      required: true,
      default: 0,
    },
    reason: {
      type: String,
      enum: ['overdue', 'damage', 'lost', 'other'],
      default: 'overdue',
    },
    isPaid: {
      type: Boolean,
      default: false,
    },
    paidDate: Date,
    notes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Fine', fineSchema);
