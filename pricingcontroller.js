// ================================
// @route   POST /api/pricing/calculate
// @desc    Calculate price without saving
// @access  Protected
// ================================
const calculatePrice = async (req, res) => {
  try {
    const {
      costPrice,
      extraExpense,
      desiredProfit,
      demandLevel,
      competitorPrice,
      quantity
    } = req.body;

    if (!costPrice || !desiredProfit || !demandLevel || !competitorPrice) {
      return res.status(400).json({
        success: false,
        message: '❌ Please provide all required fields'
      });
    }

    // Core Pricing Formula
    const totalCost = parseFloat(costPrice) + parseFloat(extraExpense || 0);
    let basePrice = totalCost + (totalCost * parseFloat(desiredProfit) / 100);

    // Demand Logic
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
      businessSuggestion = '🔥 High demand, low stock! Increase price slightly and restock immediately.';
    } else if (demandLevel === 'Low' && parseFloat(quantity) > 50) {
      businessSuggestion = '📦 High stock, low demand. Try bundle offers or discounts to clear inventory.';
    } else if (profitMargin < 10) {
      businessSuggestion = '⚠️ Low profit margin. Reduce expenses or increase selling price.';
    } else if (demandLevel === 'High') {
      businessSuggestion = '🚀 Great demand! Maintain stock and consider slight price increase.';
    } else if (demandLevel === 'Medium') {
      businessSuggestion = '👍 Stable demand. Keep pricing consistent and focus on retention.';
    } else {
      businessSuggestion = '💡 Low demand. Try marketing, discounts or bundle deals to boost sales.';
    }

    res.status(200).json({
      success: true,
      message: '✅ Price calculated successfully!',
      data: {
        totalCost,
        suggestedPrice,
        minimumSafePrice,
        discountPrice,
        profitAmount,
        profitMargin,
        competitorComparison,
        businessSuggestion
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: '❌ Server error during price calculation',
      error: error.message
    });
  }
};

module.exports = { calculatePrice };