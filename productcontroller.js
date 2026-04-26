const Product = require('./product');

// ================================
// @route   POST /api/products/add
// @desc    Add new product
// @access  Protected
// ================================
const addProduct = async (req, res) => {
  try {
    const {
      productName,
      category,
      costPrice,
      quantity,
      competitorPrice,
      desiredProfit,
      demandLevel,
      extraExpense
    } = req.body;

    // Validate required fields
    if (!productName || !category || !costPrice || !quantity || !competitorPrice || !desiredProfit || !demandLevel) {
      return res.status(400).json({
        success: false,
        message: '❌ Please fill all required fields'
      });
    }

    // AI Pricing Logic
    const totalCost = parseFloat(costPrice) + parseFloat(extraExpense || 0);
    let basePrice = totalCost + (totalCost * parseFloat(desiredProfit) / 100);

    // Demand adjustment
    let suggestedPrice;
    if (demandLevel === 'High') {
      suggestedPrice = basePrice * 1.10;
    } else if (demandLevel === 'Low') {
      suggestedPrice = basePrice * 0.95;
    } else {
      suggestedPrice = basePrice;
    }

    suggestedPrice = parseFloat(suggestedPrice.toFixed(2));

    const minimumSafePrice = parseFloat((totalCost * 1.05).toFixed(2));
    const discountPrice = parseFloat((suggestedPrice * 0.90).toFixed(2));
    const profitAmount = parseFloat((suggestedPrice - totalCost).toFixed(2));
    const profitMargin = parseFloat(((profitAmount / suggestedPrice) * 100).toFixed(2));

    // Competitor Comparison
    let competitorComparison;
    if (suggestedPrice > parseFloat(competitorPrice)) {
      competitorComparison = '📈 Your price is higher than competitor. Focus on quality and value-based selling.';
    } else if (suggestedPrice < parseFloat(competitorPrice)) {
      competitorComparison = '✅ Your price is competitive! You can attract more customers easily.';
    } else {
      competitorComparison = '⚖️ Your price is aligned with the market price.';
    }

    // Business Suggestion
    let businessSuggestion = '';
    if (demandLevel === 'High' && parseFloat(quantity) < 20) {
      businessSuggestion = '🔥 Demand is high but stock is low! Consider increasing price slightly and restocking immediately.';
    } else if (demandLevel === 'Low' && parseFloat(quantity) > 50) {
      businessSuggestion = '📦 Stock is high but demand is low. Try bundle offers or discounts to clear inventory.';
    } else if (profitMargin < 10) {
      businessSuggestion = '⚠️ Profit margin is low. Try reducing extra expenses or increase your selling price.';
    } else if (demandLevel === 'High') {
      businessSuggestion = '🚀 Great demand! Maintain stock levels and consider slight price increase for better profits.';
    } else if (demandLevel === 'Medium') {
      businessSuggestion = '👍 Stable demand. Keep pricing consistent and focus on customer retention.';
    } else {
      businessSuggestion = '💡 Low demand detected. Try marketing, discounts, or bundle deals to boost sales.';
    }

    // Save product
    const product = await Product.create({
      userId: req.user._id,
      productName,
      category,
      costPrice: parseFloat(costPrice),
      quantity: parseFloat(quantity),
      competitorPrice: parseFloat(competitorPrice),
      desiredProfit: parseFloat(desiredProfit),
      demandLevel,
      extraExpense: parseFloat(extraExpense || 0),
      suggestedPrice,
      profitAmount,
      profitMargin,
      discountPrice,
      minimumSafePrice,
      competitorComparison,
      businessSuggestion
    });

    res.status(201).json({
      success: true,
      message: '✅ Product added and price calculated successfully!',
      data: product
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: '❌ Server error while adding product',
      error: error.message
    });
  }
};

// ================================
// @route   GET /api/products/my-products
// @desc    Get all products of logged in user
// @access  Protected
// ================================
const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ userId: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '❌ Server error',
      error: error.message
    });
  }
};

// ================================
// @route   GET /api/products/:id
// @desc    Get single product
// @access  Protected
// ================================
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: '❌ Product not found'
      });
    }

    // Make sure user owns product
    if (product.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: '❌ Not authorized to view this product'
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '❌ Server error',
      error: error.message
    });
  }
};

// ================================
// @route   PUT /api/products/:id
// @desc    Update product
// @access  Protected
// ================================
const updateProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: '❌ Product not found'
      });
    }

    if (product.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: '❌ Not authorized to update this product'
      });
    }

    product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: '✅ Product updated successfully!',
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '❌ Server error',
      error: error.message
    });
  }
};

// ================================
// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Protected
// ================================
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: '❌ Product not found'
      });
    }

    if (product.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: '❌ Not authorized to delete this product'
      });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: '✅ Product deleted successfully!'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '❌ Server error',
      error: error.message
    });
  }
};

module.exports = {
  addProduct,
  getMyProducts,
  getProductById,
  updateProduct,
  deleteProduct
};