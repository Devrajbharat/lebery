const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      required: true,
      trim: true,
    },
    isbn: {
      type: String,
      required: true,
      unique: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    description: String,
    quantity: {
      type: Number,
      required: true,
      default: 1,
    },
    availableQuantity: {
      type: Number,
      required: true,
      default: 1,
    },
    coverImage: {
      type: String,
      default: null,
    },
    content: {
      type: String,
      default: '',
    },
    readLink: {
      type: String,
      default: null,
    },
    pdfFile: {
      type: String,
      default: null,
    },
    issuedCount: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Create text index for search
bookSchema.index({ title: 'text', author: 'text', description: 'text' });

module.exports = mongoose.model('Book', bookSchema);
