const User = require('./user');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// ================================
// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
// ================================
const registerUser = async (req, res) => {
  try {
    const { fullName, shopName, email, mobile, password, shopType } = req.body;

    // Check all fields
    if (!fullName || !shopName || !email || !mobile || !password || !shopType) {
      return res.status(400).json({
        success: false,
        message: '❌ Please fill all required fields'
      });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: '❌ Email already registered. Please login.'
      });
    }

    // Create new user
    const user = await User.create({
      fullName,
      shopName,
      email,
      mobile,
      password,
      shopType
    });

    if (user) {
      res.status(201).json({
        success: true,
        message: '✅ Registration successful!',
        data: {
          _id: user._id,
          fullName: user.fullName,
          shopName: user.shopName,
          email: user.email,
          mobile: user.mobile,
          shopType: user.shopType,
          role: user.role,
          subscriptionPlan: user.subscriptionPlan,
          token: generateToken(user._id)
        }
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '❌ Server error during registration',
      error: error.message
    });
  }
};

// ================================
// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
// ================================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: '❌ Please enter email and password'
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '❌ Invalid email or password'
      });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: '❌ Invalid email or password'
      });
    }

    res.status(200).json({
      success: true,
      message: '✅ Login successful!',
      data: {
        _id: user._id,
        fullName: user.fullName,
        shopName: user.shopName,
        email: user.email,
        mobile: user.mobile,
        shopType: user.shopType,
        role: user.role,
        subscriptionPlan: user.subscriptionPlan,
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '❌ Server error during login',
      error: error.message
    });
  }
};

// ================================
// @route   GET /api/auth/profile
// @desc    Get logged in user profile
// @access  Protected
// ================================
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '❌ User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '❌ Server error',
      error: error.message
    });
  }
};

module.exports = { registerUser, loginUser, getUserProfile };