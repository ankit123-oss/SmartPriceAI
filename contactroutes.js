const express = require('express');
const router = express.Router();

const { submitContact, getAllMessages } = require('./contactcontroller');
const { protect, adminOnly } = require('./authMiddleware');

router.post('/', submitContact);
router.get('/', protect, adminOnly, getAllMessages);

module.exports = router;