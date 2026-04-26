const User = require('./user');
const Product = require('./product');

// ================================
// @route   GET /api/admin/users
// @desc    Get all registered users
// @access  Admin Only
// ================================
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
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
// @route   GET /api/admin/products
// @desc    Get all products
// @access  Admin Only
// ================================
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find({})
      .populate('userId', 'fullName shopName email')
      .sort({ createdAt: -1 });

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
// @route   GET /api/admin/stats
// @desc    Get platform statistics
// @access  Admin Only
// ================================
const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalProducts = await Product.countDocuments();

    const freeUsers = await User.countDocuments({ subscriptionPlan: 'Free' });
    const proUsers = await User.countDocuments({ subscriptionPlan: 'Pro' });
    const businessUsers = await User.countDocuments({ subscriptionPlan: 'Business' });

    // Revenue estimate
    const estimatedRevenue = (proUsers * 299) + (businessUsers * 799);

    // Recent users
    const recentUsers = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(5);

    // Recent products
    const recentProducts = await Product.find({})
      .populate('userId', 'fullName shopName')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalProducts,
        subscriptions: {
          free: freeUsers,
          pro: proUsers,
          business: businessUsers
        },
        estimatedRevenue,
        recentUsers,
        recentProducts
      }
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
// @route   DELETE /api/admin/users/:id
// @desc    Delete a user
// @access  Admin Only
// ================================
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '❌ User not found'
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: '❌ Cannot delete admin user'
      });
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: '✅ User deleted successfully!'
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
  getAllUsers,
  getAllProducts,
  getStats,
  deleteUser
};