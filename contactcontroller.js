const Contact = require('./contact');

// ================================
// @route   POST /api/contact
// @desc    Submit contact form
// @access  Public
// ================================
const submitContact = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Validate fields
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: '❌ Please fill all fields'
      });
    }

    // Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: '❌ Please enter a valid email address'
      });
    }

    // Save to database
    const contact = await Contact.create({ name, email, message });

    res.status(201).json({
      success: true,
      message: '✅ Message sent successfully! We will get back to you soon.',
      data: contact
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '❌ Server error while sending message',
      error: error.message
    });
  }
};

// ================================
// @route   GET /api/contact
// @desc    Get all contact messages
// @access  Admin Only
// ================================
const getAllMessages = async (req, res) => {
  try {
    const messages = await Contact.find({}).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '❌ Server error',
      error: error.message
    });
  }
};

module.exports = { submitContact, getAllMessages };