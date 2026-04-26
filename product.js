const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  productName: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  costPrice: {
    type: Number,
    required: [true, 'Cost price is required'],
    min: 0
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: 0
  },
  competitorPrice: {
    type: Number,
    required: [true, 'Competitor price is required'],
    min: 0
  },
  desiredProfit: {
    type: Number,
    required: [true, 'Desired profit % is required'],
    min: 0
  },
  demandLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    required: [true, 'Demand level is required']
  },
  extraExpense: {
    type: Number,
    default: 0,
    min: 0
  },
  // AI Calculated Fields
  suggestedPrice: {
    type: Number,
    default: 0
  },
  profitAmount: {
    type: Number,
    default: 0
  },
  profitMargin: {
    type: Number,
    default: 0
  },
  discountPrice: {
    type: Number,
    default: 0
  },
  minimumSafePrice: {
    type: Number,
    default: 0
  },
  competitorComparison: {
    type: String,
    default: ''
  },
  businessSuggestion: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Product', productSchema);